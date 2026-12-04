import assert from 'node:assert/strict'
import test from 'node:test'
import { formatDeliveredCredential, isVpnDelivery, vpnCredentialFields } from '../lib/delivery-credentials.js'

test('VPN delivery detection works for catalog titles even when the stored brand is generic', () => {
  assert.equal(isVpnDelivery({ productTitle: 'NORD VPN', brand: 'Marketplace' }), true)
  assert.equal(isVpnDelivery({ productTitle: 'Express 20 days Phone Login', brand: 'Marketplace' }), true)
  assert.equal(isVpnDelivery({ productTitle: 'Instagram account', brand: 'Marketplace' }), false)
})

test('VPN JSON envelopes expose only the nested email and password', () => {
  const raw = JSON.stringify({ id: 1234, product_id: 98, product_name: 'IP VANISH VPN 7 DAYS', unit_price: 500, credentials: 'IP VANISH\ncustomer@example.com\nPassword\nsecret-value' })
  assert.deepEqual(vpnCredentialFields(raw), { username: 'customer@example.com', password: 'secret-value' })
  assert.equal(formatDeliveredCredential({ code: raw, productTitle: 'IP VANISH VPN 7 DAYS' }), 'Email: customer@example.com\nPassword: secret-value')
})

test('Singular supplier credential envelopes are supported', () => {
  const raw = JSON.stringify({ id: 1234, product_id: 98, credential: 'Email\ncustomer@example.com\nPassword\nsecret-value' })
  assert.equal(formatDeliveredCredential({ code: raw, productTitle: 'NORD VPN' }), 'Email: customer@example.com\nPassword: secret-value')
})

test('Labeled VPN credentials preserve usernames and passwords', () => {
  const raw = JSON.stringify({ order_id: 57, credentials: 'Username:\nvpn-user\nPassword:\np@ss:word' })
  assert.equal(formatDeliveredCredential({ code: raw, productTitle: 'PIA VPN 7 DAYS' }), 'Username: vpn-user\nPassword: p@ss:word')
})

test('VPN credentials separated by supplier backslashes are formatted', () => {
  const raw = JSON.stringify({ order_id: 57, credentials: 'Username:\\vpn-user\\Password:\\p@ss:word' })
  assert.equal(formatDeliveredCredential({ code: raw, productTitle: 'PIA VPN 7 DAYS' }), 'Username: vpn-user\nPassword: p@ss:word')
})

test('VPN credentials separated by supplier tabs are formatted', () => {
  const raw = JSON.stringify({ credential: 'Username:\tvpn-user\tPassword:\tp@ss:word' })
  assert.equal(formatDeliveredCredential({ code: raw, productTitle: 'PIA VPN 7 DAYS' }), 'Username: vpn-user\nPassword: p@ss:word')
})

test('Non-VPN deliveries remain exactly as supplied', () => {
  const raw = 'mail@example.com|password|recovery note'
  assert.equal(formatDeliveredCredential({ code: raw, productTitle: 'Gmail account' }), raw)
})

test('Sujan TextPlus Microsoft credentials receive clear login labels', () => {
  const raw = 'customer@outlook.com|microsoft-password'
  assert.equal(formatDeliveredCredential({ code: raw, productTitle: 'MICROSOFT TEXTPLUS (Login Video in Telegram)', source: 'sujan' }), 'Email: customer@outlook.com\nPassword: microsoft-password')
})

test('Sujan Google-login credentials receive clear login labels', () => {
  const raw = 'customer@gmail.com|google-password'
  assert.equal(formatDeliveredCredential({ code: raw, productTitle: 'TEXTPLUS GOOGLE LOGIN', source: 'sujan' }), 'Email: customer@gmail.com\nPassword: google-password')
})

test('Sujan social credentials label email access and 2FA fields', () => {
  const raw = 'social-user|social-password|mail@example.com|mail-password|JBSWY3DPEHPK3PXP'
  assert.equal(formatDeliveredCredential({ code: raw, productTitle: 'Clone X Twitter | Hotmail | FULL 2FA', source: 'sujan' }), 'Username: social-user\nPassword: social-password\nEmail: mail@example.com\nEmail password: mail-password\n2FA secret: JBSWY3DPEHPK3PXP')
})

test('Sujan credential objects retain password and 2FA details', () => {
  const raw = JSON.stringify({ username: 'social-user', password: 'social-password', two_factor_secret: 'JBSWY3DPEHPK3PXP' })
  assert.equal(formatDeliveredCredential({ code: raw, productTitle: 'TikTok FULL 2FA', source: 'sujan' }), 'Username: social-user\nPassword: social-password\n2FA secret: JBSWY3DPEHPK3PXP')
})

test('BulkAcc deliveries remain exactly as supplied even for VPN products', () => {
  const raw = '{"credentials":"Username: supplier-user\\nPassword: supplier-password","note":"keep this envelope"}'
  assert.equal(formatDeliveredCredential({ code: raw, productTitle: 'NORD VPN', source: 'bulkacc' }), raw)
})
