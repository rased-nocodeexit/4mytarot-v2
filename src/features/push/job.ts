import type { Db, ObjectId } from 'mongodb'
import type { PushDevice } from '@/db/schemas/push'
import { isLocale } from '@/routes/locales'
import { DAILY_CARD_PUSH, DAILY_CARD_URL } from './copy'
import { chunk, expoSender, isDeadToken, type PushMessage, type PushSender } from './expo'
import { dueTimes, isValidTimeZone } from './schedule'

/**
 * Cron job `send-daily-card-push` (every 5 minutes): the daily-card reminder to every device
 * whose local reminder time has come (window rules: ./schedule.ts), in the device's language.
 * Dead tokens (DeviceNotRegistered) are deleted. A device is marked for its local day once
 * Expo accepted the batch, so a failed request is retried at the next tick.
 */
export interface DailyCardPushResult {
  due: number
  sent: number
  removed: number
  failed: number
  dryRun: boolean
}

const message = (d: PushDevice): PushMessage => {
  const copy = DAILY_CARD_PUSH[isLocale(d.locale) ? d.locale : 'de']
  return { to: d.expoPushToken, title: copy.title, body: copy.body, data: { url: DAILY_CARD_URL }, sound: 'default' }
}

export async function sendDailyCardPush(db: Db, opts: { now?: Date; send?: PushSender; dryRun?: boolean } = {}): Promise<DailyCardPushResult> {
  const now = opts.now ?? new Date()
  const send = opts.send ?? expoSender
  const col = db.collection<PushDevice>('pushDevices')

  // Per time zone: the reminder times due there now (one indexed query per zone in use).
  const due: { device: PushDevice; day: string }[] = []
  const zones = (await col.distinct('timeZone', { dailyCardTime: { $ne: null } })) as string[]
  for (const timeZone of zones) {
    if (!isValidTimeZone(timeZone)) continue
    const { day, times } = dueTimes(now, timeZone)
    const rows = await col.find({ timeZone, dailyCardTime: { $in: times }, lastDailyCardDay: { $ne: day } }).toArray()
    for (const device of rows) due.push({ device, day })
  }
  const result: DailyCardPushResult = { due: due.length, sent: 0, removed: 0, failed: 0, dryRun: opts.dryRun === true }
  if (opts.dryRun) return result

  for (const batch of chunk(due)) {
    let tickets
    try {
      tickets = await send(batch.map(({ device }) => message(device)))
    } catch (error) {
      console.error('[send-daily-card-push] batch failed, retried next tick', String(error))
      result.failed += batch.length
      continue
    }
    const dead: ObjectId[] = []
    const marks = []
    for (const [i, ticket] of tickets.entries()) {
      const { device, day } = batch[i]
      if (isDeadToken(ticket)) {
        dead.push(device._id)
        continue
      }
      if (ticket.status === 'ok') result.sent++
      else {
        // Other ticket errors (MessageTooBig, InvalidCredentials …) would repeat every tick: no retry today.
        result.failed++
        console.warn('[send-daily-card-push] ticket error', ticket.message ?? ticket.details?.error)
      }
      marks.push({ updateOne: { filter: { _id: device._id }, update: { $set: { lastDailyCardDay: day } } } })
    }
    if (dead.length > 0) result.removed += (await col.deleteMany({ _id: { $in: dead } })).deletedCount
    if (marks.length > 0) await col.bulkWrite(marks)
  }
  return result
}
