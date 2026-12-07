import { MongoClient, type Db } from 'mongodb'

/**
 * One MongoClient per server process (shared by the app, route handlers and the proxy).
 * In development the module is re-evaluated on every hot reload, so the client is parked
 * on globalThis to avoid opening a new connection pool each time.
 * Import through '@/db/client' in app code; the proxy imports this file directly because
 * it is not a React Server Component environment.
 */
const globalForMongo = globalThis as unknown as { __mongoClient?: Promise<MongoClient> }

function connect(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set')
  return new MongoClient(uri, {
    appName: '4mytarot-v2',
    maxPoolSize: 20,
    retryWrites: true,
  }).connect()
}

export function getClient(): Promise<MongoClient> {
  globalForMongo.__mongoClient ??= connect().catch((error) => {
    globalForMongo.__mongoClient = undefined
    throw error
  })
  return globalForMongo.__mongoClient
}

export async function getDb(): Promise<Db> {
  const client = await getClient()
  return client.db(process.env.MONGODB_DB ?? '4mytarot')
}
