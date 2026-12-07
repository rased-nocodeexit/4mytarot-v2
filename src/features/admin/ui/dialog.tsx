'use client'

/**
 * Modal dialogs on Radix Dialog (focus trap, Esc, aria-modal, focus return) and a
 * promise-based confirm():
 *
 *   const confirm = useConfirm()
 *   if (await confirm({ title, description, destructive: true })) …
 */
import * as RD from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Button } from './controls'

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = 'md',
  role,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  role?: 'dialog' | 'alertdialog'
}) {
  const { t } = useI18n()
  return (
    <RD.Root open={open} onOpenChange={onOpenChange}>
      <RD.Portal>
        <RD.Overlay className="fixed inset-0 z-50 bg-ink-950/45 backdrop-blur-[3px] data-[state=open]:animate-[admin-fade_150ms_ease-out] dark:bg-black/70" />
        <RD.Content
          role={role}
          {...(description ? {} : { 'aria-describedby': undefined })}
          className={cn(
            'fixed top-1/2 left-1/2 z-50 flex max-h-[min(90dvh,56rem)] w-[calc(100vw-1.5rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden',
            'rounded-4xl bg-surface-raised text-ink shadow-[var(--shadow-float)] ring-1 ring-line outline-none data-[state=open]:animate-[admin-pop_180ms_cubic-bezier(0.2,0.8,0.2,1)]',
            size === 'sm' && 'max-w-md',
            size === 'md' && 'max-w-xl',
            size === 'lg' && 'max-w-3xl',
            size === 'xl' && 'max-w-6xl',
          )}
        >
          <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 sm:px-6 sm:pt-5">
            <div className="min-w-0 pt-1">
              <RD.Title className="text-[1rem] leading-6 font-semibold tracking-[-0.012em] text-ink">{title}</RD.Title>
              {description ? <RD.Description className="mt-1 text-[0.8125rem] leading-5 text-ink-muted">{description}</RD.Description> : null}
            </div>
            <RD.Close asChild>
              <Button variant="ghost" size="icon" aria-label={t('admin.common.close')}>
                <X aria-hidden />
              </Button>
            </RD.Close>
          </div>
          {children ? <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-5 sm:px-6">{children}</div> : null}
          {footer ? (
            <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-surface-sunken/50 px-5 py-3 sm:px-6">{footer}</div>
          ) : null}
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  )
}

interface ConfirmOptions {
  title?: ReactNode
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>
const ConfirmContext = createContext<ConfirmFn | null>(null)

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [state, setState] = useState<(ConfirmOptions & { open: boolean }) | null>(null)
  const resolver = useRef<((value: boolean) => void) | null>(null)

  const confirm = useCallback<ConfirmFn>((options) => {
    resolver.current?.(false)
    setState({ ...options, open: true })
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve
    })
  }, [])

  const close = (value: boolean) => {
    resolver.current?.(value)
    resolver.current = null
    setState((s) => (s ? { ...s, open: false } : s))
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        role="alertdialog"
        size="sm"
        open={Boolean(state?.open)}
        onOpenChange={(open) => !open && close(false)}
        title={state?.title ?? t('adminv2.confirm.title')}
        description={state?.description}
        footer={
          <>
            <Button variant="secondary" onClick={() => close(false)}>
              {state?.cancelLabel ?? t('adminv2.confirm.cancel')}
            </Button>
            <Button variant={state?.destructive ? 'danger' : 'primary'} onClick={() => close(true)} autoFocus>
              {state?.confirmLabel ?? t('adminv2.confirm.ok')}
            </Button>
          </>
        }
      />
    </ConfirmContext.Provider>
  )
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext)
  if (!ctx) throw new Error('useConfirm must be used inside <ConfirmProvider>')
  return ctx
}
