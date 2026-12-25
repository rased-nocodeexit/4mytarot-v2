'use client'

import { CheckCircle2, ClipboardCopy, ExternalLink, Link2, ListTodo, Send, TriangleAlert } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { SeoSnapshot } from '@/db/schemas/seo'
import { useI18n } from '@/i18n/client'
import { PanelTitle } from '@/features/admin/site/blocks'
import { Button } from '@/features/admin/ui/controls'
import { IconTile } from '@/features/admin/ui/recipes'
import { adminButtonClass, Panel, PanelBody, PanelHeader } from '@/features/admin/ui/server'
import { toast } from '@/features/admin/ui/toast'
import type { Tone } from '@/features/admin/ui/tones'
import { backlinksDue, missingUrls } from './insights'
import { useSeoFormat } from './useSeoFormat'

export const LINKS_ID = 'seo-links'

/** Google allows about ten manual requests a day. */
const REQUESTS_PER_DAY = 10

const CONSOLE = 'https://search.google.com/search-console'

/** Search Console's own page about one of our URLs (there is the button "Indexierung beantragen"). */
export const inspectUrl = (property: string, url: string) => `${CONSOLE}/inspect?resource_id=${encodeURIComponent(property)}&id=${encodeURIComponent(url)}`

/** What a person can do now, derived from the latest numbers. */
export function NextSteps({ latest, property, lastBacklinkDay, today }: { latest: SeoSnapshot | null; property: string | null; lastBacklinkDay: string | null; today: string }) {
  const { t } = useI18n()
  const f = useSeoFormat()
  const missing = latest ? missingUrls(latest) : []
  const batch = missing.slice(0, REQUESTS_PER_DAY)
  const sitemapErrors = latest?.sitemaps.reduce((sum, s) => sum + s.errors, 0) ?? 0
  const linksDue = backlinksDue(lastBacklinkDay, today)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(batch.join('\n'))
      toast.success(t('admin.common.copied'))
    } catch {
      toast.error(t('admin.common.error'))
    }
  }

  return (
    <Panel>
      <PanelHeader title={<PanelTitle icon={<ListTodo />}>{f.tr('todoTitle')}</PanelTitle>} />
      <PanelBody>
        <ul className="space-y-5">
          {sitemapErrors ? (
            <Item icon={<TriangleAlert />} tone="danger" title={f.tr('todoSitemap', { count: f.num(sitemapErrors) })} text={f.tr('todoSitemapText')}>
              <Link href="/admin/sitemap/" className={adminButtonClass('secondary', 'sm')}>
                {f.tr('todoSitemapAction')}
              </Link>
            </Item>
          ) : null}
          {missing.length ? (
            <Item
              icon={<Send />}
              tone="warning"
              title={missing.length === 1 ? f.tr('todoIndexOne') : f.tr('todoIndex', { count: f.num(missing.length) })}
              text={f.tr('todoIndexText', { perDay: REQUESTS_PER_DAY })}
            >
              {property ? (
                <details className="w-full">
                  <summary className={adminButtonClass('secondary', 'sm', 'w-fit list-none [&::-webkit-details-marker]:hidden')}>{f.tr('todoIndexAction', { count: f.num(batch.length) })}</summary>
                  <ol className="mt-2 divide-y divide-line">
                    {batch.map((url) => (
                      <li key={url}>
                        <a
                          href={inspectUrl(property, url)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex min-h-11 items-center justify-between gap-3 py-1.5 text-[0.8125rem] leading-5 text-ink hover:text-accent sm:min-h-9"
                        >
                          <span className="min-w-0 [overflow-wrap:anywhere]">{f.path(url)}</span>
                          <ExternalLink className="size-3.5 shrink-0 text-ink-muted" aria-hidden />
                        </a>
                      </li>
                    ))}
                  </ol>
                  <Button size="sm" variant="ghost" onClick={copy} className="mt-2">
                    <ClipboardCopy aria-hidden />
                    {f.tr('todoIndexCopy')}
                  </Button>
                </details>
              ) : null}
            </Item>
          ) : null}
          {linksDue ? (
            <Item icon={<Link2 />} tone="accent" title={f.tr('todoLinks')} text={f.tr('todoLinksText')}>
              <a href={`#${LINKS_ID}`} className={adminButtonClass('secondary', 'sm')}>
                {f.tr('todoLinksAction')}
              </a>
            </Item>
          ) : null}
          {!sitemapErrors && !missing.length && !linksDue ? <Item icon={<CheckCircle2 />} tone="success" title={f.tr('todoNone')} text={f.tr('todoNoneText')} /> : null}
        </ul>
      </PanelBody>
    </Panel>
  )
}

function Item({ icon, tone, title, text, children }: { icon: ReactNode; tone: Tone; title: string; text: string; children?: ReactNode }) {
  return (
    <li className="flex gap-3">
      <IconTile tone={tone}>{icon}</IconTile>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-5 font-semibold text-ink">{title}</p>
        <p className="mt-1 text-[0.8125rem] leading-5 text-ink-muted">{text}</p>
        {children ? <div className="mt-3 flex flex-wrap items-start gap-2">{children}</div> : null}
      </div>
    </li>
  )
}
