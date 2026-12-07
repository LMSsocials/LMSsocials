import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { createPocketFiVirtualAccount } from '../lib/pocketfi.js'

const originalEnv = {
  POCKETFI_BASE_URL: process.env.POCKETFI_BASE_URL,
  POCKETFI_API_KEY: process.env.POCKETFI_API_KEY,
  POCKETFI_MERCHANT_ID: process.env.POCKETFI_MERCHANT_ID,
  POCKETFI_FALLBACK_PHONE: process.env.POCKETFI_FALLBACK_PHONE,
  POCKETFI_VIRTUAL_ACCOUNT_BANK: process.env.POCKETFI_VIRTUAL_ACCOUNT_BANK,
}

function configurePocketFi() {
  process.env.POCKETFI_BASE_URL = 'https://api.pocketfi.test/api/v1'
  process.env.POCKETFI_API_KEY = 'test-key'
  process.env.POCKETFI_MERCHANT_ID = 'merchant-1'
  process.env.POCKETFI_FALLBACK_PHONE = '08012345678'
  delete process.env.POCKETFI_VIRTUAL_ACCOUNT_BANK
}

afterEach(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
})

test('virtual account generation defaults to Paga and keeps using the merchant fallback phone', async (t) => {
  configurePocketFi()
  let requestBody
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    requestBody = JSON.parse(options.body)
    return Response.json({
      status: true,
      banks: [
        { bankName: 'Kuda', accountNumber: '1111111111', accountName: 'Old rail' },
        { bankName: 'Paga', accountNumber: '2222222222', accountName: 'LMS / Ada' },
      ],
    })
  })

  const account = await createPocketFiVirtualAccount({ name: 'Ada Lovelace', email: 'ada@example.com' })

  assert.equal(requestBody.bank, 'paga')
  assert.equal(requestBody.phone, '08012345678')
  assert.equal(account.bankName, 'Paga')
  assert.equal(account.providerBank, 'paga')
  assert.equal(account.accountNumber, '2222222222')
})

test('virtual account bank can be changed without another code release', async (t) => {
  configurePocketFi()
  process.env.POCKETFI_VIRTUAL_ACCOUNT_BANK = 'nomba'
  let requestBody
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    requestBody = JSON.parse(options.body)
    return Response.json({ status: true, banks: [{ bankName: 'Nomba MFB', accountNumber: '3333333333', accountName: 'LMS / Grace' }] })
  })

  const account = await createPocketFiVirtualAccount({ name: 'Grace Hopper', email: 'grace@example.com' })

  assert.equal(requestBody.bank, 'nomba')
  assert.equal(account.providerBank, 'nomba')
})

test('PocketFi cannot silently return a different bank from the requested rail', async (t) => {
  configurePocketFi()
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    status: true,
    banks: [{ bankName: 'Kuda', accountNumber: '4444444444', accountName: 'Old rail' }],
  }))

  await assert.rejects(
    createPocketFiVirtualAccount({ name: 'Mary Jackson', email: 'mary@example.com' }),
    /could not generate an account/i,
  )
})
