import { MongoClient, ObjectId, type Db } from 'mongodb'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PushDevice } from '@/db/schemas/push'
import { MAX_DEVICES_PER_USER, registerDevice } from './devices'
import type { PushMessage, PushTicket } from './expo'
import { sendDailyCardPush } from './job'

let server: MongoMemoryServer
let client: MongoClient
let db: Db

beforeAll(async () => {
  server = await MongoMemoryServer.create()
  client = await new MongoClient(server.getUri()).connect()
  db = client.db('push-test')
}, 120_000)

afterAll(async () => {
  await client?.close()
  await server?.stop()
})

beforeEach(async () => {
  for (const c of await db.collections()) await c.deleteMany({})
})

const user = new ObjectId()
const token = (n: number) => `ExponentPushToken[device-${String(n).padStart(4, '0')}]`
// 07:00 UTC = 08:00 Zurich, 10:00 Istanbul.
const NOW = new Date('2026-12-17T07:00:00Z')

describe('daily-card push job', () => {
  it('sends to due devices in their language, removes dead tokens, and sends once a day', async () => {
    await registerDevice(db, user, { expoPushToken: token(1), platform: 'ios', locale: 'de', timeZone: 'Europe/Zurich', dailyCardTime: '08:00' })
    await registerDevice(db, user, { expoPushToken: token(2), platform: 'android', locale: 'tr', timeZone: 'Europe/Istanbul', dailyCardTime: '10:00' })
    await registerDevice(db, user, { expoPushToken: token(3), platform: 'android', locale: 'en', timeZone: 'Europe/Zurich', dailyCardTime: '08:00' })
    await registerDevice(db, user, { expoPushToken: token(4), platform: 'ios', locale: 'en', timeZone: 'Europe/Zurich', dailyCardTime: '09:00' })
    await registerDevice(db, user, { expoPushToken: token(5), platform: 'ios', locale: 'en', timeZone: 'Europe/Zurich', dailyCardTime: null })

    const sent: PushMessage[] = []
    const send = vi.fn(async (batch: PushMessage[]): Promise<PushTicket[]> => {
      sent.push(...batch)
      return batch.map((m) => (m.to === token(3) ? { status: 'error', details: { error: 'DeviceNotRegistered' } } : { status: 'ok', id: 'x' }))
    })
    const result = await sendDailyCardPush(db, { now: NOW, send })
    expect(result).toMatchObject({ due: 3, sent: 2, removed: 1, failed: 0 })
    expect(sent.map((m) => m.to).sort()).toEqual([token(1), token(2), token(3)])
    expect(sent.find((m) => m.to === token(1))?.title).toBe('Deine Tageskarte')
    expect(sent.find((m) => m.to === token(2))?.title).toBe('Günün Kartı')
    expect(sent[0].data).toEqual({ url: '4mytarot://daily-card' })
    expect(await db.collection('pushDevices').countDocuments({ expoPushToken: token(3) })).toBe(0)

    // Five minutes later: still in the window, but already sent today.
    const again = await sendDailyCardPush(db, { now: new Date(NOW.getTime() + 5 * 60_000), send })
    expect(again.due).toBe(0)
  })

  it('retries at the next tick when the Expo request fails', async () => {
    await registerDevice(db, user, { expoPushToken: token(1), platform: 'ios', locale: 'de', timeZone: 'Europe/Zurich', dailyCardTime: '08:00' })
    const down = vi.fn(async () => {
      throw new Error('expo push 503')
    })
    expect(await sendDailyCardPush(db, { now: NOW, send: down })).toMatchObject({ due: 1, sent: 0, failed: 1 })
    const ok = vi.fn(async (batch: PushMessage[]) => batch.map((): PushTicket => ({ status: 'ok' })))
    expect(await sendDailyCardPush(db, { now: new Date(NOW.getTime() + 5 * 60_000), send: ok })).toMatchObject({ due: 1, sent: 1 })
  })

  it('keeps one row per token and at most 10 devices per user', async () => {
    for (let n = 0; n < 12; n++) {
      await registerDevice(db, user, { expoPushToken: token(n), platform: 'ios', locale: 'de', timeZone: 'Europe/Zurich', dailyCardTime: '08:00' }, new Date(NOW.getTime() + n * 1000))
    }
    const rows = await db.collection<PushDevice>('pushDevices').find({ userId: user }).toArray()
    expect(rows).toHaveLength(MAX_DEVICES_PER_USER)
    expect(rows.some((r) => r.expoPushToken === token(0) || r.expoPushToken === token(1))).toBe(false)

    // The same phone signed in to another account moves there.
    const other = new ObjectId()
    await registerDevice(db, other, { expoPushToken: token(11), platform: 'ios', locale: 'en', timeZone: 'Europe/Zurich', dailyCardTime: '07:30' })
    expect(await db.collection('pushDevices').countDocuments({ expoPushToken: token(11) })).toBe(1)
    expect((await db.collection<PushDevice>('pushDevices').findOne({ expoPushToken: token(11) }))?.userId.toHexString()).toBe(other.toHexString())
  })
})
