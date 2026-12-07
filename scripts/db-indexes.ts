/**
 * Creates every index declared in src/db/collections.ts (idempotent).
 * Usage: MONGODB_URI=... npm run db:indexes
 */
import { MongoClient } from 'mongodb'
import { INDEXES, ensureIndexes } from '../src/db/collections'

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set')
  const client = await new MongoClient(uri).connect()
  try {
    const db = client.db(process.env.MONGODB_DB ?? '4mytarot')
    await ensureIndexes(db)
    const total = Object.values(INDEXES).reduce((n, list) => n + list.length, 0)
    console.log(`Ensured ${total} indexes on ${db.databaseName}`)
  } finally {
    await client.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
