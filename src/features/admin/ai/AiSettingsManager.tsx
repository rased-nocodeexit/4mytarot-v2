'use client'

import { Bot, Eye, EyeOff, PlugZap, Save, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { PanelTitle } from '../site/blocks'
import { Button, Checkbox, Field, Input, Select } from '../ui/controls'
import { Alert, Badge, PageHeader, Panel, PanelBody, PanelHeader, formatDateTime } from '../ui/server'
import { toast } from '../ui/toast'
import { TONE_TEXT } from '../ui/tones'
import { useAdminAction } from '../ui/useAdminAction'
import { saveAiSettings, testAiSettings, type AiTestResult } from './actions'
import type { AiState } from './server'
import { AI_PROVIDERS, AI_PROVIDER_IDS, type AiProviderId } from './settings'

/**
 * AI provider, key and models for everything the site generates (personal horoscopes,
 * impulses, annual reading, lexicon and article generators). The key never reaches the
 * browser; an empty key field keeps the stored one.
 */
export function AiSettingsManager({ state }: { state: AiState }) {
  const { t, locale } = useI18n()
  const { settings, envFallback, encryptionKey } = state
  const [form, setForm] = useState({
    provider: settings.provider,
    baseUrl: settings.baseUrl,
    model: settings.model,
    qualityModel: settings.qualityModel,
  })
  const [apiKey, setApiKey] = useState('')
  const [clearApiKey, setClearApiKey] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [result, setResult] = useState<AiTestResult | null>(null)

  const save = useAdminAction(saveAiSettings, {
    onSuccess: () => {
      toast.success(t('adminv2.ai.savedTitle'), t('adminv2.ai.savedText'))
      setApiKey('')
      setClearApiKey(false)
      setResult(null)
    },
  })
  const test = useAdminAction(testAiSettings, {
    refresh: false,
    onSuccess: (r) => {
      setResult(r)
      if (!r.configured) toast.error(t('admin.common.error'), t('adminv2.ai.testNotConfigured'))
      else if (r.results.every((x) => x.ok)) toast.success(t('adminv2.ai.testOkTitle'), r.results.map((x) => x.model).join(', '))
      else toast.error(t('admin.common.error'), t('adminv2.ai.testFailed'))
    },
  })

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }))

  /** Choosing a provider fills in its endpoint and model names; all three stay editable. */
  function chooseProvider(provider: AiProviderId) {
    const preset = AI_PROVIDERS[provider]
    setForm((f) => (provider === 'custom' ? { ...f, provider } : { provider, baseUrl: preset.baseUrl, model: preset.model, qualityModel: preset.qualityModel }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    await save.run({ ...form, apiKey, clearApiKey })
  }

  const active = settings.apiKeySet || envFallback
  const dirty =
    apiKey !== '' ||
    clearApiKey ||
    form.provider !== settings.provider ||
    form.baseUrl !== settings.baseUrl ||
    form.model !== settings.model ||
    form.qualityModel !== settings.qualityModel

  return (
    <>
      <PageHeader title={t('adminv2.ai.pageTitle')} description={t('adminv2.ai.pageDescription')} />
      <div className="flex max-w-4xl flex-col gap-6">
        <Panel>
          <PanelHeader
            title={<PanelTitle icon={<Bot />}>{t('adminv2.ai.providerTitle')}</PanelTitle>}
            description={t('adminv2.ai.providerDescription')}
            actions={
              <Badge dot tone={active ? 'success' : 'warning'}>
                {active ? <ShieldCheck aria-hidden /> : <ShieldAlert aria-hidden />}
                {settings.apiKeySet ? t('adminv2.ai.badgeConfigured') : envFallback ? t('adminv2.ai.badgeEnvironment') : t('adminv2.ai.badgeMissing')}
              </Badge>
            }
          />
          <PanelBody className="flex flex-col gap-6">
            {envFallback ? <Alert tone="info">{t('adminv2.ai.envFallback')}</Alert> : null}
            {!active ? <Alert tone="warning">{t('adminv2.ai.notConfigured')}</Alert> : null}
            {!encryptionKey ? <Alert tone="warning">{t('adminv2.email.smtp.keyMissing')}</Alert> : null}

            <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label={t('adminv2.ai.provider')} error={save.fieldErrors?.provider}>
                  <Select value={form.provider} onChange={(e) => chooseProvider(e.target.value as AiProviderId)}>
                    {AI_PROVIDER_IDS.map((id) => (
                      <option key={id} value={id}>
                        {id === 'custom' ? t('adminv2.ai.providerCustom') : AI_PROVIDERS[id].label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={t('adminv2.ai.endpoint')} hint={t('adminv2.ai.endpointHint')} required error={save.fieldErrors?.baseUrl ? t('adminv2.ai.endpointInvalid') : undefined}>
                  <Input
                    value={form.baseUrl}
                    onChange={(e) => set('baseUrl', e.target.value)}
                    placeholder="https://api.example.com/v1/chat/completions"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={500}
                  />
                </Field>
                <Field label={t('adminv2.ai.model')} hint={t('adminv2.ai.modelHint')} required error={save.fieldErrors?.model}>
                  <Input value={form.model} onChange={(e) => set('model', e.target.value)} autoComplete="off" spellCheck={false} maxLength={120} />
                </Field>
                <Field label={t('adminv2.ai.qualityModel')} hint={t('adminv2.ai.qualityModelHint')} error={save.fieldErrors?.qualityModel}>
                  <Input value={form.qualityModel} onChange={(e) => set('qualityModel', e.target.value)} autoComplete="off" spellCheck={false} maxLength={120} />
                </Field>
              </div>

              <div className="flex flex-col gap-2 border-t border-line pt-5">
                <Field
                  label={
                    <span className="inline-flex items-center gap-2">
                      {t('adminv2.ai.apiKey')}
                      <Badge tone={settings.apiKeySet ? 'success' : 'neutral'}>
                        {settings.apiKeySet ? t('adminv2.email.smtp.passwordSet') : t('adminv2.email.smtp.passwordNotSet')}
                      </Badge>
                    </span>
                  }
                  hint={settings.apiKeySet ? t('adminv2.ai.apiKeyKeepHint') : t('adminv2.ai.apiKeyHint')}
                  error={save.fieldErrors?.apiKey}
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
                  />
                </Field>
                <div className="flex items-center justify-between gap-2">
                  {settings.apiKeySet ? (
                    <Checkbox checked={clearApiKey} onChange={(e) => setClearApiKey(e.target.checked)} label={t('adminv2.ai.clearApiKey')} />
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

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                <p className="text-xs text-ink-muted">
                  {settings.updatedAt ? t('adminv2.email.smtp.updatedAt', { date: formatDateTime(settings.updatedAt, locale) }) : null}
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
          <PanelHeader title={<PanelTitle icon={<PlugZap />}>{t('adminv2.ai.testTitle')}</PanelTitle>} description={t('adminv2.ai.testDescription')} />
          <PanelBody className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={() => void test.run({})} loading={test.pending} disabled={dirty}>
                {test.pending ? null : <PlugZap aria-hidden />}
                {t('adminv2.ai.testButton')}
              </Button>
              {dirty ? <p className="text-[0.8125rem] text-ink-muted">{t('adminv2.ai.testSaveFirst')}</p> : null}
            </div>
            {result?.configured ? (
              <div role="status" className="flex flex-col gap-3">
                <p className="text-[0.8125rem] break-all text-ink-muted">
                  {result.source === 'settings' ? t('adminv2.ai.sourceSettings') : t('adminv2.ai.sourceEnvironment')} · {result.endpoint}
                </p>
                <ul className="flex flex-col gap-2">
                  {result.results.map((r) => (
                    <li key={r.kind} className="flex flex-col gap-1 rounded-xl p-3 ring-1 ring-line ring-inset">
                      <div className="flex flex-wrap items-center gap-2 text-[0.875rem]">
                        <Badge dot tone={r.ok ? 'success' : 'danger'}>
                          {r.ok ? t('adminv2.ai.resultOk') : t('adminv2.ai.resultFailed')}
                        </Badge>
                        <span className="font-medium text-ink">{r.model}</span>
                        <span className="text-ink-muted">
                          {r.kind === 'standard' ? t('adminv2.ai.model') : t('adminv2.ai.qualityModel')} · {r.ms} ms{r.status ? ` · HTTP ${r.status}` : ''}
                        </span>
                      </div>
                      {r.detail ? <p className={cn('text-[0.8125rem] break-words', r.ok ? 'text-ink-muted' : TONE_TEXT.danger)}>{r.detail}</p> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {result && !result.configured ? <Alert tone="warning">{t('adminv2.ai.testNotConfigured')}</Alert> : null}
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title={t('adminv2.ai.usageTitle')} description={t('adminv2.ai.usageDescription')} />
          <PanelBody>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <h3 className="mb-2 text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">{t('adminv2.ai.model')}</h3>
                <p className="text-[0.875rem] leading-relaxed text-ink">{t('adminv2.ai.usageStandard')}</p>
              </div>
              <div>
                <h3 className="mb-2 text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">{t('adminv2.ai.qualityModel')}</h3>
                <p className="text-[0.875rem] leading-relaxed text-ink">{t('adminv2.ai.usageQuality')}</p>
              </div>
            </div>
          </PanelBody>
        </Panel>
      </div>
    </>
  )
}
