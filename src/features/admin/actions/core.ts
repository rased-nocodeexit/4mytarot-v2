'use server'

import { z } from 'zod'
import { getDb } from '@/db/client'
import type { User } from '@/db/schemas/users'
import { LOCALES } from '@/routes/locales'
import { adminAction } from '../server/action'

/** Admin UI language, stored apart from preferredLanguage (which drives the member's own e-mails). */
export const setAdminLanguage = adminAction(
  'admin.setLanguage',
  z.object({ locale: z.enum(LOCALES) }),
  async ({ locale }, ctx) => {
    ctx.audit(`user:${ctx.user._id.toHexString()}`)
    await (await getDb())
      .collection<User>('users')
      .updateOne({ _id: ctx.user._id }, { $set: { adminLanguage: locale, updatedAt: new Date() } })
    return { locale }
  },
)
