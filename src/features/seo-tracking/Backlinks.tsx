'use client'

import { ExternalLink, Link2, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { PanelTitle } from '@/features/admin/site/blocks'
import { Button, Field, Input } from '@/features/admin/ui/controls'
import { adminButtonClass, Panel, PanelBody, PanelHeader } from '@/features/admin/ui/server'
import { useAdminAction } from '@/features/admin/ui/useAdminAction'
import { addSeoBacklinkEntry, deleteSeoBacklinkEntry } from './actions'
import { LINKS_ID } from './NextSteps'
import type { SeoTrackingData } from './server'
import { useSeoFormat } from './useSeoFormat'

/** Links from other websites, read by hand in Search Console (its API does not report them). */
export function Backlinks({ data }: { data: SeoTrackingData }) {
  const f = useSeoFormat()
  const empty = { day: data.today, externalLinks: '', linkingSites: '', note: '' }
  const [form, setForm] = useState(empty)
  const add = useAdminAction(addSeoBacklinkEntry, { success: f.tr('added'), onSuccess: () => setForm(empty) })
  const remove = useAdminAction(deleteSeoBacklinkEntry, { success: f.tr('deleted') })
  return (
    <Panel id={LINKS_ID} className="scroll-mt-20">
      <PanelHeader
        title={<PanelTitle icon={<Link2 />}>{f.tr('backlinksTitle')}</PanelTitle>}
        description={f.tr('backlinksHint')}
        actions={
          data.property ? (
            <a href={`https://search.google.com/search-console/links?resource_id=${encodeURIComponent(data.property)}`} target="_blank" rel="noreferrer" className={adminButtonClass('secondary', 'sm')}>
              {f.tr('backlinksOpen')}
              <ExternalLink aria-hidden />
            </a>
          ) : null
        }
      />
      <PanelBody className="space-y-5">
        <form
          className="grid grid-cols-2 gap-3 lg:grid-cols-[9rem_9rem_10rem_1fr_auto] lg:items-end"
          onSubmit={(e) => {
            e.preventDefault()
            add.run({ day: form.day, externalLinks: Number(form.externalLinks), linkingSites: Number(form.linkingSites), note: form.note })
          }}
        >
          <Field label={f.tr('colDay')} required error={add.fieldErrors?.day} className="col-span-2 lg:col-span-1">
            <Input type="date" required value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })} />
          </Field>
          <Field label={f.tr('colExternalLinks')} required error={add.fieldErrors?.externalLinks}>
            <Input type="number" min={0} inputMode="numeric" required value={form.externalLinks} onChange={(e) => setForm({ ...form, externalLinks: e.target.value })} />
          </Field>
          <Field label={f.tr('colLinkingSites')} required error={add.fieldErrors?.linkingSites}>
            <Input type="number" min={0} inputMode="numeric" required value={form.linkingSites} onChange={(e) => setForm({ ...form, linkingSites: e.target.value })} />
          </Field>
          <Field label={f.tr('colNote')} error={add.fieldErrors?.note} className="col-span-2 lg:col-span-1">
            <Input value={form.note} maxLength={300} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </Field>
          <Button type="submit" disabled={add.pending} className="col-span-2 lg:col-span-1">
            {f.tr('add')}
          </Button>
        </form>
        {data.backlinks.length ? (
          <ul className="divide-y divide-line border-t border-line">
            {data.backlinks.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-4 py-2.5 text-[0.8125rem] leading-5">
                <div className="min-w-0">
                  <p className="text-ink">{f.tr('backlinksEntry', { links: f.num(b.externalLinks), sites: f.num(b.linkingSites) })}</p>
                  <p className="text-xs leading-5 [overflow-wrap:anywhere] text-ink-muted">
                    {f.date(b.day)}
                    {b.note ? ` · ${b.note}` : null}
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => remove.run({ id: b.id })} disabled={remove.pending} aria-label={f.tr('deleteEntry', { day: f.date(b.day) })}>
                  <Trash2 aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[0.8125rem] leading-5 text-ink-muted">{f.tr('backlinksEmpty')}</p>
        )}
      </PanelBody>
    </Panel>
  )
}
