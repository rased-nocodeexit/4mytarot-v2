/**
 * Expo Push API client (https://docs.expo.dev/push-notifications/sending-notifications/):
 * messages go out in batches of 100 (the API's limit per request); each message gets a ticket
 * in the same order. A ticket error `DeviceNotRegistered` means the app was uninstalled or the
 * token is dead: the caller deletes that device. EXPO_ACCESS_TOKEN is needed only when
 * "enhanced push security" is switched on for the Expo project.
 */
export const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send'
export const EXPO_BATCH = 100

export interface PushMessage {
  to: string
  title: string
  body: string
  data?: Record<string, unknown>
  sound?: 'default' | null
  channelId?: string
}

export type PushTicket = { status: 'ok'; id?: string } | { status: 'error'; message?: string; details?: { error?: string } }

export type PushSender = (batch: PushMessage[]) => Promise<PushTicket[]>

export const expoSender: PushSender = async (batch) => {
  const token = process.env.EXPO_ACCESS_TOKEN?.trim()
  const res = await fetch(EXPO_PUSH_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Accept-Encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(batch),
    signal: AbortSignal.timeout(15_000),
  })
  if (!res.ok) throw new Error(`expo push ${res.status}`)
  const body = (await res.json()) as { data?: PushTicket[] }
  if (!Array.isArray(body.data) || body.data.length !== batch.length) throw new Error('expo push: unexpected answer')
  return body.data
}

export const isDeadToken = (ticket: PushTicket) => ticket.status === 'error' && ticket.details?.error === 'DeviceNotRegistered'

export function chunk<T>(items: readonly T[], size = EXPO_BATCH): T[][] {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}
