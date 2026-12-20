'use client'

/**
 * The site's one dialog surface (Noir & Or): a soft blurred backdrop, a 24 px panel with a
 * gold hairline and a warm glow, Instrument Serif title, Geist text. On phones it is a
 * bottom sheet with a grab bar; from `sm` a centred panel. Radix Dialog gives the focus
 * trap, Esc, aria-modal and focus return. Entrance motion is CSS (globals.css, `dlg-*`),
 * which the global reduced-motion rule turns into an instant change.
 *
 * Used by the queue host (DialogHost.client.tsx) and by dialogs with their own content
 * (account deletion with a password field, the gallery card detail).
 */
import * as RD from '@radix-ui/react-dialog'
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  DoorOpen,
  FileText,
  Link2,
  Link2Off,
  LogOut,
  Mail,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { ComponentProps, ReactNode, RefObject } from 'react'
import { cn } from '@/ui/cn'
import { TarotCardImage } from '@/ui/TarotCardImage'
import type { DialogIcon, DialogTone } from './store'

export const DIALOG_ICONS: Record<DialogIcon, LucideIcon> = {
  trash: Trash2,
  logout: LogOut,
  link: Link2,
  unlink: Link2Off,
  leave: DoorOpen,
  redraw: RotateCcw,
  check: CheckCircle2,
  journal: BookOpen,
  file: FileText,
  shield: ShieldCheck,
  mail: Mail,
  user: UserRound,
  sparkles: Sparkles,
  alert: AlertTriangle,
}

const ICON_TILE: Record<DialogTone, string> = {
  accent: 'bg-accent-soft text-accent ring-accent/25',
  danger: 'bg-[hsl(4_90%_95%)] text-[hsl(4_70%_40%)] ring-[hsl(4_70%_40%)]/15 dark:bg-rose-400/12 dark:text-rose-300 dark:ring-rose-300/20',
  success: 'bg-[hsl(152_60%_94%)] text-[hsl(152_60%_26%)] ring-[hsl(152_60%_26%)]/15 dark:bg-emerald-400/12 dark:text-emerald-300 dark:ring-emerald-300/20',
}

const GLOW: Record<DialogTone, string> = {
  accent: 'bg-[radial-gradient(closest-side,hsl(42_85%_60%/0.28),transparent)]',
  danger: 'bg-[radial-gradient(closest-side,hsl(4_80%_60%/0.2),transparent)]',
  success: 'bg-[radial-gradient(closest-side,hsl(42_85%_60%/0.32),transparent)]',
}

/** Button recipes inside dialogs: 48 px on phones (full width), 44 px from `sm`. */
const BTN = 'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-[0.95rem] font-semibold no-underline transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-45 sm:min-h-11 sm:w-auto'
export const dialogButton = {
  primary: cn(BTN, 'aura-btn'),
  danger: cn(
    BTN,
    'bg-[hsl(4_72%_48%)] text-white shadow-[0_12px_28px_-14px_hsl(4_72%_48%/0.8)] hover:-translate-y-px hover:bg-[hsl(4_72%_44%)] dark:bg-[hsl(4_80%_62%)] dark:text-ink-950 dark:hover:bg-[hsl(4_85%_68%)]',
  ),
  secondary: cn(BTN, 'bg-ink/[0.05] text-ink ring-1 ring-inset ring-line hover:bg-ink/[0.09] hover:ring-ink/25'),
  ghost: cn(BTN, 'font-medium text-ink-muted hover:bg-ink/[0.06] hover:text-ink'),
}

/** The button row (stacked on phones with the main action on top; a row from sm, main action right). */
export const dialogActions = 'mt-7 flex flex-col gap-2.5 sm:flex-row-reverse sm:justify-start sm:gap-3'

export function DialogShell({
  open,
  onOpenChange,
  role = 'dialog',
  tone = 'accent',
  icon,
  art,
  title,
  description,
  children,
  actions,
  size = 'sm',
  closeLabel,
  initialFocus,
  featured = false,
  className,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  role?: 'dialog' | 'alertdialog'
  tone?: DialogTone
  icon?: DialogIcon
  art?: { cardId: number; alt: string; reversed?: boolean }
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  /** The button row (stacked on phones, main action first; a row from `sm`, main action last). */
  actions?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  /** Shows the round close button (aria-label). */
  closeLabel?: string
  /** Element focused on open (else the first focusable one). */
  initialFocus?: RefObject<HTMLElement | null>
  /** A foil edge: the one featured moment (a saved reading, a ready file). */
  featured?: boolean
  className?: string
}) {
  const Icon = icon ? DIALOG_ICONS[icon] : null
  return (
    <RD.Root open={open} onOpenChange={onOpenChange}>
      <RD.Portal>
        <RD.Overlay
          data-dialog-overlay=""
          className="dlg-overlay fixed inset-0 z-[100] grid items-end overflow-y-auto bg-ink-950/55 backdrop-blur-md sm:place-items-center sm:p-6 dark:bg-black/65"
        >
          <RD.Content
            role={role}
            {...(description ? {} : { 'aria-describedby': undefined })}
            onOpenAutoFocus={(event) => {
              if (!initialFocus?.current) return
              event.preventDefault()
              initialFocus.current.focus()
            }}
            className={cn(
              'dlg-panel relative isolate w-full overflow-hidden bg-surface-raised text-ink shadow-[var(--shadow-float)] ring-1 ring-line outline-none',
              // Phone: bottom sheet (safe area below the buttons). From sm: a centred 24 px panel.
              'max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-4xl px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]',
              'sm:max-h-[min(88dvh,52rem)] sm:rounded-4xl sm:px-8 sm:pt-8 sm:pb-8',
              size === 'sm' && 'sm:max-w-[28rem]',
              size === 'md' && 'sm:max-w-xl',
              size === 'lg' && 'sm:max-w-4xl',
              featured && 'aura-ring',
              className,
            )}
          >
            <div aria-hidden className={cn('pointer-events-none absolute -top-28 left-1/2 -z-10 h-56 w-[28rem] -translate-x-1/2 rounded-full blur-2xl', GLOW[tone])} />
            {/* Grab bar of the sheet (decorative; Esc, the backdrop and the buttons close it). */}
            <div aria-hidden className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-ink/15 sm:hidden" />
            {closeLabel ? (
              <RD.Close
                aria-label={closeLabel}
                className="absolute top-3 right-3 grid size-11 place-items-center rounded-full text-ink-muted transition hover:bg-ink/[0.07] hover:text-ink sm:top-4 sm:right-4"
              >
                <X className="size-5" aria-hidden />
              </RD.Close>
            ) : null}

            <div className={cn('flex flex-col items-center text-center', size !== 'sm' && 'sm:items-start sm:text-left')}>
              {art ? (
                <div className="dlg-art relative mb-5 w-24 sm:w-28">
                  <div aria-hidden className="absolute -inset-6 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_85%_60%/0.45),transparent)] blur-xl" />
                  <TarotCardImage cardId={art.cardId} alt={art.alt} reversed={art.reversed} sizes="112px" />
                  {Icon ? (
                    <span aria-hidden className={cn('absolute -right-3 -bottom-3 grid size-10 place-items-center rounded-full ring-4 ring-surface-raised', ICON_TILE[tone])}>
                      <Icon className="size-5" />
                    </span>
                  ) : null}
                </div>
              ) : Icon ? (
                <span aria-hidden className={cn('dlg-icon mb-5 grid size-16 place-items-center rounded-[1.25rem] ring-1', ICON_TILE[tone])}>
                  <Icon className="size-7" strokeWidth={1.7} />
                </span>
              ) : null}
              <RD.Title className={cn('font-serif text-[1.85rem] leading-[1.1] text-balance text-ink sm:text-[2rem]', closeLabel && 'px-8 sm:px-0')}>{title}</RD.Title>
              {description ? (
                <RD.Description className="mt-3 max-w-[34ch] text-[0.95rem] leading-relaxed text-pretty text-ink-muted sm:max-w-none">{description}</RD.Description>
              ) : null}
            </div>
            {children ? <div className="mt-6">{children}</div> : null}
            {actions ? <div className={dialogActions}>{actions}</div> : null}
          </RD.Content>
        </RD.Overlay>
      </RD.Portal>
    </RD.Root>
  )
}

/** A dialog button that closes the dialog (Radix Close). */
export function DialogClose(props: ComponentProps<typeof RD.Close>) {
  return <RD.Close {...props} />
}
