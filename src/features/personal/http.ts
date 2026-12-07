import 'server-only'
import { z } from 'zod'
import { LOCALES, isLocale, type Locale } from '@/routes/locales'
import { errorResponse } from '@/server/auth/guards'
import { noStore } from '@/server/http'
import { personalErrorResponse } from './server'

/** JSON error for the personal routes: AiError / access codes first, then the generic mapping. */
export function personalError(error: unknown): Response {
  const mapped = personalErrorResponse(error, noStore)
  if (mapped) return mapped
  const res = errorResponse(error)
  return new Response(res.body, { status: res.status, headers: { ...noStore, 'Content-Type': 'application/json' } })
}

export const localeSchema = z.enum(LOCALES)

/** ?locale= (or ?lang=), else the user's preferred language. */
export function localeParam(url: URL, fallback: Locale): Locale {
  const v = url.searchParams.get('locale') ?? url.searchParams.get('lang') ?? ''
  return isLocale(v) ? v : fallback
}
