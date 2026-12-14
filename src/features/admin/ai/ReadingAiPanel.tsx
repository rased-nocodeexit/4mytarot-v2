'use client'

import { Save, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { ReadingAiLimits, ReadingAiSettings } from '@/features/reading/interpretationRules'
import { useI18n } from '@/i18n/client'
import { LOCALES } from '@/routes/locales'
import { PanelTitle } from '../site/blocks'
import { Button, Checkbox, Field, Input, Switch } from '../ui/controls'
import { Alert, Badge, Panel, PanelBody, PanelHeader, formatDateTime } from '../ui/server'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { saveReadingAiSettings } from './actions'
import type { ReadingAiState } from './server'

const LIMIT_KEYS: (keyof ReadingAiLimits)[] = ['freeDaily', 'premiumDaily', 'globalDaily']

/**
 * Personal interpretations of tarot readings (AI): on/off, per language, and the daily
 * limits that cap the cost. Without saved settings the feature is on exactly when an AI
 * provider is configured.
 */
export function ReadingAiPanel({ state }: { state: ReadingAiState }) {
  const { t, locale } = useI18n()
  const [settings, setSettings] = useState<ReadingAiSettings>(state.settings)
  const save = useAdminAction(saveReadingAiSettings, {
    onSuccess: () => toast.success(t('adminv2.ai.savedTitle'), t('adminv2.ai.reading.saved')),
  })
  const dirty = !state.stored || JSON.stringify(settings) !== JSON.stringify(state.settings)
  const active = settings.enabled && state.configured

  return (
    <Panel className="mt-6 max-w-4xl">
      <PanelHeader
        title={<PanelTitle icon={<Sparkles />}>{t('adminv2.ai.reading.title')}</PanelTitle>}
        description={t('adminv2.ai.reading.description')}
        actions={
          <Badge dot tone={active ? 'success' : 'neutral'}>
            {active ? t('adminv2.ai.reading.badgeOn') : t('adminv2.ai.reading.badgeOff')}
          </Badge>
        }
      />
      <PanelBody className="flex flex-col gap-5">
        {!state.configured ? <Alert tone="warning">{t('adminv2.ai.reading.notConfigured')}</Alert> : null}
        <Switch
          checked={settings.enabled}
          onCheckedChange={(enabled) => setSettings((s) => ({ ...s, enabled }))}
          label={t('adminv2.ai.reading.enabled')}
        />
        <fieldset className="flex flex-col gap-2" disabled={!settings.enabled}>
          <legend className="mb-1 text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">{t('adminv2.ai.reading.languages')}</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {LOCALES.map((l) => (
              <Checkbox
                key={l}
                checked={settings.locales[l]}
                onChange={(e) => setSettings((s) => ({ ...s, locales: { ...s.locales, [l]: e.target.checked } }))}
                label={<span className="uppercase">{l}</span>}
              />
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-3">
          {LIMIT_KEYS.map((k) => (
            <Field key={k} label={t(`adminv2.ai.reading.limit.${k}`)} hint={t(`adminv2.ai.reading.limit.${k}Hint`)}>
              <Input
                type="number"
                inputMode="numeric"
                min={0}
                max={100000}
                step={1}
                value={settings.limits[k]}
                onChange={(e) => {
                  const n = Math.max(0, Math.min(100_000, Math.floor(Number(e.target.value) || 0)))
                  setSettings((s) => ({ ...s, limits: { ...s.limits, [k]: n } }))
                }}
              />
            </Field>
          ))}
        </div>
        <p className="text-[0.8125rem] leading-relaxed text-ink-muted">{t('adminv2.ai.reading.help')}</p>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <p className="text-xs text-ink-muted tabular-nums">
            {t('adminv2.ai.reading.today', { count: state.today })}
            {state.updatedAt ? ` · ${t('adminv2.email.smtp.updatedAt', { date: formatDateTime(state.updatedAt, locale) })}` : null}
          </p>
          <Button onClick={() => void save.run(settings)} loading={save.pending} disabled={!dirty}>
            {save.pending ? null : <Save aria-hidden />}
            {t('admin.common.save')}
          </Button>
        </div>
      </PanelBody>
    </Panel>
  )
}
