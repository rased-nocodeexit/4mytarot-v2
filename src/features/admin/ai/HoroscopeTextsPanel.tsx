'use client'

import { CalendarClock, Save } from 'lucide-react'
import { useState } from 'react'
import { FRESH_KINDS, type FreshKind, type FreshSwitches } from '@/features/astro/fresh/settings'
import { useI18n } from '@/i18n/client'
import { LOCALES } from '@/routes/locales'
import { PanelTitle } from '../site/blocks'
import { Button, Checkbox } from '../ui/controls'
import { Panel, PanelBody, PanelHeader, formatDateTime } from '../ui/server'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { saveHoroscopeTextSettings } from './actions'
import type { HoroscopeTextsState } from './server'

/**
 * Switches for the generated public horoscopes (src/features/astro/fresh): per language,
 * daily texts, weekly texts and the tomorrow pages, so languages can go live one by one.
 * Shows how many of the 12 texts exist for today, tomorrow and this week.
 */
export function HoroscopeTextsPanel({ state }: { state: HoroscopeTextsState }) {
  const { t, locale } = useI18n()
  const [switches, setSwitches] = useState<FreshSwitches>(state.switches)
  const save = useAdminAction(saveHoroscopeTextSettings, {
    onSuccess: () => toast.success(t('adminv2.ai.savedTitle'), t('adminv2.ai.horoscopes.saved')),
  })
  const dirty = JSON.stringify(switches) !== JSON.stringify(state.switches)
  const toggle = (l: (typeof LOCALES)[number], k: FreshKind, on: boolean) => setSwitches((s) => ({ ...s, [l]: { ...s[l], [k]: on } }))

  return (
    <Panel className="mt-6 max-w-4xl">
      <PanelHeader title={<PanelTitle icon={<CalendarClock />}>{t('adminv2.ai.horoscopes.title')}</PanelTitle>} description={t('adminv2.ai.horoscopes.description')} />
      <PanelBody className="flex flex-col gap-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-[0.875rem]">
            <thead>
              <tr className="text-left text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">
                <th scope="col" className="py-2 pr-4">{t('adminv2.ai.horoscopes.language')}</th>
                {FRESH_KINDS.map((k) => (
                  <th key={k} scope="col" className="py-2 pr-4">
                    {t(`adminv2.ai.horoscopes.kind.${k}`)}
                  </th>
                ))}
                <th scope="col" className="py-2">{t('adminv2.ai.horoscopes.stored')}</th>
              </tr>
            </thead>
            <tbody>
              {LOCALES.map((l) => {
                const c = state.counts[l] ?? { today: 0, tomorrow: 0, week: 0, failed: 0 }
                return (
                  <tr key={l} className="border-t border-line">
                    <th scope="row" className="py-2.5 pr-4 text-left font-semibold text-ink uppercase">
                      {l}
                    </th>
                    {FRESH_KINDS.map((k) => (
                      <td key={k} className="py-2.5 pr-4">
                        <Checkbox
                          checked={switches[l][k]}
                          onChange={(e) => toggle(l, k, e.target.checked)}
                          label={<span className="sr-only">{`${l} – ${t(`adminv2.ai.horoscopes.kind.${k}`)}`}</span>}
                        />
                      </td>
                    ))}
                    <td className="py-2.5 text-ink-muted tabular-nums">
                      {t('adminv2.ai.horoscopes.counts', { today: c.today, tomorrow: c.tomorrow, week: c.week, failed: c.failed })}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="text-[0.8125rem] leading-relaxed text-ink-muted">{t('adminv2.ai.horoscopes.help')}</p>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <p className="text-xs text-ink-muted">{state.updatedAt ? t('adminv2.email.smtp.updatedAt', { date: formatDateTime(state.updatedAt, locale) }) : null}</p>
          <Button onClick={() => void save.run({ enabled: switches })} loading={save.pending} disabled={!dirty}>
            {save.pending ? null : <Save aria-hidden />}
            {t('admin.common.save')}
          </Button>
        </div>
      </PanelBody>
    </Panel>
  )
}
