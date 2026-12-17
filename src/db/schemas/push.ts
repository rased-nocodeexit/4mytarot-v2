/** Devices of the mobile apps that receive push notifications (src/features/push). */
import { z } from 'zod'
import { objectId, timestamps } from './common'

export const pushDeviceSchema = z.object({
  _id: objectId,
  userId: objectId,
  /** ExponentPushToken[…]; one row per token, re-registering moves it to the current account. */
  expoPushToken: z.string(),
  platform: z.enum(['ios', 'android']),
  locale: z.enum(['de', 'en', 'es', 'it', 'fr', 'tr']),
  /** IANA zone of the device, e.g. Europe/Zurich. */
  timeZone: z.string(),
  /** Local time of the daily-card reminder, "HH:MM", or null for none. */
  dailyCardTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullable(),
  /** Local day (YYYY-MM-DD) the reminder last went out: at most one a day. */
  lastDailyCardDay: z.string().nullable(),
  ...timestamps,
})

export type PushDevice = z.infer<typeof pushDeviceSchema>
