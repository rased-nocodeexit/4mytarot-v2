'use client'

import { Activity, Eye, EyeOff, ListChecks, Megaphone, PlugZap, Save, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { PanelTitle } from '../site/blocks'
import { Button, Checkbox, Field, Input, Switch } from '../ui/controls'
import { Alert, Badge, PageHeader, Panel, PanelBody, PanelHeader, formatDateTime } from '../ui/server'
import { toast } from '../ui/toast'
import { TONE_TEXT } from '../ui/tones'
import { useAdminAction } from '../ui/useAdminAction'
import { saveAdsSettings, sendAdsTestEvent, type AdsTestResult } from './actions'
import type { AdsState } from './server'

/**
 * ChatGPT Ads (OpenAI Measurement Pixel + Conversions API): everything the owner needs to
 * enter or check lives here — on/off, pixel id, API key (write-only), test mode, renewals,
 * a test event and the last send result. The key never reaches the browser.
 */
export function AdsSettingsManager({ state }: { state: AdsState }) {
  const { t, locale } = useI18n()
  const { settings, envFallback, encryptionKey, status } = state
  const [form, setForm] = useState({
    enabled: settings.enabled,
    pixelId: settings.pixelId,
    testMode: settings.testMode,
    trackRenewals: settings.trackRenewals,
  })
  const [apiKey, setApiKey] = useState('')
  const [clearApiKey, setClearApiKey] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [result, setResult] = useState<AdsTestResult | null>(null)

  const save = useAdminAction(saveAdsSettings, {
    onSuccess: () => {
      toast.success(t('adminv2.ads.savedTitle'), t('adminv2.ads.savedText'))
      setApiKey('')
      setClearApiKey(false)
      setResult(null)
    },
  })
  const test = useAdminAction(sendAdsTestEvent, {
    onSuccess: (r) => {
      setResult(r)
      if (!r.configured) toast.error(t('admin.common.error'), t('adminv2.ads.testNoKey'))
      else if (r.ok) toast.success(t('adminv2.ads.testOkTitle'), t('adminv2.ads.testOkText'))
      else toast.error(t('admin.common.error'), t('adminv2.ads.testFailed'))
    },
  })

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }))
  const keyActive = settings.apiKeySet || envFallback
  const dirty =
    apiKey !== '' ||
    clearApiKey ||
    form.enabled !== settings.enabled ||
    form.pixelId !== settings.pixelId ||
    form.testMode !== settings.testMode ||
    form.trackRenewals !== settings.trackRenewals

  const overall = !settings.enabled ? 'off' : !keyActive ? 'pixelOnly' : settings.testMode ? 'test' : 'live'
  const overallTone = overall === 'live' ? 'success' : overall === 'off' ? 'neutral' : 'warning'

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    await save.run({ ...form, pixelId: form.pixelId.trim(), apiKey, clearApiKey })
  }

  return (
    <>
      <PageHeader title={t('adminv2.ads.pageTitle')} description={t('adminv2.ads.pageDescription')} />
      <div className="flex max-w-4xl flex-col gap-6">
        <Panel>
          <PanelHeader
            title={<PanelTitle icon={<Megaphone />}>{t('adminv2.ads.settingsTitle')}</PanelTitle>}
            description={t('adminv2.ads.settingsDescription')}
            actions={
              <Badge dot tone={overallTone}>
                {overall === 'live' ? <ShieldCheck aria-hidden /> : <ShieldAlert aria-hidden />}
                {t(`adminv2.ads.state.${overall}`)}
              </Badge>
            }
          />
          <PanelBody className="flex flex-col gap-6">
            {envFallback ? <Alert tone="info">{t('adminv2.ads.envFallback')}</Alert> : null}
            {settings.enabled && !keyActive ? <Alert tone="warning">{t('adminv2.ads.noKeyWarning')}</Alert> : null}
            {!encryptionKey ? <Alert tone="warning">{t('adminv2.ads.encryptionMissing')}</Alert> : null}

            <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
              <div className="flex flex-col gap-1.5 rounded-2xl p-4 ring-1 ring-line ring-inset">
                <Switch checked={form.enabled} onCheckedChange={(v) => set('enabled', v)} label={t('adminv2.ads.enabled')} />
                <p className="pl-[3.375rem] text-[0.8125rem] text-ink-muted">{t('adminv2.ads.enabledHint')}</p>
              </div>

              <Field
                label={t('adminv2.ads.pixelId')}
                hint={t('adminv2.ads.pixelIdHint')}
                required
                error={save.fieldErrors?.pixelId ? t('adminv2.ads.pixelIdInvalid') : undefined}
              >
                <Input value={form.pixelId} onChange={(e) => set('pixelId', e.target.value)} autoComplete="off" spellCheck={false} maxLength={64} className="font-mono" />
              </Field>

              <div className="flex flex-col gap-2">
                <Field
                  label={
                    <span className="inline-flex items-center gap-2">
                      {t('adminv2.ads.apiKey')}
                      <Badge tone={settings.apiKeySet ? 'success' : 'neutral'}>
                        {settings.apiKeySet ? t('adminv2.email.smtp.passwordSet') : t('adminv2.email.smtp.passwordNotSet')}
                      </Badge>
                    </span>
                  }
                  hint={settings.apiKeySet ? t('adminv2.ads.apiKeyKeepHint') : t('adminv2.ads.apiKeyHint')}
                  error={save.fieldErrors?.apiKey ? t('adminv2.ads.apiKeyInvalid') : undefined}
                >
                  <Input
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    disabled={clearApiKey}
                    placeholder={settings.apiKeySet ? '••••••••••••••••' : ''}
                    autoComplete="new-password"
                    spellCheck={false}
                    maxLength={500}
                    className="font-mono"
                  />
                </Field>
                <div className="flex items-center justify-between gap-2">
                  {settings.apiKeySet ? (
                    <Checkbox checked={clearApiKey} onChange={(e) => setClearApiKey(e.target.checked)} label={t('adminv2.ads.clearApiKey')} />
                  ) : (
                    <span />
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowKey((s) => !s)}
                    aria-pressed={showKey}
                    aria-label={showKey ? t('adminv2.ai.hideKey') : t('adminv2.ai.showKey')}
                  >
                    {showKey ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 border-t border-line pt-5 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Switch checked={form.testMode} onCheckedChange={(v) => set('testMode', v)} label={t('adminv2.ads.testMode')} />
                  <p className="text-[0.8125rem] text-ink-muted">{t('adminv2.ads.testModeHint')}</p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Switch checked={form.trackRenewals} onCheckedChange={(v) => set('trackRenewals', v)} label={t('adminv2.ads.trackRenewals')} />
                  <p className="text-[0.8125rem] text-ink-muted">{t('adminv2.ads.trackRenewalsHint')}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                <p className="text-xs text-ink-muted">
                  {settings.updatedAt ? t('adminv2.email.smtp.updatedAt', { date: formatDateTime(settings.updatedAt, locale) }) : t('adminv2.ads.neverSaved')}
                </p>
                <Button type="submit" variant="primary" loading={save.pending}>
                  {save.pending ? null : <Save aria-hidden />}
                  {t('admin.common.save')}
                </Button>
              </div>
            </form>
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title={<PanelTitle icon={<PlugZap />}>{t('adminv2.ads.testTitle')}</PanelTitle>} description={t('adminv2.ads.testDescription')} />
          <PanelBody className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={() => void test.run({})} loading={test.pending} disabled={dirty}>
                {test.pending ? null : <PlugZap aria-hidden />}
                {t('adminv2.ads.testButton')}
              </Button>
              {dirty ? <p className="text-[0.8125rem] text-ink-muted">{t('adminv2.ai.testSaveFirst')}</p> : null}
            </div>
            {result?.configured ? (
              <div role="status" className="flex flex-col gap-1 rounded-xl p-3 ring-1 ring-line ring-inset">
                <div className="flex flex-wrap items-center gap-2 text-[0.875rem]">
                  <Badge dot tone={result.ok ? 'success' : 'danger'}>
                    {result.ok ? t('adminv2.ads.resultOk') : t('adminv2.ads.resultFailed')}
                  </Badge>
                  <span className="text-ink-muted">
                    {result.status ? `HTTP ${result.status}` : t('adminv2.ads.noResponse')} · {result.eventId}
                  </span>
                </div>
                {result.detail ? <p className={cn('text-[0.8125rem] break-words', result.ok ? 'text-ink-muted' : TONE_TEXT.danger)}>{result.detail}</p> : null}
              </div>
            ) : null}
            {result && !result.configured ? <Alert tone="warning">{t('adminv2.ads.testNoKey')}</Alert> : null}
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title={<PanelTitle icon={<Activity />}>{t('adminv2.ads.statusTitle')}</PanelTitle>} description={t('adminv2.ads.statusDescription')} />
          <PanelBody>
            <dl className="grid gap-4 text-[0.875rem] md:grid-cols-3">
              <div>
                <dt className="text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">{t('adminv2.ads.lastSuccess')}</dt>
                <dd className="mt-1 text-ink">
                  {status?.lastSuccessAt ? (
                    <>
                      {formatDateTime(status.lastSuccessAt, locale)}
                      <span className="block text-[0.8125rem] text-ink-muted">
                        {status.lastSuccessEvent}
                        {status.lastSuccessTest ? ` · ${t('adminv2.ads.testLabel')}` : ''}
                      </span>
                    </>
                  ) : (
                    '–'
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">{t('adminv2.ads.sentCount')}</dt>
                <dd className="mt-1 text-ink">{status?.sentCount ?? 0}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">{t('adminv2.ads.lastError')}</dt>
                <dd className="mt-1 text-ink">
                  {status?.lastErrorAt ? (
                    <>
                      {formatDateTime(status.lastErrorAt, locale)}
                      <span className={cn('block text-[0.8125rem] break-words', TONE_TEXT.danger)}>{status.lastError}</span>
                    </>
                  ) : (
                    '–'
                  )}
                </dd>
              </div>
            </dl>
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title={<PanelTitle icon={<ListChecks />}>{t('adminv2.ads.guideTitle')}</PanelTitle>} description={t('adminv2.ads.guideDescription')} />
          <PanelBody className="flex flex-col gap-6 text-[0.875rem] leading-relaxed text-ink">
            <ol className="flex list-decimal flex-col gap-2 pl-5 marker:text-ink-muted">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <li key={n}>{t(`adminv2.ads.step${n}`)}</li>
              ))}
            </ol>
            <div>
              <h3 className="mb-2 text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">{t('adminv2.ads.eventsTitle')}</h3>
              <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-ink-muted">
                <li>{t('adminv2.ads.eventCreated')}</li>
                <li>{t('adminv2.ads.eventRenewed')}</li>
                <li>{t('adminv2.ads.eventConsent')}</li>
                <li>{t('adminv2.ads.eventPrivacy')}</li>
              </ul>
            </div>
          </PanelBody>
        </Panel>
      </div>
    </>
  )
}
