const VPN_PRODUCT = /\b(?:vpn|nord|ip\s*vanish|hma|express)\b/i
const USER_LABEL = /^(?:e-?mail|username|user(?:name)?|login)\s*:?\s*(.*)$/i
const PASSWORD_LABEL = /^(?:password|pass(?:word)?|pwd)\s*:?\s*(.*)$/i
const ENVELOPE_KEYS = ['credentials', 'credential', 'accounts', 'items', 'delivery', 'account', 'account_information']
const EMAIL_VALUE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const URL_VALUE = /^https?:\/\//i

export function isVpnDelivery({ productTitle = '', brand = '' } = {}) {
  return VPN_PRODUCT.test(`${productTitle} ${brand}`)
}

function readEnvelope(value, depth = 0) {
  if (depth > 4 || value == null) return ''
  if (Array.isArray(value)) return value.map((item) => readEnvelope(item, depth + 1)).filter(Boolean).join('\n')
  if (typeof value === 'object') {
    for (const key of ENVELOPE_KEYS) {
      if (value[key] != null) return readEnvelope(value[key], depth + 1)
    }
    return Object.entries(value).flatMap(([key, item]) => {
      if (item == null || typeof item === 'object') return []
      const label = credentialLabel(key)
      return label ? [`${label}: ${String(item).trim()}`] : []
    }).join('\n')
  }

  const text = String(value).trim()
  if (!text) return ''
  if ((text.startsWith('{') && text.endsWith('}')) || (text.startsWith('[') && text.endsWith(']'))) {
    try { return readEnvelope(JSON.parse(text), depth + 1) }
    catch { /* Some suppliers return plain credentials that resemble JSON. */ }
  }
  return text.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n')
}

function credentialLabel(value) {
  const key = String(value).trim().replaceAll('_', ' ').replaceAll('-', ' ')
  if (/^(?:e ?mail|mail|gmail|hotmail|outlook)$/.test(key.toLowerCase())) return 'Email'
  if (/^(?:username|user|login)$/.test(key.toLowerCase())) return 'Username'
  if (/^(?:password|pass|pwd)$/.test(key.toLowerCase())) return 'Password'
  if (/^(?:email password|mail password|email pass|mail pass)$/.test(key.toLowerCase())) return 'Email password'
  if (/^(?:2fa|2fa code|2fa secret|two factor|two factor code|two factor secret|otp|otp code|otp secret)$/.test(key.toLowerCase())) return '2FA secret'
  if (/^(?:recovery email|recovery mail)$/.test(key.toLowerCase())) return 'Recovery email'
  if (/^(?:url|link|login url|login link)$/.test(key.toLowerCase())) return 'Login URL'
  return ''
}

function nextValue(lines, index) {
  for (let cursor = index + 1; cursor < lines.length; cursor++) {
    if (!USER_LABEL.test(lines[cursor]) && !PASSWORD_LABEL.test(lines[cursor])) return lines[cursor]
  }
  return ''
}

export function vpnCredentialFields(code) {
  const text = readEnvelope(code)
  const lines = text.split(/\r?\n|\t+|\\+|\s*\|\s*/).map((line) => line.trim()).filter(Boolean)
  let username = ''
  let password = ''

  lines.forEach((line, index) => {
    const userMatch = line.match(USER_LABEL)
    if (!username && userMatch) username = userMatch[1].trim() || nextValue(lines, index)
    const passwordMatch = line.match(PASSWORD_LABEL)
    if (!password && passwordMatch) password = passwordMatch[1].trim() || nextValue(lines, index)
  })

  if (!username) username = lines.find((line) => EMAIL_VALUE.test(line)) || ''
  if (!password && username) {
    const usernameIndex = lines.indexOf(username)
    password = lines.slice(usernameIndex + 1).find((line) => !PASSWORD_LABEL.test(line) && !USER_LABEL.test(line)) || ''
  }

  return username && password ? { username, password } : null
}

function splitCredentialParts(value) {
  return String(value).split(/\r?\n|\t+|\s*\|\s*/).map((part) => part.trim()).filter(Boolean)
}

function labeledCredentialParts(parts) {
  const fields = []
  const leftovers = []
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index]
    const match = part.match(/^([^:]{1,32})\s*:\s*(.*)$/)
    const label = match ? credentialLabel(match[1]) : /^[a-z][a-z ]{0,31}$/i.test(part) ? credentialLabel(part) : ''
    if (!label) {
      leftovers.push(part)
      continue
    }
    const inlineValue = match?.[2]?.trim() || ''
    const nextValue = !inlineValue && parts[index + 1] && !credentialLabel(parts[index + 1]) ? parts[++index] : ''
    const fieldValue = inlineValue || nextValue
    if (fieldValue) fields.push([label, fieldValue])
  }
  return { fields, leftovers }
}

function positionalCredentialParts(parts, productTitle) {
  if (parts.length < 2) return []
  const socialLogin = /\b(?:textplus|nextplus)\b/i.test(productTitle)
  const expectsTwoFactor = /\b(?:2fa|two[- ]?factor|full\s*2fa)\b/i.test(productTitle)
  const fields = []
  let hasTwoFactor = false

  parts.forEach((value, index) => {
    let label
    if (index === 0) label = EMAIL_VALUE.test(value) || socialLogin ? 'Email' : 'Username'
    else if (index === 1) label = 'Password'
    else if (URL_VALUE.test(value)) label = 'Login URL'
    else if (EMAIL_VALUE.test(value)) label = fields.some(([name]) => name === 'Email') ? 'Recovery email' : 'Email'
    else if (fields.at(-1)?.[0] === 'Email' || fields.at(-1)?.[0] === 'Recovery email') label = 'Email password'
    else if (!hasTwoFactor && (expectsTwoFactor || /^[A-Z2-7]{16,}$/i.test(value.replaceAll(' ', '')))) {
      label = '2FA secret'
      hasTwoFactor = true
    } else label = `Additional detail ${index - 1}`
    fields.push([label, value])
  })
  return fields
}

function formatSujanRecord(value, productTitle) {
  const parts = splitCredentialParts(value)
  const { fields: labeledFields, leftovers } = labeledCredentialParts(parts)
  if (labeledFields.length) {
    const fields = [...labeledFields]
    positionalCredentialParts(leftovers, productTitle).forEach((field) => fields.push(field))
    return fields.map(([label, fieldValue]) => `${label}: ${fieldValue}`).join('\n')
  }
  const fields = positionalCredentialParts(parts, productTitle)
  return fields.length ? fields.map(([label, fieldValue]) => `${label}: ${fieldValue}`).join('\n') : String(value).trim()
}

function formatSujanCredential(code, productTitle) {
  const text = readEnvelope(code)
  if (!text) return ''
  const records = text.split(/\r?\n/).map((record) => record.trim()).filter(Boolean)
  if (records.length > 1 && records.every((record) => record.includes('|'))) {
    return records.map((record, index) => `Account ${index + 1}\n${formatSujanRecord(record, productTitle)}`).join('\n\n')
  }
  return formatSujanRecord(text, productTitle)
}

export function formatDeliveredCredential({ code = '', productTitle = '', brand = '', source = '' } = {}) {
  if (!code || source === 'bulkacc') return String(code || '')
  if (source === 'sujan') return formatSujanCredential(code, productTitle)
  if (!isVpnDelivery({ productTitle, brand })) return String(code || '')
  const fields = vpnCredentialFields(code)
  if (!fields) return 'VPN login details could not be formatted. Please contact support with this order reference.'
  const usernameLabel = fields.username.includes('@') ? 'Email' : 'Username'
  return `${usernameLabel}: ${fields.username}\nPassword: ${fields.password}`
}
