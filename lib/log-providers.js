import { supplierPricingVersion, supplierProductPriceKobo } from './supplier-pricing.js'

const BULKACC_BASE_URL = 'https://bulkacc.com'
const SUJAN_BASE_URL = 'https://api.sujandepartment.com'
const GOODLUCKSTORE_BASE_URL = process.env.GOODLUCKSTORE_BASE_URL || 'https://api.goodluckstore.org/api/v1'
const CACHE_TTL = 5 * 60 * 1000
export const LOG_PRICE_RULES_VERSION = '2026-11-10-18'
const bulkProductCategoryOverrides = new Map([
  ['200345', 'TikTok'],
  ['200336', 'TikTok'],
])

export const GOODLUCKSTORE_LOG_PRODUCTS = Object.freeze([
  { id: 89, search: 'facebook dating', title: 'Male USA Facebook Dating (2009–2023)', category: 'Facebook Dating', expected: /male.*usa.*facebook dating.*2009.?2023/i },
  { id: 88, search: 'facebook dating', title: 'Female USA Facebook Dating (2009–2023)', category: 'Facebook Dating', expected: /female.*usa.*facebook dating.*2009.?2023/i },
  { id: 41, search: 'netflix', title: 'Netflix (1 month)', category: 'Streaming & Entertainment', expected: /netflix.*1 month/i },
  { id: 38, search: 'prime video', title: 'Prime Video', category: 'Streaming & Entertainment', expected: /prime video/i },
  { id: 183, search: 'live match', title: 'Live Match Access / Football Streaming', category: 'Streaming & Entertainment', expected: /live match/i },
  { id: 39, search: 'apple music', title: 'Apple Music (Ecode) (1–2 months)', category: 'Streaming & Entertainment', expected: /apple music.*ecode.*1.?2 months/i },
])

export function bulkMarkedUpPriceKobo(priceUsd, percentage = 30, usdToNgnRate = 1600) {
  return Math.round(Number(priceUsd) * Number(usdToNgnRate) * (1 + Number(percentage) / 100) * 100)
}

export const BULKACC_LOG_PRODUCTS = Object.freeze([
  { code: '200303', title: 'Snapchat with Email Access', description: 'Western female names, email access, aged 3-4 months.', category: 'Snapchat', priceKobo: 600000, expected: /snapchat/i },
  { code: '201246', title: 'USA Apple ID Account with Email Access (1-2 Years)', description: 'USA Apple ID account with email access, aged 1-2 years.', category: 'Apple ID', priceKobo: null, expected: /usa apple id account with email access.*1-2 years/i, useLiveDetails: true },
  { code: '201245', title: 'USA Apple ID Account with Email Access (11-12 Months)', description: 'USA Apple ID account with email access, aged 11-12 months.', category: 'Apple ID', priceKobo: null, expected: /usa apple id account with email access.*11-12 months/i, useLiveDetails: true },
  { code: '201241', title: 'USA Apple ID Account with Email Access (7-8 Months)', description: 'USA Apple ID account with email access, aged 7-8 months.', category: 'Apple ID', priceKobo: null, expected: /usa apple id account with email access.*7-8 months/i, useLiveDetails: true },
  { code: '201261', title: 'UK Apple ID Account with Email Access (1-2 Years)', description: 'UK Apple ID account with email access, aged 1-2 years.', category: 'Apple ID', priceKobo: null, expected: /uk apple id account with email access.*1-2 years/i, useLiveDetails: true },
  { code: '201262', title: 'UK Apple ID Account with Email Access (2-3 Years)', description: 'UK Apple ID account with email access, aged 2-3 years.', category: 'Apple ID', priceKobo: null, expected: /uk apple id account with email access.*2-3 years/i, useLiveDetails: true },
  { code: '201256', title: 'UK Apple ID Account with Email Access (7-8 Months)', description: 'UK Apple ID account with email access, aged 7-8 months.', category: 'Apple ID', priceKobo: null, expected: /uk apple id account with email access.*7-8 months/i, useLiveDetails: true },
  { code: '201258', title: 'UK Apple ID Account with Email Access (9-10 Months)', description: 'UK Apple ID account with email access, aged 9-10 months.', category: 'Apple ID', priceKobo: null, expected: /uk apple id account with email access.*9-10 months/i, useLiveDetails: true },
  { code: '201281', title: 'Canada Apple ID Account with Email Access (1-2 Years)', description: 'Canada Apple ID account with email access, aged 1-2 years.', category: 'Apple ID', priceKobo: null, expected: /canada apple id account with email access.*1-2 years/i, useLiveDetails: true },
  { code: '201275', title: 'Canada Apple ID Account with Email Access (7-8 Months)', description: 'Canada Apple ID account with email access, aged 7-8 months.', category: 'Apple ID', priceKobo: null, expected: /canada apple id account with email access.*7-8 months/i, useLiveDetails: true },
  { code: '201321', title: 'Australia Apple ID Account with Email Access (1-2 Years)', description: 'Australia Apple ID account with email access, aged 1-2 years.', category: 'Apple ID', priceKobo: null, expected: /australia apple id account with email access.*1-2 years/i, useLiveDetails: true },
  { code: '201316', title: 'Australia Apple ID Account with Email Access (7-8 Months)', description: 'Australia Apple ID account with email access, aged 7-8 months.', category: 'Apple ID', priceKobo: null, expected: /australia apple id account with email access.*7-8 months/i, useLiveDetails: true },
  { code: '201307', title: 'Germany Apple ID Account with Email Access (1-2 Years)', description: 'Germany Apple ID account with email access, aged 1-2 years.', category: 'Apple ID', priceKobo: null, expected: /germany apple id account with email access.*1-2 years/i, useLiveDetails: true },
  { code: '201302', title: 'Germany Apple ID Account with Email Access (7-8 Months)', description: 'Germany Apple ID account with email access, aged 7-8 months.', category: 'Apple ID', priceKobo: null, expected: /germany apple id account with email access.*7-8 months/i, useLiveDetails: true },
  { code: '203416', title: 'Grok AI with Email Access and 2FA', description: 'Grok AI account with email access and 2FA, aged 1-2 months.', category: 'Grok AI', priceKobo: 1100000, expected: /grok\s*ai/i },
  { code: '203425', title: 'Grok AI with 2FA and Email Access (10-11 Months)', description: 'Grok AI account with 2FA and email access, aged 10-11 months.', category: 'Grok AI', priceKobo: bulkMarkedUpPriceKobo(0.68, 30, 1600), expected: /grok\s*ai.*2fa.*10-11 months/i, useLiveDetails: true },
  { code: '203423', title: 'Grok AI with 2FA and Email Access (8-9 Months)', description: 'Grok AI account with 2FA and email access, aged 8-9 months.', category: 'Grok AI', priceKobo: bulkMarkedUpPriceKobo(0.62, 30, 1600), expected: /grok\s*ai.*2fa.*8-9 months/i, useLiveDetails: true },
  { code: '200466', title: 'USA SoundCloud with Email and 2FA', description: 'USA SoundCloud account with verified email and 2FA, aged 2-3 years.', category: 'SoundCloud', priceKobo: 3000000, expected: /soundcloud/i },
  { code: '200816', title: 'USA Twitch with Email Access', description: 'USA Twitch account with email access, aged 2-3 years.', category: 'Twitch', priceKobo: 1700000, expected: /twitch/i },
  { code: '200881', title: 'Twitter with 2FA, English Female Names (1-2 Years)', description: 'Twitter account with 2FA and English female name, aged 1-2 years.', category: 'X / Twitter', priceKobo: null, expected: /twitter.*2fa.*english female names.*1-2 years/i, useLiveDetails: true },
  { code: '200882', title: 'Twitter with 2FA, English Female Names (2-3 Years)', description: 'Twitter account with 2FA and English female name, aged 2-3 years.', category: 'X / Twitter', priceKobo: bulkMarkedUpPriceKobo(2.32, 30, 1600), expected: /twitter.*2fa.*english female names.*2-3 years/i, useLiveDetails: true },
  { code: '200345', title: 'USA TikTok with Email Access (1-2 Years)', description: 'USA TikTok account with email access, aged 1-2 years.', category: 'TikTok', priceKobo: bulkMarkedUpPriceKobo(3.48, 30, 1600), expected: /usa tiktok.*email access.*1-2 years/i, useLiveDetails: true },
  { code: '200336', title: 'USA TikTok with Email Access (2-3 Years)', description: 'USA TikTok account with email access, aged 2-3 years.', category: 'TikTok', priceKobo: bulkMarkedUpPriceKobo(4, 30, 1600), expected: /usa tiktok.*email access.*2-3 years/i, useLiveDetails: true },
  { code: '202810', title: 'ChatGPT with Email Access (<1 Month)', description: 'ChatGPT account with email access, aged under 1 month.', category: 'ChatGPT', priceKobo: 1000000, expected: /chatgpt/i },
  { code: '202820', title: 'ChatGPT with Email Access (10-11 Months)', description: 'ChatGPT account with email access, aged 10-11 months.', category: 'ChatGPT', priceKobo: 1000000, expected: /chatgpt/i },
  { code: '202821', title: 'ChatGPT with Email Access (11-12 Months)', description: 'ChatGPT account with email access, aged 11-12 months.', category: 'ChatGPT', priceKobo: 1000000, expected: /chatgpt/i },
  { code: '202822', title: 'ChatGPT with Email Access (1-2 Years)', description: 'ChatGPT account with email access, aged 1-2 years.', category: 'ChatGPT', priceKobo: 1000000, expected: /chatgpt/i },
  { code: '202823', title: 'ChatGPT with Email Access (2-3 Years)', description: 'ChatGPT account with email access, aged 2-3 years.', category: 'ChatGPT', priceKobo: 1000000, expected: /chatgpt/i },
  { code: '203503', title: 'ChatGPT with Email Access and 2FA (<1 Month)', description: 'ChatGPT account with email access and 2FA, aged under 1 month.', category: 'ChatGPT', priceKobo: 1000000, expected: /chatgpt/i },
  { code: '203513', title: 'ChatGPT with Email Access and 2FA (10-11 Months)', description: 'ChatGPT account with email access and 2FA, aged 10-11 months.', category: 'ChatGPT', priceKobo: 1000000, expected: /chatgpt/i },
  { code: '203514', title: 'ChatGPT with Email Access and 2FA (11-12 Months)', description: 'ChatGPT account with email access and 2FA, aged 11-12 months.', category: 'ChatGPT', priceKobo: 1000000, expected: /chatgpt/i },
  { code: '203220', title: 'USA Roblox with Email Access (7-8 Months)', description: 'USA Roblox account with email access, aged 7-8 months.', category: 'Roblox', priceKobo: 400000, expected: /roblox/i },
  { code: '203221', title: 'USA Roblox with Email Access (8-9 Months)', description: 'USA Roblox account with email access, aged 8-9 months.', category: 'Roblox', priceKobo: 400000, expected: /roblox/i },
  { code: '203222', title: 'USA Roblox with Email Access (9-10 Months)', description: 'USA Roblox account with email access, aged 9-10 months.', category: 'Roblox', priceKobo: 400000, expected: /roblox/i },
  { code: '203223', title: 'USA Roblox with Email Access (10-11 Months)', description: 'USA Roblox account with email access, aged 10-11 months.', category: 'Roblox', priceKobo: 400000, expected: /roblox/i },
  { code: '203224', title: 'USA Roblox with Email Access (11-12 Months)', description: 'USA Roblox account with email access, aged 11-12 months.', category: 'Roblox', priceKobo: 400000, expected: /roblox/i },
  { code: '203237', title: 'USA Roblox with Email Access and 2FA (9-10 Months)', description: 'USA Roblox account with email access and 2FA, aged 9-10 months.', category: 'Roblox', priceKobo: 400000, expected: /roblox/i },
  { code: '203238', title: 'USA Roblox with Email Access and 2FA (10-11 Months)', description: 'USA Roblox account with email access and 2FA, aged 10-11 months.', category: 'Roblox', priceKobo: bulkMarkedUpPriceKobo(0.81, 30, 1600), expected: /usa roblox.*2fa.*email access.*10-11 months/i, useLiveDetails: true },
  { code: '203239', title: 'USA Roblox with Email Access and 2FA (11-12 Months)', description: 'USA Roblox account with email access and 2FA, aged 11-12 months.', category: 'Roblox', priceKobo: 400000, expected: /roblox/i },
  { code: '203240', title: 'USA Roblox with Email Access and 2FA (1-2 Years)', description: 'USA Roblox account with email access and 2FA, aged 1-2 years.', category: 'Roblox', priceKobo: bulkMarkedUpPriceKobo(0.94, 30, 1600), expected: /usa roblox.*2fa.*email access.*1-2 years/i, useLiveDetails: true },
  { code: '200128', title: 'Quora with Email Access (5-6 Months)', description: 'Quora account with email access, aged 5-6 months.', category: 'Quora', priceKobo: bulkMarkedUpPriceKobo(1.83, 30, 1600), expected: /quora.*email access.*5-6 months/i, useLiveDetails: true },
  { code: '200135', title: 'Quora with Email Access (6-7 Months)', description: 'Quora account with email access, aged 6-7 months.', category: 'Quora', priceKobo: bulkMarkedUpPriceKobo(2.29, 30, 1600), expected: /quora.*email access.*6-7 months/i, useLiveDetails: true },
  { code: '200122', title: 'Quora with Email Access (8-9 Months)', description: 'Quora account with email access, aged 8-9 months.', category: 'Quora', priceKobo: bulkMarkedUpPriceKobo(3.58, 30, 1600), expected: /quora.*email access.*8-9 months/i, useLiveDetails: true },
  { code: '203027', title: 'Italy Snapchat with Gmail Access', description: 'Italy Snapchat account registered with Gmail, aged 1-2 years.', category: 'Snapchat', priceKobo: 6700000, expected: /snapchat/i },
  { code: '201733', title: 'USA LinkedIn with Gmail Access and 2FA', description: 'Aged USA LinkedIn account with Gmail access and 2FA, aged 1-2 years.', category: 'LinkedIn', priceKobo: bulkMarkedUpPriceKobo(50.93, 30, 1600), expected: /linkedin/i, useLiveDetails: true },
  { code: '200767', title: 'Aged LinkedIn with 2FA - Registered with Gmail (2-3 Years)', description: 'Aged LinkedIn account with 2FA, registered with Gmail, aged 2-3 years. Supplier category: no email access.', category: 'LinkedIn', priceKobo: bulkMarkedUpPriceKobo(27.28, 30, 1600), expected: /linkedin.*2fa.*2-3 years/i, useLiveDetails: true },
  { code: '200412', title: 'USA Spotify with Email Access', description: 'USA Spotify account with email access, aged 11-12 months.', category: 'Spotify', priceKobo: bulkMarkedUpPriceKobo(3.72, 30, 1600), expected: /spotify/i },
  { code: '202413', title: 'USA Yelp with Email Access', description: 'USA Yelp account with email access, aged under 1 month.', category: 'Yelp', priceKobo: 1000000, expected: /yelp/i },
  { code: '201231', title: 'USA Snapchat Registered with Gmail (1-2 Years)', description: 'USA Snapchat account registered with Gmail, aged 1-2 years.', category: 'Snapchat', priceKobo: 6700000, expected: /usa snapchat accounts.*registered with gmail.*1-2 years/i, useLiveDetails: true },
  { code: '202351', title: 'United Kingdom Snapchat Registered with Gmail (1-2 Years)', description: 'United Kingdom Snapchat account registered with Gmail, aged 1-2 years.', category: 'Snapchat', priceKobo: 6700000, expected: /united kingdom.*snapchat accounts.*registered with gmail.*1-2 years/i, useLiveDetails: true },
  { code: '202962', title: 'Canada Snapchat Registered with Gmail (11-12 Months)', description: 'Canada Snapchat account registered with Gmail, aged 11-12 months.', category: 'Snapchat', priceKobo: 5400000, expected: /canada.*snapchat accounts.*registered with gmail.*11-12 months/i, useLiveDetails: true },
  { code: '203011', title: 'Spain Snapchat Registered with Gmail (1-2 Years)', description: 'Spain Snapchat account registered with Gmail, aged 1-2 years.', category: 'Snapchat', priceKobo: 6700000, expected: /spain.*snapchat accounts.*registered with gmail.*1-2 years/i, useLiveDetails: true },
  { code: '201182', title: 'Snapchat Registered with Gmail, Western Female Names (9-10 Months)', description: 'Snapchat account registered with Gmail using Western female names, aged 9-10 months.', category: 'Snapchat', priceKobo: 2800000, expected: /snapchat.*registered with gmail.*wester[nm] female names.*9-10 months/i, useLiveDetails: true },
  { code: '201082', title: 'Aged USA TikTok Ads Manager Account - Prepaid (1-2 Years)', description: 'Aged USA TikTok Ads Manager account with prepaid access, aged 1-2 years.', category: 'TikTok', priceKobo: null, expected: /tiktok ads manager account.*prepaid.*1-2 years/i, useLiveDetails: true },
  { code: '200313', title: 'Snapchat with Email Access, Western Female Names (6-7 Months)', description: 'Snapchat account with email access using Western female names, aged 6-7 months.', category: 'Snapchat', priceKobo: 1100000, expected: /snapchat.*email access.*wester[nm] female names.*6-7 months/i, useLiveDetails: true },
  { code: '200305', title: 'Snapchat with Email Access, Western Female Names (4-5 Months)', description: 'Snapchat account with email access using Western female names, aged 4-5 months.', category: 'Snapchat', priceKobo: 700000, expected: /snapchat.*email access.*wester[nm] female names.*4-5 months/i, useLiveDetails: true },
  { code: '204743', title: 'Product 204743', description: 'Live supplier product with instant delivery.', category: 'Other', priceKobo: null, expected: /./, useLiveDetails: true },
  { code: '201020', title: 'Product 201020', description: 'Live supplier product with instant delivery.', category: 'Other', priceKobo: null, expected: /./, useLiveDetails: true },
  { code: '202060', title: 'Product 202060', description: 'Live supplier product with instant delivery.', category: 'Other', priceKobo: null, expected: /./, useLiveDetails: true },
  { code: '201112', title: 'Product 201112', description: 'Live supplier product with instant delivery.', category: 'Other', priceKobo: null, expected: /./, useLiveDetails: true },
])

const number = (value) => Number(value || 0)
const roundKobo = (value) => Math.round(value)
function markupPercent(value, environmentKey) {
  const candidate = value === undefined || value === '' ? process.env[environmentKey] : value
  const parsed = Number(candidate)
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 100 ? parsed : 30
}

function cleanText(value, maximum = 240) {
  let text = String(value || '')
    .replace(/<(br|\/p|\/div|\/li|\/ol|\/ul)>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, decimal) => String.fromCodePoint(Number(decimal)))
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= maximum) return text
  text = text.slice(0, maximum + 1)
  const lastSpace = text.lastIndexOf(' ')
  return `${text.slice(0, lastSpace > maximum * 0.7 ? lastSpace : maximum).trim()}…`
}

export function logCategory(...values) {
  const text = values.filter(Boolean).join(' ').toLowerCase()
  if (text.includes('facebook dating')) return 'Facebook Dating'
  if (text.includes('netflix')) return 'Netflix'
  if (text.includes('prime video')) return 'Prime Video'
  if (text.includes('apple music')) return 'Apple Music'
  if (text.includes('live match') || text.includes('football streaming')) return 'Live Match'
  if (text.includes('streaming site')) return 'Streaming & Entertainment'
  if (text.includes('onlyfans')) return 'OnlyFans'
  if (text.includes('gmx')) return 'Email'
  if (text.includes('apple id') || text.includes('id apple')) return 'Apple ID'
  if (text.includes('grok')) return 'Grok AI'
  if (text.includes('chatgpt')) return 'ChatGPT'
  if (text.includes('soundcloud')) return 'SoundCloud'
  if (text.includes('roblox')) return 'Roblox'
  if (text.includes('quora')) return 'Quora'
  if (text.includes('twitch')) return 'Twitch'
  if (text.includes('yelp')) return 'Yelp'
  if (text.includes('facebook') || /\bfb\b/.test(text)) return 'Facebook'
  if (text.includes('instagram') || /\big\b/.test(text)) return 'Instagram'
  if (text.includes('tiktok') || text.includes('tiktiok')) return 'TikTok'
  if (text.includes('snapchat')) return 'Snapchat'
  if (text.includes('spotify')) return 'Spotify'
  if (text.includes('textplus')) return 'TextPlus'
  if (text.includes('nextplus')) return 'NextPlus'
  if (text.includes('trustpilot')) return 'TrustPilot'
  if (text.includes('reddit')) return 'Reddit'
  if (text.includes('google voice')) return 'Google Voice'
  if (text.includes('linkedin')) return 'LinkedIn'
  if (text.includes('gmail')) return 'Gmail'
  if (text.includes('youtube')) return 'YouTube'
  if (text.includes('twitter') || /\bx\b/.test(text)) return 'X / Twitter'
  if (text.includes('github')) return 'GitHub'
  if (text.includes('discord')) return 'Discord'
  if (text.includes('pinterest')) return 'Pinterest'
  if (text.includes('telegram')) return 'Telegram'
  if (text.includes('whatsapp')) return 'WhatsApp'
  if (text.includes('vpn') || /\bexpress\b/.test(text)) return 'VPN'
  if (text.includes('proxy') || text.includes(' ip ')) return 'Proxy'
  return 'Other'
}

export function bulkProductCategory(code, ...values) {
  return bulkProductCategoryOverrides.get(String(code)) || logCategory(...values)
}

async function jsonFetch(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(20000), cache: 'no-store' })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.message || `Supplier request failed (${response.status})`)
  return payload
}

function sujanPriceKobo(priceMinor, quantity = 1, percentage) {
  const markup = 1 + markupPercent(percentage, 'SUJAN_MARKUP_PERCENT') / 100
  return roundKobo(number(priceMinor) * quantity * markup)
}

export function applyLogPriceRules(title, calculatedPriceKobo) {
  const normalizedTitle = String(title || '').replace(/\s+/g, ' ').trim().toUpperCase()
  const fixedPrices = [
    [/^MICROSOFT TEXTPLUS\b/, 270000],
    [/^MICROSOFT NEXTPLUS\b/, 290000],
    [/^OLD GOOGLE VOICE \(TEXT AND CALL\)/, 860000],
    [/^NEW GOOGLE VOICE \(ONLY CALL\)/, 670000],
    [/^9 PROXY = 40 IP$/, 750000],
    [/^9 PROXY = 30 IP$/, 630000],
    [/^9 PROXY = 20 IP$/, 480000],
    [/^AVAST VPN\b/, 230000],
    [/^EXPRESS FOR (?:LAPTOP & PC|PHONE)$/, 270000],
    [/\bVPN 7 DAYS\b|\b7 DAYS VPN\b/, 120000],
    [/\bCLONE(?:D)? X OLD TWITTER\b.*\b2021\s*-\s*2024\b.*\bYOPMAIL\b.*\bFULL 2FA\b/, 600000],
    [/\bCLONE(?:D)? X TWITTER\b/, 230000],
    [/\bX TWITTER\b.*\bYEAR 2011\b/, 490000],
    [/^USA FACEBOOK PAGE CREATE ALREADY$/, 800000],
    [/^RANDOM FB PAGE CREATED? YOURSELF$/, 390000],
  ]
  const fixedPrice = fixedPrices.find(([pattern]) => pattern.test(normalizedTitle))
  if (fixedPrice) return fixedPrice[1]
  if (/\bCLONE(?:D)?\b/.test(normalizedTitle)) return roundKobo(number(calculatedPriceKobo) * 2)
  return calculatedPriceKobo
}

export function isHiddenLogProduct(title) {
  const normalizedTitle = String(title || '').replace(/\s+/g, ' ').trim().toUpperCase()
  return normalizedTitle === 'OLD GMAIL 2025' || /^RANDOM FB PAGE CREATED? YOURSELF$/.test(normalizedTitle)
}

export function isHiddenSujanProduct(item) {
  return logCategory(item?.category?.name, item?.platform?.name, item?.name) === 'Gmail'
}

function bulkUrl(path, parameters = {}) {
  if (!process.env.BULKACC_API_KEY) throw new Error('Bulk account supplier is not configured')
  const url = new URL(path, BULKACC_BASE_URL)
  url.searchParams.set('apiKey', process.env.BULKACC_API_KEY)
  Object.entries(parameters).forEach(([key, value]) => url.searchParams.set(key, String(value)))
  return url
}

async function bulkPayload(path, parameters = {}, options = {}) {
  const payload = await jsonFetch(bulkUrl(path, parameters), options)
  if (Number(payload.statusCode) !== 200) throw new Error(payload.message || 'BulkAcc request failed')
  return payload
}

function bulkDefinition(code) {
  return BULKACC_LOG_PRODUCTS.find((item) => item.code === String(code))
}

export function bulkPricingCatalogItems(liveItems = [], pricing = {}) {
  const liveById = new Map(liveItems.map((item) => [item._id, item]))
  return BULKACC_LOG_PRODUCTS.flatMap((definition) => {
    const id = `bulkacc:${definition.code}`
    const live = liveById.get(id)
    const title = live?.title || definition.title
    const basePriceKobo = live?.basePriceKobo ?? live?.priceKobo ?? definition.priceKobo
    const priceKobo = supplierProductPriceKobo(pricing, id, basePriceKobo)
    if (/^Product\s+\d+$/i.test(title) || !Number.isFinite(Number(priceKobo)) || Number(priceKobo) <= 0) return []
    return [{
      _id: id,
      source: 'bulkacc',
      title,
      category: bulkProductCategoryOverrides.get(definition.code) || live?.category || definition.category,
      priceKobo,
    }]
  })
}

function bulkLivePriceKobo(item) {
  const priceUsd = Number(item.priceUsd ?? item.priceUSD ?? item.price ?? item.unitPrice ?? 0)
  if (!Number.isFinite(priceUsd) || priceUsd <= 0) throw new Error('BulkAcc returned an invalid product price')
  return bulkMarkedUpPriceKobo(priceUsd, 30, 1600)
}

function bulkProductDetails(definition, item) {
  if (!definition.useLiveDetails) return definition
  const title = cleanText(item.name || definition.title, 110)
  const category = bulkProductCategory(definition.code, item.category?.name, item.category, title)
  return {
    ...definition,
    title,
    category,
    description: cleanText(item.description || `Product code ${definition.code}. Instant digital delivery.`),
    priceKobo: definition.priceKobo ?? bulkLivePriceKobo(item),
  }
}

async function fetchBulkProduct(definition) {
  const payload = await bulkPayload('/api/products', { productCode: definition.code })
  const item = Array.isArray(payload.data) ? payload.data[0] : payload.data?.items?.[0] || payload.data
  if (!item || String(item.code) !== definition.code || !definition.expected.test(String(item.name || ''))) {
    throw new Error('BulkAcc returned an unexpected product')
  }
  return item
}

async function fetchBulkProductWithRetry(definition, attempts = 2) {
  let lastError
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fetchBulkProduct(definition)
    } catch (error) {
      lastError = error
      if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  throw lastError
}

export function mergeSupplierCatalogItems(source, freshItems = [], previousItems = []) {
  const prefix = `${source}:`
  const freshIds = new Set(freshItems.map((item) => item._id))
  const temporarilyMissing = previousItems
    .filter((item) => item?._id?.startsWith(prefix) && !freshIds.has(item._id))
    .map((item) => ({ ...item, stockCount: 0 }))
  return [...freshItems, ...temporarilyMissing]
}

export function mergeBulkCatalogItems(freshItems = [], previousItems = []) {
  return mergeSupplierCatalogItems('bulkacc', freshItems, previousItems)
}

async function settledMapWithConcurrency(values, concurrency, worker) {
  const results = new Array(values.length)
  let nextIndex = 0
  async function run() {
    while (nextIndex < values.length) {
      const index = nextIndex
      nextIndex += 1
      try {
        results[index] = { status: 'fulfilled', value: await worker(values[index]) }
      } catch (reason) {
        results[index] = { status: 'rejected', reason }
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, values.length) }, run))
  return results
}

function sujanHeaders() {
  if (!process.env.SUJAN_API_KEY) throw new Error('Marketplace supplier is not configured')
  return { Authorization: `Bearer ${process.env.SUJAN_API_KEY}`, Accept: 'application/json', 'Content-Type': 'application/json' }
}

function goodluckstoreHeaders() {
  if (!process.env.GOODLUCKSTORE_API_KEY) throw new Error('Goodluckstore is not configured')
  return { Authorization: `Bearer ${process.env.GOODLUCKSTORE_API_KEY}`, Accept: 'application/json', 'Content-Type': 'application/json' }
}

async function goodluckstoreProduct(definition) {
  const payload = await jsonFetch(`${GOODLUCKSTORE_BASE_URL}/products?search=${encodeURIComponent(definition.search)}&per_page=100`, { headers: goodluckstoreHeaders() })
  const candidates = Array.isArray(payload.data) ? payload.data : []
  const item = candidates.find((candidate) => Number(candidate.id) === definition.id && definition.expected.test(`${candidate.name || ''} ${candidate.description || ''} ${candidate.category?.name || ''}`))
  if (!item) throw new Error(`Goodluckstore product not found: ${definition.title}`)
  return item
}

function goodluckstoreItem(definition, item, pricing = {}) {
  const sourceId = String(definition.id)
  const basePriceKobo = Math.round(number(item.price) * 100)
  return {
    _id: `goodluckstore:${sourceId}`, source: 'goodluckstore', title: definition.title, brand: 'LMS Socials',
    category: definition.category, description: cleanText(item.description || item.name || 'Instant digital delivery.'),
    basePriceKobo, priceKobo: supplierProductPriceKobo(pricing, `goodluckstore:${sourceId}`, basePriceKobo),
    stockCount: Math.max(0, number(item.stock)), quantity: 1, imageUrl: item.image_url || '',
  }
}

export async function goodluckstoreCatalog(pricing = {}) {
  const pricingVersion = supplierPricingVersion(pricing)
  const cached = globalThis.__goodluckstoreLogCatalog
  if (cached && cached.pricingVersion === pricingVersion && cached.priceRulesVersion === LOG_PRICE_RULES_VERSION && Date.now() - cached.createdAt < CACHE_TTL) return cached.items
  const results = await settledMapWithConcurrency(GOODLUCKSTORE_LOG_PRODUCTS, 3, async (definition) => goodluckstoreItem(definition, await goodluckstoreProduct(definition), pricing))
  const items = results.filter((result) => result.status === 'fulfilled').map((result) => result.value)
  if (!items.length && results.some((result) => result.status === 'rejected')) throw new Error('Goodluckstore catalog is unavailable')
  for (let index = 0; index < results.length; index += 1) if (results[index].status === 'rejected') console.error(`Goodluckstore product ${GOODLUCKSTORE_LOG_PRODUCTS[index].id} was rejected:`, results[index].reason?.message || results[index].reason)
  globalThis.__goodluckstoreLogCatalog = { createdAt: Date.now(), pricingVersion, priceRulesVersion: LOG_PRICE_RULES_VERSION, items }
  return items
}

// Admin pricing needs the complete supplier inventory, not only the curated
// storefront products used by the customer purchase flow.
export async function goodluckstoreAdminCatalog(pricing = {}) {
  const firstPage = await jsonFetch(`${GOODLUCKSTORE_BASE_URL}/products?per_page=100&page=1`, { headers: goodluckstoreHeaders() })
  const items = Array.isArray(firstPage.data) ? [...firstPage.data] : []
  const lastPage = Math.max(1, Number(firstPage.meta?.last_page) || 1)
  for (let page = 2; page <= lastPage; page += 1) {
    try {
      const payload = await jsonFetch(`${GOODLUCKSTORE_BASE_URL}/products?per_page=100&page=${page}`, { headers: goodluckstoreHeaders() })
      if (Array.isArray(payload.data)) items.push(...payload.data)
    } catch (error) {
      console.error(`[admin/pricing] Goodluckstore page ${page} unavailable`, { message: error.message })
    }
  }
  return items.flatMap((item) => {
    const id = Number(item.id)
    const basePriceKobo = Math.round(number(item.price) * 100)
    if (!Number.isSafeInteger(id) || id <= 0 || !Number.isFinite(basePriceKobo) || basePriceKobo < 0) return []
    const category = cleanText(item.category?.name || item.category || 'Other')
    return [{
      _id: `goodluckstore:${id}`, source: 'goodluckstore', title: cleanText(item.name || `Goodluck product ${id}`),
      category, description: cleanText(item.description || item.name || 'Instant digital delivery.'),
      basePriceKobo, priceKobo: supplierProductPriceKobo(pricing, `goodluckstore:${id}`, basePriceKobo),
      stockCount: Math.max(0, number(item.stock)), quantity: 1, imageUrl: item.image_url || '',
    }]
  })
}

export async function goodluckstoreProductForOrder(id, pricing = {}, requestedQuantity = 1) {
  const definition = GOODLUCKSTORE_LOG_PRODUCTS.find((item) => String(item.id) === String(id))
  const quantity = Number(requestedQuantity)
  if (!definition) throw new Error('UNKNOWN_PRODUCT')
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100) throw new Error('INVALID_QUANTITY')
  const item = await goodluckstoreProduct(definition)
  if (!item.in_stock || number(item.stock) < quantity) throw new Error('OUT_OF_STOCK')
  const product = goodluckstoreItem(definition, item, pricing)
  return { id: definition.id, title: product.title, category: product.category, unitPriceKobo: product.priceKobo, priceKobo: product.priceKobo * quantity, quantity }
}

export async function placeGoodluckstoreOrder(product, clientReference) {
  const payload = await jsonFetch(`${GOODLUCKSTORE_BASE_URL}/orders`, {
    method: 'POST', headers: goodluckstoreHeaders(), body: JSON.stringify({ product_id: Number(product.id), quantity: product.quantity, client_reference: clientReference }),
  })
  const data = payload.data || payload
  const accounts = Array.isArray(data.accounts) ? data.accounts : []
  const credentials = accounts.map((account) => [account.log_info, account.login_guide, account.additional_details].filter(Boolean).join('\n')).filter(Boolean).join('\n\n')
  return { providerOrderId: String(data.reference || data.client_reference || ''), credentials }
}

export async function retrieveBulkOrder(providerOrderId) {
  const delivered = await bulkPayload('/api/orders', { orderCode: providerOrderId })
  return (delivered.data || []).map((item) => item.accountInformation).filter(Boolean).join('\n')
}

export async function bulkCatalog(pricing = {}) {
  const pricingVersion = supplierPricingVersion(pricing)
  const cached = globalThis.__bulkAccLogCatalog
  if (cached && cached.pricingVersion === pricingVersion && cached.priceRulesVersion === LOG_PRICE_RULES_VERSION && Date.now() - cached.createdAt < CACHE_TTL) return cached.items
  const definitions = [...BULKACC_LOG_PRODUCTS].sort((left, right) => Number(right.useLiveDetails) - Number(left.useLiveDetails))
  const results = await settledMapWithConcurrency(definitions, 4, async (definition) => {
    const item = await fetchBulkProductWithRetry(definition)
    const details = bulkProductDetails(definition, item)
    const stockCount = Math.max(0, number(item.inStock))
    return {
      _id: `bulkacc:${definition.code}`, source: 'bulkacc', title: details.title, brand: details.category,
      category: details.category, description: details.description,
      basePriceKobo: details.priceKobo,
      priceKobo: supplierProductPriceKobo(pricing, `bulkacc:${definition.code}`, details.priceKobo),
      stockCount, quantity: 1, imageUrl: '',
    }
  })
  for (let index = 0; index < results.length; index += 1) {
    const result = results[index]
    if (result.status === 'rejected') {
      console.error(`BulkAcc catalogue product ${definitions[index].code} was rejected:`, result.reason?.message || result.reason)
    }
  }
  const items = results.filter((result) => result.status === 'fulfilled' && result.value).map((result) => result.value)
  if (!items.length && results.some((result) => result.status === 'rejected')) throw new Error('BulkAcc catalog is unavailable')
  globalThis.__bulkAccLogCatalog = { createdAt: Date.now(), pricingVersion, priceRulesVersion: LOG_PRICE_RULES_VERSION, items }
  return items
}

export async function bulkProduct(id, requestedQuantity = 1, pricing = {}) {
  const definition = bulkDefinition(id)
  const quantity = Number(requestedQuantity)
  if (!definition) throw new Error('UNKNOWN_PRODUCT')
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100) throw new Error('INVALID_QUANTITY')
  const item = await fetchBulkProduct(definition)
  const details = bulkProductDetails(definition, item)
  const minimum = Math.max(1, number(item.min))
  if (quantity < minimum) throw new Error('INVALID_QUANTITY')
  if (number(item.inStock) < quantity) throw new Error('OUT_OF_STOCK')
  const unitPriceKobo = supplierProductPriceKobo(pricing, `bulkacc:${definition.code}`, details.priceKobo)
  return {
    id: definition.code, title: details.title, category: details.category,
    unitPriceKobo, priceKobo: unitPriceKobo * quantity, quantity,
  }
}

export async function placeBulkOrder(product) {
  const payload = await bulkPayload('/api/orders', { productCode: product.id, quantity: product.quantity }, { method: 'POST' })
  const providerOrderId = String(payload.data || '')
  if (!providerOrderId) throw new Error(payload.message || 'BulkAcc did not create the order')
  return { providerOrderId, credentials: '' }
}

export async function sujanCatalog(pricing = {}) {
  const activeMarkup = markupPercent(pricing.sujanMarkupPercent, 'SUJAN_MARKUP_PERCENT')
  const pricingVersion = supplierPricingVersion(pricing)
  const cached = globalThis.__sujanLogCatalog
  if (cached && cached.pricingVersion === pricingVersion && cached.priceRulesVersion === LOG_PRICE_RULES_VERSION && Date.now() - cached.createdAt < CACHE_TTL) return cached.items
  const payload = await jsonFetch(`${SUJAN_BASE_URL}/reseller/v1/products`, { headers: sujanHeaders() })
  const items = (payload.data || []).filter((item) => !isHiddenSujanProduct(item)).map((item) => {
    const category = logCategory(item.category?.name, item.platform?.name, item.name)
    const basePriceKobo = applyLogPriceRules(item.name, sujanPriceKobo(item.price_minor, 1, activeMarkup))
    return {
      _id: `sujan:${item.id}`, source: 'sujan', title: cleanText(item.name, 110), brand: category, category,
      description: cleanText(item.description || 'Instant digital delivery.'),
      basePriceKobo,
      priceKobo: supplierProductPriceKobo(pricing, `sujan:${item.id}`, basePriceKobo),
      stockCount: number(item.available_stock), quantity: 1, imageUrl: '',
    }
  })
  globalThis.__sujanLogCatalog = { createdAt: Date.now(), pricingVersion, priceRulesVersion: LOG_PRICE_RULES_VERSION, items }
  return items
}

export async function sujanProduct(id, pricing = {}, requestedQuantity = 1) {
  const products = await sujanCatalog(pricing)
  const product = products.find((item) => item._id === `sujan:${id}`)
  const quantity = Number(requestedQuantity)
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100) throw new Error('INVALID_QUANTITY')
  if (!product?.stockCount || product.stockCount < quantity) throw new Error('OUT_OF_STOCK')
  return { id: number(id), title: product.title, unitPriceKobo: product.priceKobo, priceKobo: product.priceKobo * quantity, quantity }
}

function credentialText(data) {
  const value = data?.credentials ?? data?.accounts ?? data?.items ?? data?.delivery ?? data?.account ?? data?.account_information
  if (Array.isArray(value)) return value.map((item) => typeof item === 'string' ? item : item.accountInformation || item.credentials || JSON.stringify(item)).join('\n')
  if (value && typeof value === 'object') return JSON.stringify(value)
  return String(value || '')
}

export async function placeSujanOrder(product) {
  const payload = await jsonFetch(`${SUJAN_BASE_URL}/reseller/v1/orders`, {
    method: 'POST', headers: sujanHeaders(), body: JSON.stringify({ product_id: product.id, quantity: product.quantity }),
  })
  const data = payload.data || payload
  const providerOrderId = String(data.id ?? data.order_id ?? data.orderId ?? data.code ?? '')
  const credentials = credentialText(data)
  return { providerOrderId, credentials }
}
