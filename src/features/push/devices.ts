import { ObjectId, type Db } from 'mongodb'
import type { PushDevice } from '@/db/schemas/push'
import type { Locale } from '@/routes/locales'

/** A user keeps at most this many devices; registering an eleventh drops the least recently seen. */
export const MAX_DEVICES_PER_USER = 10

export interface DeviceInput {
  expoPushToken: string
  platform: 'ios' | 'android'
  locale: Locale
  timeZone: string
  dailyCardTime: string | null
}

const devices = (db: Db) => db.collection<PushDevice>('pushDevices')

/**
 * Upsert by token: the same phone re-registering (new reminder time, new language, a moved
 * time zone, or another account signed in on it) updates its one row, so a phone never gets
 * two reminders. Called on every app start, so `updatedAt` also says which devices are alive.
 */
export async function registerDevice(db: Db, userId: ObjectId, input: DeviceInput, now = new Date()): Promise<void> {
  await devices(db).updateOne(
    { expoPushToken: input.expoPushToken },
    {
      $set: { userId, platform: input.platform, locale: input.locale, timeZone: input.timeZone, dailyCardTime: input.dailyCardTime, updatedAt: now },
      $setOnInsert: { _id: new ObjectId(), lastDailyCardDay: null, createdAt: now },
    },
    { upsert: true },
  )
  const surplus = await devices(db)
    .find({ userId }, { projection: { _id: 1 } })
    .sort({ updatedAt: -1, _id: -1 })
    .skip(MAX_DEVICES_PER_USER)
    .toArray()
  if (surplus.length > 0) await devices(db).deleteMany({ _id: { $in: surplus.map((d) => d._id) } })
}

/** Unregisters a token of this user (sign-out, notifications switched off). */
export async function removeDevice(db: Db, userId: ObjectId, expoPushToken: string): Promise<boolean> {
  return (await devices(db).deleteOne({ userId, expoPushToken })).deletedCount > 0
}
