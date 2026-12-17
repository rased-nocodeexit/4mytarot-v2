/**
 * When a device's daily-card reminder is due. Each device stores its local reminder time
 * ("HH:MM") and IANA time zone; the cron job `send-daily-card-push` runs every 5 minutes
 * (deploy/cron.d-4mytarot) and sends to every device whose local time has reached its reminder
 * time within the last CATCH_UP_MINUTES and that has not had one today (local day).
 *
 * Why a catch-up window instead of "this 5-minute slot": a tick can be lost (deploy, restart,
 * a previous run still holding the job lock). With the window the reminder simply goes out at
 * the next tick, a little late, instead of not at all; `lastDailyCardDay` keeps it to one a day.
 * Normally it goes out at the first tick at or after the chosen time, so at most ~5 minutes late.
 * The window never reaches back over local midnight (a 23:50 reminder missed until 00:05 is
 * skipped rather than sent the next morning as yesterday's). Pure; covered by schedule.test.ts.
 */

export const CRON_INTERVAL_MINUTES = 5
export const CATCH_UP_MINUTES = 30

export const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone }).format(0)
    return true
  } catch {
    return false
  }
}

/** The local calendar day and minute of the day at `now` in `timeZone`. */
export function localClock(now: Date, timeZone: string): { day: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00'
  return { day: `${get('year')}-${get('month')}-${get('day')}`, minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

const hhmm = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

/**
 * The reminder times ("HH:MM") due in `timeZone` at `now`: from CATCH_UP_MINUTES ago (exclusive)
 * up to the current minute (inclusive), within today. The job queries devices of that zone
 * whose `dailyCardTime` is one of them and whose `lastDailyCardDay` is not `day`.
 */
export function dueTimes(now: Date, timeZone: string, catchUp = CATCH_UP_MINUTES): { day: string; times: string[] } {
  const { day, minutes } = localClock(now, timeZone)
  const times: string[] = []
  for (let m = Math.max(0, minutes - catchUp + 1); m <= minutes; m++) times.push(hhmm(m))
  return { day, times }
}

/** The same rule for one device (tests, and a guard before sending). */
export function isDue(device: { timeZone: string; dailyCardTime: string | null; lastDailyCardDay: string | null }, now: Date, catchUp = CATCH_UP_MINUTES): boolean {
  if (!device.dailyCardTime || !isValidTimeZone(device.timeZone)) return false
  const { day, times } = dueTimes(now, device.timeZone, catchUp)
  return device.lastDailyCardDay !== day && times.includes(device.dailyCardTime)
}
