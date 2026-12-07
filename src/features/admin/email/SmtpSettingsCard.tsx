'use client'

import { Eye, EyeOff, Save, Send, ServerCog, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { Button, Checkbox, Field, Input, Select } from '../ui/controls'
import { cn } from '@/ui/cn'
import { PanelTitle } from '../site/blocks'
import { Alert, Badge, Panel, PanelBody, PanelHeader, formatDateTime } from '../ui/server'
import { TONE_TEXT } from '../ui/tones'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { saveSmtpSettings, sendSmtpTest } from './actions'
import { SIMPLE_EMAIL_RE, isSmtpConfigured, type SmtpPublic, type TlsMode } from './smtp'

/** Port of v1 SmtpSettingsCard (manage-smtp-settings + test-smtp). The password never reaches the browser. */
export function SmtpSettingsCard({
  settings,
  envOverride,
  encryptionKey,
}: {
  settings: SmtpPublic
  envOverride: boolean
  encryptionKey: boolean
}) {
  const { t, locale } = useI18n()
  const [form, setForm] = useState({
    host: settings.host,
    port: settings.port,
    username: settings.username,
    fromAddress: settings.fromAddress,
    tlsMode: settings.tlsMode,
  })
  const [password, setPassword] = useState('')
  const [clearPassword, setClearPassword] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [testEmail, setTestEmail] = useState('')
  const [testResult, setTestResult] = useState<{ status: string; error: string | null; to: string } | null>(null)

  const save = useAdminAction(saveSmtpSettings, {
    onSuccess: () => {
      toast.success(t('admin.smtp.savedTitle'), t('admin.smtp.savedDescription'))
      setPassword('')
      setClearPassword(false)
    },
  })
  const test = useAdminAction(sendSmtpTest, {
    refresh: false,
    onSuccess: (r) => {
      setTestResult({ ...r, to: testEmail })
      if (r.status === 'sent') toast.success(t('admin.smtp.testSentTitle'), `${t('admin.smtp.testSentDescription')}: ${testEmail}`)
      else if (r.status === 'skipped') toast.info(t('adminv2.email.smtp.resultSkipped'), t('adminv2.email.testSkipped'))
      else toast.error(t('admin.common.error'), `${t('admin.smtp.testFailed')}: ${r.error ?? t('admin.smtp.unknownError')}`)
    },
  })

  const configured = isSmtpConfigured(form)
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }))

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    await save.run({ ...form, password, clearPassword })
  }

  async function runTest() {
    if (!testEmail || !SIMPLE_EMAIL_RE.test(testEmail)) {
      toast.error(t('admin.common.error'), t('admin.smtp.invalidEmail'))
      return
    }
    setTestResult(null)
    await test.run({ to: testEmail })
  }

  const resultLabel = (status: string) =>
    status === 'sent' ? t('adminv2.email.smtp.resultSent') : status === 'skipped' ? t('adminv2.email.smtp.resultSkipped') : t('adminv2.email.smtp.resultFailed')

  return (
    <Panel>
      <PanelHeader
        title={<PanelTitle icon={<ServerCog />}>{t('admin.smtp.title')}</PanelTitle>}
        description={t('admin.smtp.description')}
        actions={
          <Badge dot tone={configured ? 'success' : 'warning'}>
            {configured ? <ShieldCheck aria-hidden /> : <ShieldAlert aria-hidden />}
            {configured ? t('admin.smtp.badgeConfigured') : t('admin.smtp.badgeIncomplete')}
          </Badge>
        }
      />
      <PanelBody className="flex flex-col gap-6">
        {envOverride ? <Alert tone="info">{t('adminv2.email.smtp.envOverride')}</Alert> : null}
        {!encryptionKey ? <Alert tone="warning">{t('adminv2.email.smtp.keyMissing')}</Alert> : null}

        <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">{t('admin.smtp.sectionConnection')}</legend>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={t('admin.smtp.hostLabel')} required error={save.fieldErrors?.host}>
                <Input value={form.host} onChange={(e) => set('host', e.target.value)} placeholder="smtp.example.com" autoComplete="off" maxLength={255} />
              </Field>
              <Field label={t('admin.smtp.portLabel')} required error={save.fieldErrors?.port}>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={65535}
                  value={form.port}
                  onChange={(e) => set('port', Number.parseInt(e.target.value, 10) || 465)}
                  className="tabular-nums"
                />
              </Field>
              <Field label={t('admin.smtp.encryptionLabel')} error={save.fieldErrors?.tlsMode}>
                <Select value={form.tlsMode} onChange={(e) => set('tlsMode', e.target.value as TlsMode)}>
                  <option value="tls">SSL/TLS (Port 465)</option>
                  <option value="starttls">STARTTLS (Port 587)</option>
                  <option value="none">{t('adminv2.email.smtp.none')}</option>
                </Select>
              </Field>
              <Field label={t('admin.smtp.senderLabel')} required error={save.fieldErrors?.fromAddress}>
                <Input value={form.fromAddress} onChange={(e) => set('fromAddress', e.target.value)} placeholder="App Name <noreply@example.com>" maxLength={320} />
              </Field>
            </div>
          </fieldset>

          <div className="border-t border-line pt-5"><fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">{t('admin.smtp.sectionCredentials')}</legend>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={t('admin.smtp.usernameLabel')} error={save.fieldErrors?.username}>
                <Input value={form.username} onChange={(e) => set('username', e.target.value)} placeholder="user@example.com" autoComplete="off" maxLength={255} />
              </Field>
              <div className="flex flex-col gap-2">
                <Field
                  label={
                    <span className="inline-flex items-center gap-2">
                      {t('admin.smtp.passwordLabel')}
                      <Badge tone={settings.passwordSet ? 'success' : 'neutral'}>
                        {settings.passwordSet ? t('adminv2.email.smtp.passwordSet') : t('adminv2.email.smtp.passwordNotSet')}
                      </Badge>
                    </span>
                  }
                  hint={settings.passwordSet ? t('adminv2.email.smtp.passwordKeepHint') : undefined}
                  error={save.fieldErrors?.password}
                >
                  <PasswordInput
                    value={password}
                    onChange={setPassword}
                    show={showPassword}
                    disabled={clearPassword}
                    placeholder={settings.passwordSet ? '••••••••' : ''}
                  />
                </Field>
                <div className="flex items-center justify-between gap-2">
                  {settings.passwordSet ? (
                    <Checkbox
                      checked={clearPassword}
                      onChange={(e) => setClearPassword(e.target.checked)}
                      label={t('adminv2.email.smtp.clearPassword')}
                    />
                  ) : (
                    <span />
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? t('adminv2.email.smtp.hidePassword') : t('adminv2.email.smtp.showPassword')}
                  >
                    {showPassword ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                  </Button>
                </div>
              </div>
            </div>
          </fieldset></div>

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

        <div className="flex flex-col gap-3 rounded-2xl bg-accent-soft/50 p-4 ring-1 ring-accent/15 ring-inset sm:p-5">
          <Field label={t('admin.smtp.testSectionLabel')} hint={t('admin.smtp.testHint')} error={test.fieldErrors?.to}>
            <Input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void runTest()
                }
              }}
              placeholder="test@example.com"
              autoComplete="email"
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={runTest} loading={test.pending} disabled={!testEmail}>
              {test.pending ? null : <Send aria-hidden />}
              {t('admin.smtp.testButton')}
            </Button>
            {testResult ? (
              <p role="status" className="flex min-w-0 flex-wrap items-center gap-2 text-[0.8125rem] text-ink-muted">
                <Badge dot tone={testResult.status === 'sent' ? 'success' : testResult.status === 'skipped' ? 'warning' : 'danger'}>
                  {resultLabel(testResult.status)}
                </Badge>
                <span className="break-all">{testResult.to}</span>
                {testResult.error ? <span className={cn('break-words', TONE_TEXT.danger)}>{testResult.error}</span> : null}
              </p>
            ) : null}
          </div>
        </div>
      </PanelBody>
    </Panel>
  )
}

function PasswordInput({
  value,
  onChange,
  show,
  disabled,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  show: boolean
  disabled?: boolean
  placeholder?: string
}) {
  return (
    <Input
      type={show ? 'text' : 'password'}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder={placeholder}
      autoComplete="new-password"
      maxLength={1000}
    />
  )
}
