'use client'

import { Calendar, CalendarDays, CreditCard, Eye, KeyRound, LayoutTemplate, Mail, MailCheck, Maximize2, Monitor, Moon, RefreshCw, Send, ServerCog, Smartphone, Sparkles, Sprout } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button, Field, Input, Segmented, Select, Switch, Textarea } from '../ui/controls'
import { PanelTitle } from '../site/blocks'
import { Badge, PageHeader, Panel, PanelBody, PanelHeader } from '../ui/server'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { sendTrialConversionTest } from './actions'
import { PreviewFrame, useEmailPreview } from './PreviewFrame'
import { PREVIEW_LANGUAGES, PREVIEW_TEMPLATES, PREVIEW_TEMPLATE_META, VIEWPORTS, type PreviewTemplate, type Viewport } from './previews'
import { DEFAULT_MONTHLY_SAMPLE, DEFAULT_WEEKLY_SAMPLE, MAJOR_ARCANA_NAMES, randomMonthlyCards } from './templates'

const ICONS: Record<PreviewTemplate, ReactNode> = {
  weekly: <Calendar aria-hidden />,
  monthly: <CalendarDays aria-hidden />,
  new_moon: <Moon aria-hidden />,
  annual_reading: <Sprout aria-hidden />,
  trial_conversion: <Sparkles aria-hidden />,
  payment_failed: <CreditCard aria-hidden />,
  password_reset: <KeyRound aria-hidden />,
  email_verification: <MailCheck aria-hidden />,
  contact_form: <Mail aria-hidden />,
  smtp_test: <ServerCog aria-hidden />,
}

/** v1 trial test default target (AdminEmailPreview). */
const DEFAULT_TRIAL_TARGET = '6951adfa-839e-4813-a273-d6bc5a669c0b'

/** Port of v1 AdminEmailPreview: template + language, sample data, viewport, trial test send. */
export function EmailPreviewManager() {
  const { t } = useI18n()
  const [locale, setLocale] = useState<Locale>('de')
  const [template, setTemplate] = useState<PreviewTemplate>('weekly')
  const [viewport, setViewport] = useState<Viewport>('desktop')

  const [weekly, setWeekly] = useState({ ...DEFAULT_WEEKLY_SAMPLE, displayName: DEFAULT_WEEKLY_SAMPLE.displayName ?? '' })
  const [monthly, setMonthly] = useState({ ...DEFAULT_MONTHLY_SAMPLE, displayName: DEFAULT_MONTHLY_SAMPLE.displayName ?? '' })
  const [singleName, setSingleName] = useState('Maria')
  const [target, setTarget] = useState(DEFAULT_TRIAL_TARGET)
  const [lastResult, setLastResult] = useState<string | null>(null)

  const meta = PREVIEW_TEMPLATE_META[template]
  const { preview, loading } = useEmailPreview({
    template,
    locale,
    displayName: singleName,
    weekly: template === 'weekly' ? weekly : undefined,
    monthly: template === 'monthly' ? monthly : undefined,
  })

  const trialTest = useAdminAction(sendTrialConversionTest, {
    refresh: false,
    onSuccess: (r) => {
      const status = t(`adminv2.email.smtp.result${r.status[0].toUpperCase()}${r.status.slice(1)}`)
      setLastResult(`${t('adminv2.email.preview.sendResult', { status })} · ${r.email} (${r.language})${r.error ? ` · ${r.error}` : ''}`)
      if (r.status === 'sent') toast.success(t('admin.emailPreview.testEmailSent'), `${t('admin.emailPreview.testEmailSentTo')} ${r.email} (${r.language})`)
      else if (r.status === 'skipped') toast.info(t('adminv2.email.smtp.resultSkipped'), t('adminv2.email.testSkipped'))
      else toast.error(t('admin.common.error'), r.error ?? t('admin.emailPreview.unknownError'))
    },
  })

  async function sendTrial() {
    if (!target.trim()) {
      toast.error(t('admin.common.error'), t('admin.emailPreview.enterUserId'))
      return
    }
    setLastResult(null)
    await trialTest.run({ target: target.trim() })
  }

  const cardOptions = Object.entries(MAJOR_ARCANA_NAMES[locale]).map(([id, name]) => ({ value: id, label: name }))

  const viewportSwitch = (
    <Segmented<Viewport>
      label={t('adminv2.email.preview.viewport')}
      value={viewport}
      onChange={setViewport}
      options={[
        { value: 'mobile', label: <ViewportLabel icon={<Smartphone aria-hidden />} text={t('admin.emailPreview.viewportMobile')} /> },
        { value: 'desktop', label: <ViewportLabel icon={<Monitor aria-hidden />} text={t('admin.emailPreview.viewportDesktop')} /> },
        { value: 'fullwidth', label: <ViewportLabel icon={<Maximize2 aria-hidden />} text={t('admin.emailPreview.viewportFullWidth')} /> },
      ]}
    />
  )

  return (
    <>
      <PageHeader title={t('admin.emailPreview.title')} description={t('admin.emailPreview.description')} actions={viewportSwitch} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-6">
          <Panel>
            <PanelHeader
              title={<PanelTitle icon={<LayoutTemplate />}>{t('admin.emailPreview.templateAndLanguage')}</PanelTitle>}
              description={t('admin.emailPreview.templateAndLanguageDescription')}
            />
            <PanelBody className="flex flex-col gap-5">
              <fieldset className="flex min-w-0 flex-col gap-1.5">
                <legend className="mb-1.5 text-[0.8125rem] font-semibold text-ink">{t('admin.emailPreview.template')}</legend>
                {PREVIEW_TEMPLATES.map((id) => {
                  const m = PREVIEW_TEMPLATE_META[id]
                  const active = id === template
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTemplate(id)}
                      className={cn(
                        'group flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl p-2 pr-3 text-left transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2',
                        active
                          ? 'bg-surface-raised shadow-[var(--shadow-card)] ring-2 ring-accent'
                          : 'ring-1 ring-transparent hover:bg-surface-sunken/70 hover:ring-line',
                      )}
                    >
                      <span
                        className={cn(
                          'grid size-9 shrink-0 place-items-center rounded-xl transition [&_svg]:size-4',
                          active ? 'bg-accent text-accent-ink' : 'bg-surface-sunken text-ink-muted ring-1 ring-line ring-inset group-hover:text-accent',
                        )}
                      >
                        {ICONS[id]}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink">{t(m.labelKey)}</span>
                        <span className="block truncate text-xs text-ink-muted">{t(m.descriptionKey)}</span>
                      </span>
                    </button>
                  )
                })}
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">{t('adminv2.email.preview.verificationMissing')}</p>
              </fieldset>

              <Field label={t('admin.common.language')} hint={meta.localized ? undefined : t('adminv2.email.preview.notLocalized')}>
                <Select value={locale} onChange={(e) => setLocale(e.target.value as Locale)} options={PREVIEW_LANGUAGES} disabled={!meta.localized} />
              </Field>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader title={t('admin.emailPreview.sampleData')} description={t('admin.emailPreview.sampleDataDescription')} />
            <PanelBody className="flex flex-col gap-4">
              {template === 'weekly' ? (
                <>
                  <Field label={t('admin.emailPreview.recipientName')}>
                    <Input value={weekly.displayName} onChange={(e) => setWeekly({ ...weekly, displayName: e.target.value })} placeholder={t('admin.common.name')} maxLength={100} />
                  </Field>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-end gap-2">
                      <Field label={t('admin.emailPreview.card')} className="min-w-0 flex-1">
                        <Select value={String(weekly.cardId)} onChange={(e) => setWeekly({ ...weekly, cardId: Number(e.target.value) })} options={cardOptions} />
                      </Field>
                      <Button
                        variant="ghost"
                        onClick={() => setWeekly({ ...weekly, cardId: Math.floor(Math.random() * 22), reversed: Math.random() < 0.3 })}
                      >
                        <RefreshCw aria-hidden /> {t('admin.emailPreview.random')}
                      </Button>
                    </div>
                    <Switch size="sm" checked={weekly.reversed} onCheckedChange={(v) => setWeekly({ ...weekly, reversed: v })} label={t('admin.emailPreview.reversed')} />
                  </div>
                  <Field label={t('admin.emailPreview.message')}>
                    <Textarea rows={3} value={weekly.message} onChange={(e) => setWeekly({ ...weekly, message: e.target.value })} maxLength={4000} />
                  </Field>
                  <Field label={t('admin.emailPreview.advice')}>
                    <Textarea rows={2} value={weekly.advice} onChange={(e) => setWeekly({ ...weekly, advice: e.target.value })} maxLength={4000} />
                  </Field>
                </>
              ) : template === 'monthly' ? (
                <>
                  <Field label={t('admin.emailPreview.recipientName')}>
                    <Input value={monthly.displayName} onChange={(e) => setMonthly({ ...monthly, displayName: e.target.value })} placeholder={t('admin.common.name')} maxLength={100} />
                  </Field>
                  <fieldset className="flex flex-col gap-2">
                    <legend className="flex w-full items-center justify-between gap-2 text-[0.8125rem] font-semibold text-ink">
                      {t('admin.emailPreview.cards')}
                      <Button variant="ghost" size="sm" onClick={() => setMonthly({ ...monthly, ...randomMonthlyCards() })}>
                        <RefreshCw aria-hidden /> {t('admin.emailPreview.random')}
                      </Button>
                    </legend>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-2">
                        <Field label={t('admin.emailPreview.focus')}>
                          <Select value={String(monthly.focusCardId)} onChange={(e) => setMonthly({ ...monthly, focusCardId: Number(e.target.value) })} options={cardOptions} />
                        </Field>
                        <Switch
                          size="sm"
                          checked={monthly.focusReversed}
                          onCheckedChange={(v) => setMonthly({ ...monthly, focusReversed: v })}
                          label={t('admin.emailPreview.reversed')}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Field label={t('admin.emailPreview.challenge')}>
                          <Select
                            value={String(monthly.challengeCardId)}
                            onChange={(e) => setMonthly({ ...monthly, challengeCardId: Number(e.target.value) })}
                            options={cardOptions}
                          />
                        </Field>
                        <Switch
                          size="sm"
                          checked={monthly.challengeReversed}
                          onCheckedChange={(v) => setMonthly({ ...monthly, challengeReversed: v })}
                          label={t('admin.emailPreview.reversed')}
                        />
                      </div>
                    </div>
                  </fieldset>
                  <Field label={t('admin.emailPreview.message')}>
                    <Textarea rows={2} value={monthly.message} onChange={(e) => setMonthly({ ...monthly, message: e.target.value })} maxLength={4000} />
                  </Field>
                  <Field label={t('admin.emailPreview.focusAdvice')}>
                    <Textarea rows={2} value={monthly.focusAdvice} onChange={(e) => setMonthly({ ...monthly, focusAdvice: e.target.value })} maxLength={4000} />
                  </Field>
                  <Field label={t('admin.emailPreview.challengeAdvice')}>
                    <Textarea rows={2} value={monthly.challengeAdvice} onChange={(e) => setMonthly({ ...monthly, challengeAdvice: e.target.value })} maxLength={4000} />
                  </Field>
                </>
              ) : template === 'trial_conversion' || template === 'payment_failed' || template === 'annual_reading' || template === 'contact_form' ? (
                <Field label={t('admin.emailPreview.namePreview')}>
                  <Input value={singleName} onChange={(e) => setSingleName(e.target.value)} placeholder={t('admin.emailPreview.namePlaceholder')} maxLength={100} />
                </Field>
              ) : (
                <p className="text-[0.8125rem] text-ink-muted">{t('adminv2.email.preview.noSampleData')}</p>
              )}

              {template === 'trial_conversion' ? (
                <div className="flex flex-col gap-3 rounded-2xl bg-accent-soft/50 p-4 ring-1 ring-accent/15 ring-inset">
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Sparkles className="size-4 text-accent" aria-hidden />
                    {t('admin.emailPreview.templateTrial')}
                  </p>
                  <Field label={t('admin.emailPreview.targetUserId')} hint={t('adminv2.email.preview.targetUserHint')} error={trialTest.fieldErrors?.target}>
                    <Input
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                      placeholder={t('admin.emailPreview.targetUserIdPlaceholder')}
                      className="font-mono text-xs"
                      maxLength={320}
                    />
                  </Field>
                  <Button variant="primary" onClick={sendTrial} loading={trialTest.pending} className="w-full">
                    {trialTest.pending ? null : <Send aria-hidden />}
                    {trialTest.pending ? t('admin.emailPreview.sending') : t('admin.emailPreview.sendTestEmail')}
                  </Button>
                  {lastResult ? (
                    <p role="status" className="text-xs break-words text-ink-muted">
                      {lastResult}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </PanelBody>
          </Panel>
        </div>

        <Panel className="min-w-0 overflow-hidden lg:sticky lg:top-24">
          <PanelHeader
            title={<PanelTitle icon={<Eye />}>{t('admin.common.preview')}</PanelTitle>}
            description={
              preview?.subject ? (
                <>
                  <span className="text-ink-muted">{t('adminv2.email.preview.subject')}: </span>
                  <span className="font-semibold text-ink">{preview.subject}</span>
                </>
              ) : undefined
            }
            actions={<Badge tone="accent" className="font-mono tabular-nums">{VIEWPORTS[viewport]}</Badge>}
          />
          <PanelBody className="bg-surface-sunken/40 px-3 py-5 sm:px-6 sm:py-8">
            <PreviewFrame
              html={preview?.html ?? ''}
              title={t('admin.emailPreview.title')}
              width={VIEWPORTS[viewport]}
              loading={loading}
              error={preview?.error}
            />
          </PanelBody>
        </Panel>
      </div>
    </>
  )
}

function ViewportLabel({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 [&_svg]:size-4" title={text}>
      {icon}
      <span className="sr-only md:not-sr-only">{text}</span>
    </span>
  )
}
