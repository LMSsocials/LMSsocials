const VPN_PRODUCT = /\b(?:vpn|nord|ip\s*vanish|hma|express)\b/i
const USER_LABEL = /^(?:e-?mail|username|user(?:name)?|login)\s*:?\s*(.*)$/i
const PASSWORD_LABEL = /^(?:password|pass(?:word)?|pwd)\s*:?\s*(.*)$/i
const ENVELOPE_KEYS = ['credentials', 'credential', 'accounts', 'items', 'delivery', 'account', 'account_information']

export function isVpnDelivery({ productTitle = '', brand = '' } = {}) {
  return VPN_PRODUCT.test(`${productTitle} ${brand}`)
}

function readEnvelope(value, depth = 0) {
  if (depth > 4 || value == null) return ''
  if (Array.isArray(value)) return value.map((item) => readEnvelope(item, depth + 1)).filter(Boolean).join('\n')
  if (typeof value === 'object') {
    const username = value.email ?? value.username ?? value.user ?? value.login
    const password = value.password ?? value.pass ?? value.pwd
    if (username != null && password != null) return `Username: ${username}\nPassword: ${password}`
    for (const key of ENVELOPE_KEYS) {
      if (value[key] != null) return readEnvelope(value[key], depth + 1)
    }
    return ''
  }

  const text = String(value).trim()
  if (!text) return ''
  if ((text.startsWith('{') && text.endsWith('}')) || (text.startsWith('[') && text.endsWith(']'))) {
    try { return readEnvelope(JSON.parse(text), depth + 1) }
    catch { /* Some suppliers return plain credentials that resemble JSON. */ }
  }
  return text.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n')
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

  if (!username) username = lines.find((line) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(line)) || ''
  if (!password && username) {
    const usernameIndex = lines.indexOf(username)
    password = lines.slice(usernameIndex + 1).find((line) => !PASSWORD_LABEL.test(line) && !USER_LABEL.test(line)) || ''
  }

  return username && password ? { username, password } : null
}

export function formatDeliveredCredential({ code = '', productTitle = '', brand = '' } = {}) {
  if (!code || !isVpnDelivery({ productTitle, brand })) return String(code || '')
  const fields = vpnCredentialFields(code)
  if (!fields) return 'VPN login details could not be formatted. Please contact support with this order reference.'
  const usernameLabel = fields.username.includes('@') ? 'Email' : 'Username'
  return `${usernameLabel}: ${fields.username}\nPassword: ${fields.password}`
}
