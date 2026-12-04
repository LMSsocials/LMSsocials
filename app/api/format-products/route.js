import { NextResponse } from 'next/server'
import { FORMAT_CONTENT_TYPES } from '../../../lib/format-files'
import { getDatabase } from '../../../lib/mongodb'

export const runtime = 'nodejs'

function uniqueFormatFiles(files) {
  const seen = new Set()
  return files.filter((file) => {
    const identity = `${String(file.title || '').trim().toLowerCase()}|${String(file.fileName || '').trim().toLowerCase()}|${Number(file.fileSize || 0)}`
    if (seen.has(identity)) return false
    seen.add(identity)
    return true
  })
}

export async function GET() {
  const database = await getDatabase()
  const files = await database.collection('adminAssets')
    .find({ category: 'formats', status: 'live', contentType: { $in: FORMAT_CONTENT_TYPES } }, { projection: { title: 1, description: 1, priceKobo: 1, fileName: 1, fileSize: 1, contentType: 1, createdAt: 1 } })
    .sort({ createdAt: -1 }).limit(100).toArray()
  return NextResponse.json({ files: uniqueFormatFiles(files).map((file) => ({ ...file, _id: String(file._id) })) })
}
