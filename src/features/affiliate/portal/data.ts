import 'server-only'
import { cache } from 'react'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { requireRolePage } from '@/server/auth/guards'
import { getPartnerPortalData } from '../server'

export const partnerLoginPath = (locale: Locale) =>
  `${href(locale, { key: 'login' })}?next=${encodeURIComponent(href(locale, { key: 'partnerArea', section: 'dashboard' }))}`

/**
 * The signed-in partner and their portal data, once per request (the layout chip and the
 * page share it). Signed out → login; signed in without the partner role → 403.
 */
export const loadPartnerPortal = cache(async (locale: Locale) => {
  const user = await requireRolePage('partner', partnerLoginPath(locale))
  return { user, data: await getPartnerPortalData(user._id) }
})
