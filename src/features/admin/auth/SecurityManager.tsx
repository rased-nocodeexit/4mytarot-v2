'use client'

import { Copy, KeyRound, Network, ShieldCheck, ShieldOff } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { confirmMfaEnrollment, disableMfaAction, regenerateMfaRecovery, startMfaEnrollment } from '../actions/mfa'
import { Button, Field, Input } from '../ui/controls'
import { Modal } from '../ui/dialog'
import { Alert, Badge, PageHeader, Panel, PanelBody, formatDateTime } from '../ui/server'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'

function RecoveryCodes({ codes }: { codes: string[] }) {
  const { t } = useI18n()
  return (
    <div className="flex flex-col gap-3">
      <Alert tone="warning" title={t('adminv2.security.recoveryTitle')}>
        {t('adminv2.security.recoveryText')}
      </Alert>
      <ul
        className="grid grid-cols-2 gap-2 rounded-2xl bg-surface-sunken/60 p-3 font-mono text-sm ring-1 ring-line sm:grid-cols-3"
        aria-label={t('adminv2.security.recoveryTitle')}
      >
        {codes.map((c) => (
          <li key={c} className="rounded-xl bg-surface-raised px-3 py-2 text-center font-semibold tracking-wider text-ink shadow-[0_1px_2px_hsl(42_80%_9%/0.05)] ring-1 ring-line">
            {c}
          </li>
        ))}
      </ul>
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={() => navigator.clipboard.writeText(codes.join('\n')).then(() => toast.success(t('admin.common.copied')))}
      >
        <Copy aria-hidden />
        {t('admin.common.copy')}
      </Button>
    </div>
  )
}

const otpInputProps = {
  inputMode: 'numeric' as const,
  autoComplete: 'one-time-code',
  maxLength: 7,
  className: 'w-44 text-center font-mono text-base tracking-[0.3em]',
}

/**
 * v2: TOTP enrollment (QR + key + confirmation), recovery codes, disable. `required`: 2FA is
 * mandatory on this deployment (the rest of the admin stays closed until it is set up).
 * `clientIp`: the address the server sees for this request, to check the reverse proxy.
 */
export function SecurityManager({
  enrolled,
  enabledAt,
  recoveryRemaining,
  required = false,
  clientIp = null,
}: {
  enrolled: boolean
  enabledAt: Date | null
  recoveryRemaining: number
  required?: boolean
  clientIp?: string | null
}) {
  const { t, locale } = useI18n()
  const [setup, setSetup] = useState<{ secret: string; uri: string; qrSvg: string } | null>(null)
  const [otp, setOtp] = useState('')
  const [codes, setCodes] = useState<string[] | null>(null)
  const [dialog, setDialog] = useState<'disable' | 'regenerate' | null>(null)
  const [dialogOtp, setDialogOtp] = useState('')

  const start = useAdminAction(startMfaEnrollment, { refresh: false, onSuccess: (d) => setSetup(d) })
  const confirm = useAdminAction(confirmMfaEnrollment, {
    success: t('adminv2.security.enabled'),
    onSuccess: (d) => {
      setCodes(d.recoveryCodes)
      setSetup(null)
      setOtp('')
    },
  })
  const disable = useAdminAction(disableMfaAction, { success: t('adminv2.security.disabled'), onSuccess: () => setDialog(null) })
  const regenerate = useAdminAction(regenerateMfaRecovery, {
    onSuccess: (d) => {
      setCodes(d.recoveryCodes)
      setDialog(null)
    },
  })

  return (
    <>
      <PageHeader title={t('adminv2.security.title')} description={t('adminv2.security.description')} />
      <div className="flex max-w-3xl flex-col gap-6">
        <Panel className="overflow-hidden">
          <div className="relative isolate flex items-center gap-4 border-b border-line px-4 py-5 sm:px-6">
            <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-0 -z-10 opacity-35 blur-2xl" />
            <span
              aria-hidden
              className={
                enrolled
                  ? 'grid size-12 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--color-uv-400),var(--color-uv-700))] text-white shadow-[var(--shadow-glow)]'
                  : 'grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-raised text-ink-muted ring-1 ring-line'
              }
            >
              {enrolled ? <ShieldCheck className="size-6" /> : <ShieldOff className="size-6" />}
            </span>
            <div className="min-w-0">
              <h2 className="text-xl leading-tight font-[450] tracking-[-0.015em] text-ink">{t('adminv2.nav.security')}</h2>
              {enrolled ? (
                <Badge dot tone="success" className="mt-1.5">
                  {t('adminv2.security.statusOn')}
                </Badge>
              ) : (
                <Badge dot tone="warning" className="mt-1.5">
                  {t('adminv2.security.statusOff')}
                </Badge>
              )}
            </div>
          </div>
          <PanelBody className="flex flex-col gap-5 sm:px-6">
            {codes ? <RecoveryCodes codes={codes} /> : null}
            {required && !enrolled && !codes ? (
              <Alert tone="warning" title={t('adminv2.security.requiredTitle')}>
                {t('adminv2.security.requiredText')}
              </Alert>
            ) : null}

            {enrolled ? (
              <>
                <p className="text-[0.8125rem] text-ink-muted">
                  {enabledAt ? `${formatDateTime(enabledAt, locale)} · ` : ''}
                  {t('adminv2.security.remaining', { count: recoveryRemaining })}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => (setDialogOtp(''), setDialog('regenerate'))}>
                    <KeyRound aria-hidden />
                    {t('adminv2.security.regenerate')}
                  </Button>
                  <Button variant="danger" onClick={() => (setDialogOtp(''), setDialog('disable'))}>
                    <ShieldOff aria-hidden />
                    {t('adminv2.security.disable')}
                  </Button>
                </div>
              </>
            ) : setup ? (
              <div className="flex flex-col gap-4">
                <p className="text-[0.8125rem] text-ink-muted">{t('adminv2.security.scan')}</p>
                <div className="flex flex-wrap items-start gap-6 rounded-2xl bg-surface-sunken/50 p-4 ring-1 ring-line sm:p-5">
                  <div
                    role="img"
                    aria-label="QR-Code (otpauth)"
                    className="size-48 shrink-0 rounded-2xl bg-white p-3 shadow-[var(--shadow-card)] ring-1 ring-line [&_svg]:size-full"
                    dangerouslySetInnerHTML={{ __html: setup.qrSvg }}
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-3">
                    <div>
                      <p className="text-[0.8125rem] font-semibold">{t('adminv2.security.secret')}</p>
                      <code className="mt-1.5 block rounded-xl bg-surface-raised px-3 py-2.5 font-mono text-xs font-semibold tracking-wider break-all text-accent ring-1 ring-line">
                        {setup.secret.replace(/(.{4})/g, '$1 ').trim()}
                      </code>
                    </div>
                    <form
                      className="flex flex-wrap items-end gap-2"
                      onSubmit={(e) => {
                        e.preventDefault()
                        confirm.run({ otp: otp.replace(/\s/g, '') })
                      }}
                    >
                      <Field label={t('adminv2.security.confirmCode')}>
                        <Input value={otp} onChange={(e) => setOtp(e.target.value)} {...otpInputProps} required />
                      </Field>
                      <Button type="submit" variant="primary" loading={confirm.pending}>
                        {t('adminv2.security.enable')}
                      </Button>
                    </form>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <p className="text-[0.8125rem] text-ink-muted">{t('adminv2.security.recommend')}</p>
                <Button variant="primary" className="self-start" loading={start.pending} onClick={() => start.run({})}>
                  <ShieldCheck aria-hidden />
                  {t('adminv2.security.start')}
                </Button>
              </>
            )}
          </PanelBody>
        </Panel>

        <Panel>
          <PanelBody className="flex items-start gap-4 sm:px-6">
            <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-sunken text-ink-muted ring-1 ring-line">
              <Network className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-[0.95rem] font-semibold text-ink">{t('adminv2.security.ipTitle')}</h2>
              <p className="mt-1 text-[0.8125rem] text-ink-muted">
                {t('adminv2.security.ipSeen')}{' '}
                <code data-testid="client-ip" className="rounded-md bg-surface-sunken px-1.5 py-0.5 font-mono text-xs font-semibold text-ink ring-1 ring-line">
                  {clientIp ?? '—'}
                </code>
              </p>
              <p className="mt-1.5 text-[0.8125rem] text-ink-muted">{t('adminv2.security.ipHint')}</p>
            </div>
          </PanelBody>
        </Panel>
      </div>

      <Modal
        open={dialog !== null}
        onOpenChange={(o) => !o && setDialog(null)}
        size="sm"
        title={dialog === 'disable' ? t('adminv2.security.disable') : t('adminv2.security.regenerate')}
        description={dialog === 'disable' ? t('adminv2.security.disableConfirm') : t('adminv2.mfa.subtitle')}
      >
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const input = { otp: dialogOtp.replace(/\s/g, '') }
            if (dialog === 'disable') disable.run(input)
            else regenerate.run(input)
          }}
        >
          <Field label={t('adminv2.mfa.code')}>
            <Input value={dialogOtp} onChange={(e) => setDialogOtp(e.target.value)} {...otpInputProps} autoFocus required />
          </Field>
          <Button type="submit" variant={dialog === 'disable' ? 'danger' : 'primary'} loading={disable.pending || regenerate.pending}>
            {t('admin.confirm')}
          </Button>
        </form>
      </Modal>
    </>
  )
}
