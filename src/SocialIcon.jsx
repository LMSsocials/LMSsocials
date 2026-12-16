import { CircleUserRound, Gamepad2, LayoutGrid, Linkedin, Mail, MessageCircle, Music2, Network, PackageOpen, Phone, Pin, Send, Trophy, Tv } from 'lucide-react'

const brandLogos = {
  Facebook: ['facebook', '1877F2'], Instagram: ['instagram', 'E4405F'], TikTok: ['tiktok', '000000'], Snapchat: ['snapchat', 'FFFC00'],
  TrustPilot: ['trustpilot', '00B67A'], Reddit: ['reddit', 'FF4500'], Gmail: ['gmail', 'EA4335'], YouTube: ['youtube', 'FF0000'],
  'X / Twitter': ['x', '000000'], GitHub: ['github', '181717'], Discord: ['discord', '5865F2'],
  Pinterest: ['pinterest', 'BD081C'], Telegram: ['telegram', '26A5E4'], WhatsApp: ['whatsapp', '25D366'],
  Spotify: ['spotify', '1ED760'],
  VPN: ['openvpn', 'EA7E20'],
  'Apple ID': ['apple', '000000'],
  SoundCloud: ['soundcloud', 'FF5500'], Roblox: ['roblox', '000000'], Twitch: ['twitch', '9146FF'],
  Yelp: ['yelp', 'D32323'], Quora: ['quora', 'B92B27'],
  OnlyFans: ['onlyfans', '00AFF0'],
  'Facebook Dating': ['facebook', '1877F2'], Netflix: ['netflix', 'E50914'],
  'Apple Music': ['applemusic', 'FA243C'],
}

const textPlusLogo = 'https://play-lh.googleusercontent.com/a9kW-OSwOC0_au9tEr6GyVHM5WwugvvR-Yp9ftt9jxrnKr3JCWe9PHgpnzQ5_3RW1lVNhoVh2A8s7qxk7ax-9A=s0-br30'
const nextPlusLogo = 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/fa/6e/62/fa6e6219-5554-4cb3-231a-caa9b43515a9/AppIcon-0-0-1x_U007emarketing-0-10-0-85-220.png/512x512bb.png'
const chatGptLogo = 'https://cdn.oaistatic.com/assets/favicon-miwirzcw.ico'

const fallbackIcons = {
  'Google Voice': Phone, Proxy: Network, 'LMS Socials': PackageOpen, All: LayoutGrid,
  TikTok: Music2, Reddit: MessageCircle, Gmail: Mail, Email: Mail, 'X / Twitter': Send, LinkedIn: Linkedin, Discord: Gamepad2, Pinterest: Pin,
  'Live Match': Trophy, 'Prime Video': Tv,
}

function vpnProviderLogo(title) {
  const name = String(title || '').toLowerCase()
  if (name.includes('avast')) return 'https://cdn.simpleicons.org/avast/FF7800'
  if (name.includes('nord')) return 'https://cdn.simpleicons.org/nordvpn/4687FF'
  if (name.includes('pia') || name.includes('private internet')) return 'https://cdn.simpleicons.org/privateinternetaccess/1A6EFF'
  if (name.includes('hma') || name.includes('hide my ass')) return 'https://hidemyass.com/favicon.ico'
  if (name.includes('ip vanish') || name.includes('ipvanish')) return 'https://www.ipvanish.com/wp-content/uploads/2021/09/ipvanish-logo.svg'
  return null
}

export default function SocialIcon({ category, title }) {
  if (category === 'TextPlus') return <img className='social-logo' src={textPlusLogo} alt='' aria-hidden='true' loading='lazy' />
  if (category === 'NextPlus') return <img className='social-logo' src={nextPlusLogo} alt='' aria-hidden='true' loading='lazy' />
  if (category === 'Prime Video') return <img className='social-logo' src='https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/primevideo.svg' alt='' aria-hidden='true' loading='lazy' />
  if (category === 'Grok AI') return <img className='social-logo' src='/assets/grok-logomark.svg' alt='' aria-hidden='true' />
  if (category === 'ChatGPT') return <img className='social-logo' src={chatGptLogo} alt='' aria-hidden='true' loading='lazy' />
  const providerLogo = category === 'VPN' ? vpnProviderLogo(title) : null
  if (providerLogo) return <img className='social-logo' src={providerLogo} alt='' aria-hidden='true' loading='lazy' />
  if (category === 'Proxy') return <img className='social-logo proxy-logo' src='/assets/proxy-logo.jpg' alt='' aria-hidden='true' loading='lazy' />
  const logo = brandLogos[category]
  if (logo) return <img className='social-logo' src={`https://cdn.simpleicons.org/${logo[0]}/${logo[1]}`} alt='' aria-hidden='true' loading='lazy' />
  const Icon = fallbackIcons[category] || CircleUserRound
  return <Icon aria-hidden='true' />
}
