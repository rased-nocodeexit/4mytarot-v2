import { z } from 'zod'
import { getDb } from '@/db/client'
import { registerDevice, removeDevice } from '@/features/push/devices'
import { TIME_PATTERN, isValidTimeZone } from '@/features/push/schedule'
import { LOCALES } from '@/routes/locales'
import { hasBearer } from '@/server/auth/bearer'
import { HttpError, errorResponse, requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

/** Expo tokens look like ExponentPushToken[xxxx] (older SDKs: ExpoPushToken[xxxx]). */
const ExpoToken = z.string().regex(/^Expo(nent)?PushToken\[[A-Za-z0-9_-]{10,200}\]$/)

const Register = z.object({
  expoPushToken: ExpoToken,
  platform: z.enum(['ios', 'android']),
  locale: z.enum(LOCALES),
  timeZone: z.string().max(64).refine(isValidTimeZone, 'unknown time zone'),
  dailyCardTime: z.string().regex(TIME_PATTERN).nullable(),
})

/** Push devices belong to the apps: only bearer sessions, never a browser cookie. */
async function requireAppUser(request: Request) {
  if (!hasBearer(request.headers)) throw new HttpError(401, 'unauthorized')
  return requireUser()
}

const Unregister = z.object({ expoPushToken: ExpoToken })

/**
 * POST /api/app/v1/push (bearer) → { ok: true }: registers this phone for push, or updates
 * its reminder time / language / zone. One row per token, at most 10 phones per account.
 */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireAppUser(request)
    const body = Register.parse(await readJson(request))
    if (!(await rateLimit(`push-register:${user._id.toHexString()}`, 30, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    await registerDevice(await getDb(), user._id, body)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}

/** DELETE /api/app/v1/push { expoPushToken } (bearer) → { ok: true }: no more pushes to this phone. */
export async function DELETE(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireAppUser(request)
    const body = Unregister.parse(await readJson(request))
    await removeDevice(await getDb(), user._id, body.expoPushToken)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
