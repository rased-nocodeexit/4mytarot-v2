'use server'

import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { getDb } from '@/db/client'
import type { SeoBacklinkEntry } from '@/db/schemas/seo'
import { AdminError, adminAction } from '@/features/admin/server/action'
import { runSeoSnapshot, type SeoSnapshotReport } from './server'

/** "Jetzt aktualisieren": the latest complete week again (and any missing history). */
export const refreshSeoSnapshot = adminAction('seo.tracking.refresh', z.object({}), async (_input, ctx): Promise<SeoSnapshotReport> => {
  if (!process.env.GSC_CREDENTIALS || !process.env.GSC_SITE) throw new AdminError('gsc_not_configured')
  const report = await runSeoSnapshot()
  ctx.audit(report.week, report)
  return report
})

const backlinkInput = z.object({
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  externalLinks: z.coerce.number().int().min(0).max(10_000_000),
  linkingSites: z.coerce.number().int().min(0).max(1_000_000),
  note: z.string().trim().max(300).default(''),
})

/** Numbers read by hand from Search Console → Links (the API does not report external links). */
export const addSeoBacklinkEntry = adminAction('seo.tracking.backlinks.add', backlinkInput, async (input, ctx) => {
  const doc: SeoBacklinkEntry = { _id: new ObjectId(), ...input, createdAt: new Date() }
  await (await getDb()).collection<SeoBacklinkEntry>('seoBacklinks').insertOne(doc)
  ctx.audit(String(doc._id), input)
  return null
})

export const deleteSeoBacklinkEntry = adminAction('seo.tracking.backlinks.delete', z.object({ id: z.string().regex(/^[a-f0-9]{24}$/) }), async (input, ctx) => {
  await (await getDb()).collection<SeoBacklinkEntry>('seoBacklinks').deleteOne({ _id: new ObjectId(input.id) })
  ctx.audit(input.id)
  return null
})
