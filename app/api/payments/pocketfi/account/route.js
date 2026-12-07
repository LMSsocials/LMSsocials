import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { getDatabase } from '../../../../../lib/mongodb'
import { SESSION_COOKIE, verifySessionToken } from '../../../../../lib/auth'
import { createPocketFiVirtualAccount } from '../../../../../lib/pocketfi'

export const runtime = 'nodejs'

function publicAccount(account) {
  if (!account?.accountNumber) return null
  return { bankName: String(account.bankName || ''), accountNumber: String(account.accountNumber), accountName: String(account.accountName || '') }
}

function needsReplacement(account) {
  if (!account?.accountNumber) return false
  const configuredBank = String(process.env.POCKETFI_VIRTUAL_ACCOUNT_BANK || 'paga').trim().toLowerCase()
  const accountBank = String(account.providerBank || account.bankName || '').trim().toLowerCase()
  return Boolean(accountBank && !accountBank.includes(configuredBank))
}

async function getAuthenticatedUser() {
  const store = await cookies()
  const session = await verifySessionToken(store.get(SESSION_COOKIE)?.value)
  if (!session?.sub || !ObjectId.isValid(session.sub)) return null
  const database = await getDatabase()
  const user = await database.collection('users').findOne({ _id: new ObjectId(session.sub) })
  return user ? { database, user } : null
}

export async function GET() {
  const auth = await getAuthenticatedUser()
  if (!auth) return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  const account = auth.user.pocketfiVirtualAccount
  return NextResponse.json({ account: needsReplacement(account) ? null : publicAccount(account) })
}

export async function POST() {
  const auth = await getAuthenticatedUser()
  if (!auth) return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  const previousAccount = auth.user.pocketfiVirtualAccount
  if (previousAccount?.accountNumber && !needsReplacement(previousAccount)) return NextResponse.json({ account: publicAccount(previousAccount) })
  try {
    const account = await createPocketFiVirtualAccount({ name: auth.user.name, email: auth.user.email })
    const users = auth.database.collection('users')
    await users.createIndex({ 'pocketfiVirtualAccount.accountNumber': 1 }, { unique: true, sparse: true })
    const existingOwner = await users.findOne({
      $or: [
        { 'pocketfiVirtualAccount.accountNumber': account.accountNumber },
        { 'pocketfiVirtualAccountHistory.accountNumber': account.accountNumber },
      ],
    }, { projection: { _id: 1 } })
    if (existingOwner) throw new Error('PocketFi returned an account number that is already assigned')

    const now = new Date()
    const filter = { _id: auth.user._id }
    const update = { $set: { pocketfiVirtualAccount: account, updatedAt: now } }
    if (previousAccount?.accountNumber) {
      filter['pocketfiVirtualAccount.accountNumber'] = String(previousAccount.accountNumber)
      update.$push = { pocketfiVirtualAccountHistory: { ...previousAccount, replacedAt: now } }
    } else {
      filter['pocketfiVirtualAccount.accountNumber'] = { $exists: false }
    }
    const result = await users.updateOne(filter, update)
    if (!result.modifiedCount) {
      const latest = await users.findOne({ _id: auth.user._id }, { projection: { pocketfiVirtualAccount: 1 } })
      return NextResponse.json({ account: publicAccount(latest?.pocketfiVirtualAccount) })
    }
    return NextResponse.json({ account: publicAccount(account) }, { status: previousAccount?.accountNumber ? 200 : 201 })
  } catch (error) {
    console.error('[pocketfi/account]', { message: error.message })
    return NextResponse.json({ message: 'Your dedicated account is not available yet. Please try again shortly.' }, { status: 502 })
  }
}
