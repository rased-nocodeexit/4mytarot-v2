'use client'

import { Globe, Info } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { LOCALE_NAMES, type Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Switch } from '../ui/controls'
import { Badge, Panel, PanelBody, PanelHeader, PageHeader, formatDateTime } from '../ui/server'
import { InfoCallout } from './blocks'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { setLanguageEnabled } from './actions'

export interface LanguageRow {
  locale: Locale
  isEnabled: boolean
  updatedAt: Date
}

/** Port of v1 AdminLanguages: per-language on/off with the v1 safety rules. */
export function LanguagesManager({ languages }: { languages: LanguageRow[] }) {
  const { t, locale: current } = useI18n()
  const [rows, setRows] = useState(languages)
  const [updating, setUpdating] = useState<Locale | null>(null)
  const action = useAdminAction(setLanguageEnabled, {
    success: (d) => (d.isEnabled ? t('admin.languages.enabled') : t('admin.languages.disabled')),
  })
  const enabledCount = rows.filter((l) => l.isEnabled).length

  async function toggle(lang: Locale, value: boolean) {
    if (lang === current && !value) return toast.error(t('admin.error'), t('admin.languages.cannotDisableCurrent'))
    if (!value && enabledCount <= 1) return toast.error(t('admin.error'), t('admin.languages.atLeastOne'))
    setUpdating(lang)
    const r = await action.run({ locale: lang, isEnabled: value })
    setUpdating(null)
    if (r.ok) setRows((prev) => prev.map((l) => (l.locale === lang ? { ...l, isEnabled: value, updatedAt: new Date() } : l)))
  }

  return (
    <>
      <PageHeader title={t('admin.languages.title')} description={t('admin.languages.description')} />
      <div className="flex flex-col gap-6">
        <Panel>
          <PanelHeader
            title={t('admin.languages.available')}
            description={t('admin.languages.availableDescription')}
            actions={
              <Badge dot tone="success" className="tabular-nums">
                {enabledCount} / {rows.length} {t('admin.common.active')}
              </Badge>
            }
          />
          <PanelBody>
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {rows.map((lang) => {
                const info = LOCALE_NAMES[lang.locale]
                return (
                  <li
                    key={lang.locale}
                    className={cn(
                      'relative flex flex-col overflow-hidden rounded-2xl p-4 transition duration-200',
                      lang.isEnabled ? 'bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line hover:ring-accent/35' : 'border border-dashed border-line bg-surface-sunken/50',
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'grid size-11 shrink-0 place-items-center rounded-2xl font-serif text-lg',
                          lang.isEnabled ? 'bg-accent-soft text-accent' : 'bg-surface-sunken text-ink-muted ring-1 ring-line',
                        )}
                        aria-hidden
                      >
                        <Globe className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="flex flex-wrap items-center gap-2 font-serif text-[1.15rem] leading-tight text-ink">
                          <span lang={lang.locale}>{info.native}</span>
                          <Badge className="tracking-wider uppercase">{lang.locale}</Badge>
                          {lang.locale === current ? <Badge tone="accent">{t('admin.languages.current')}</Badge> : null}
                        </h3>
                        <p className="mt-0.5 text-xs text-ink-muted">{info.english}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3.5">
                      <Switch
                        checked={lang.isEnabled}
                        disabled={updating === lang.locale}
                        onCheckedChange={(v) => toggle(lang.locale, v)}
                        label={lang.isEnabled ? t('admin.languages.enabled') : t('admin.languages.disabled')}
                      />
                    </div>
                    <p className="mt-1.5 text-[0.6875rem] text-ink-muted tabular-nums">
                      {t('admin.languages.lastUpdated')}: {formatDateTime(lang.updatedAt, current)}
                    </p>
                  </li>
                )
              })}
            </ul>
          </PanelBody>
        </Panel>
        <InfoCallout icon={<Info />}>
          <h2 className="font-sans text-[0.9rem] font-bold text-ink">{t('admin.languages.noteTitle')}</h2>
          <p className="mt-1 text-ink-muted">{t('admin.languages.noteDescription')}</p>
        </InfoCallout>
      </div>
    </>
  )
}
