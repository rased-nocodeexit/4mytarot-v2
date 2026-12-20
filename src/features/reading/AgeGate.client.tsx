'use client'

/**
 * Age gate in front of every reading (v1 components/AgeGate.tsx). Same storage key as
 * v1, so visitors who confirmed on the old site are not asked again. Signed-in users:
 * the account's flag counts too, and a confirmation is saved to the account
 * (accountApi.markAgeVerified). Native <dialog>: focus trap, Esc and backdrop for free.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, Check, Lock, Shield } from 'lucide-react'
import { accountApi, useAccount } from '@/features/session/client'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { useHydrated, useStoredValue, writeStorage } from './client-utils'

export const AGE_GATE_STORAGE_KEY = '4mytarot_age_verified'

interface AgeGateValue {
  /** null until the browser state is known. */
  verified: boolean | null
  /** Resolves true once confirmed (immediately when already verified), false on cancel. */
  request: () => Promise<boolean>
}

const AgeGateContext = createContext<AgeGateValue | null>(null)

export function useAgeGate(): AgeGateValue {
  const ctx = useContext(AgeGateContext)
  if (!ctx) throw new Error('useAgeGate must be used inside <AgeGateProvider>')
  return ctx
}

export function AgeGateProvider({ children, autoPrompt = false }: { children: ReactNode; autoPrompt?: boolean }) {
  const { t } = useI18n()
  const account = useAccount()
  const hydrated = useHydrated()
  const stored = useStoredValue(AGE_GATE_STORAGE_KEY) === 'true'
  const accountVerified = account.user?.ageVerified === true
  const verified = !hydrated ? null : stored || accountVerified

  const [requested, setRequested] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [checked, setChecked] = useState(false)
  const resolvers = useRef<((ok: boolean) => void)[]>([])
  const dialogRef = useRef<HTMLDialogElement>(null)

  const open = verified === false && account.status !== 'loading' && (requested || (autoPrompt && !dismissed))

  // Keep browser and account in step, as v1 did in both directions.
  useEffect(() => {
    if (account.status !== 'authenticated') return
    if (accountVerified && !stored) writeStorage(AGE_GATE_STORAGE_KEY, 'true')
    else if (stored && !accountVerified) accountApi.markAgeVerified().catch(() => {})
  }, [account.status, accountVerified, stored])

  // Verified elsewhere (e.g. the account loaded late): release whoever is waiting.
  useEffect(() => {
    if (!verified) return
    resolvers.current.splice(0).forEach((resolve) => resolve(true))
  }, [verified])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const request = useCallback(() => {
    if (verified) return Promise.resolve(true)
    return new Promise<boolean>((resolve) => {
      resolvers.current.push(resolve)
      setChecked(false)
      setRequested(true)
    })
  }, [verified])

  const confirm = () => {
    if (!checked) return
    writeStorage(AGE_GATE_STORAGE_KEY, 'true')
    if (account.status === 'authenticated') accountApi.markAgeVerified().catch(() => {})
    resolvers.current.splice(0).forEach((resolve) => resolve(true))
    setRequested(false)
  }

  const cancel = () => {
    resolvers.current.splice(0).forEach((resolve) => resolve(false))
    setRequested(false)
    setDismissed(true)
  }

  const value = useMemo(() => ({ verified, request }), [verified, request])

  return (
    <AgeGateContext.Provider value={value}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="age-gate-title"
        aria-describedby="age-gate-description"
        onCancel={(e) => {
          e.preventDefault()
          cancel()
        }}
        // The site's dialog surface (src/ui/dialog): a bottom sheet on phones, a 24 px panel from sm.
        className="dlg-native mx-0 mt-auto mb-0 max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-4xl bg-surface-raised p-0 text-ink shadow-[var(--shadow-float)] ring-1 ring-line backdrop:bg-ink-950/55 backdrop:backdrop-blur-md sm:m-auto sm:w-[calc(100%-3rem)] sm:max-w-md sm:rounded-4xl dark:backdrop:bg-black/65"
      >
        <div className="relative isolate px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-10 sm:pb-8">
          <div aria-hidden className="pointer-events-none absolute -top-28 left-1/2 -z-10 h-56 w-[28rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_85%_60%/0.28),transparent)] blur-2xl" />
          <div aria-hidden className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-ink/15 sm:hidden" />
          <div className="flex flex-col items-center text-center">
            <span className="grid size-16 place-items-center rounded-[1.25rem] bg-accent-soft text-accent ring-1 ring-accent/25">
              <Shield className="size-7" aria-hidden />
            </span>
            <h2 id="age-gate-title" className="mt-5 font-serif text-[1.85rem] leading-[1.1] text-balance text-ink sm:text-[2rem]">
              {t('ageGate.title')}
            </h2>
            <p id="age-gate-description" className="mt-3 leading-relaxed text-ink-muted">
              {t('ageGate.description')}
            </p>
          </div>
          <p className="mt-6 flex items-start gap-3 rounded-2xl bg-[hsl(40_100%_93%)] p-4 text-left text-sm leading-relaxed text-[hsl(30_80%_24%)] dark:bg-sun-500/12 dark:text-sun-200">
            <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />
            <span>{t('ageGate.text')}</span>
          </p>
          <label
            className={cn(
              'mt-3 flex min-h-14 cursor-pointer items-start gap-3 rounded-2xl p-4 text-left text-sm font-semibold ring-1 transition',
              checked ? 'bg-accent-soft text-ink ring-accent/50' : 'bg-surface-sunken ring-line hover:ring-accent/40',
            )}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 rounded accent-[var(--accent)]"
            />
            <span>{t('ageGate.confirm')}</span>
          </label>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={confirm} disabled={!checked} className={buttonClass('primary', 'lg', 'sm:order-2')}>
              <Check className="size-4" aria-hidden />
              {t('common.confirm')}
            </button>
            <button type="button" onClick={cancel} className={buttonClass('secondary', 'lg', 'sm:order-1')}>
              {t('common.cancel')}
            </button>
          </div>
        </div>
      </dialog>
    </AgeGateContext.Provider>
  )
}

/** Inline stand-in when the visitor closed the gate without confirming. */
export function AgeGateRequired({ className }: { className?: string }) {
  const { t } = useI18n()
  const { request } = useAgeGate()
  return (
    <div className={cn('mx-auto flex max-w-md flex-col items-center rounded-3xl border border-dashed border-line px-6 py-12 text-center', className)}>
      <span aria-hidden className="grid size-11 place-items-center rounded-2xl bg-accent-soft text-accent">
        <Lock className="size-5" />
      </span>
      <p className="mt-4 max-w-xs leading-relaxed text-ink-muted">{t('ageGate.required')}</p>
      <button type="button" onClick={() => void request()} className={buttonClass('primary', 'md', 'mt-6')}>
        <Shield className="size-4" aria-hidden />
        {t('ageGate.title')}
      </button>
    </div>
  )
}
