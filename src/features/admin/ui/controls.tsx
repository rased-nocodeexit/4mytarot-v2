'use client'

/**
 * Admin form controls. Every control works with a visible <label> (Field wires id,
 * aria-describedby and aria-invalid), has a visible focus ring and a ≥ 44 px hit area on
 * phones (36–40 px on desktop). Lumen form-field recipe (docs/DESIGN.md).
 */
import { Loader2, Search } from 'lucide-react'
import { createContext, useContext, useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/ui/cn'
import { adminButtonClass, type ButtonSize, type ButtonVariant } from './server'
import { TONE_TEXT } from './tones'

export function Button({
  variant,
  size,
  className,
  type = 'button',
  loading,
  children,
  disabled,
  ...props
}: ComponentProps<'button'> & { variant?: ButtonVariant; size?: ButtonSize; loading?: boolean }) {
  return (
    <button
      type={type}
      className={adminButtonClass(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : null}
      {children}
    </button>
  )
}

export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <span role="status" className={cn('inline-flex items-center gap-2 text-ink-muted', className)}>
      <Loader2 className="size-4 animate-spin" aria-hidden />
      {label ? <span className="text-[0.8125rem]">{label}</span> : <span className="sr-only">…</span>}
    </span>
  )
}

interface FieldCtx {
  id: string
  describedBy?: string
  invalid: boolean
}
const FieldContext = createContext<FieldCtx | null>(null)

/** Label + control + hint + error. Put exactly one control inside. */
export function Field({
  label,
  hint,
  error,
  required,
  className,
  children,
  labelHidden,
}: {
  label: ReactNode
  hint?: ReactNode
  error?: string | string[] | null
  required?: boolean
  className?: string
  children: ReactNode
  labelHidden?: boolean
}) {
  const id = useId()
  const errorText = Array.isArray(error) ? error[0] : error
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = errorText ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return (
    <FieldContext.Provider value={{ id, describedBy, invalid: Boolean(errorText) }}>
      <div className={cn('flex flex-col gap-1.5', className)}>
        <label htmlFor={id} className={cn('text-[0.8125rem] leading-5 font-medium text-ink', labelHidden && 'sr-only')}>
          {label}
          {required ? (
            <span className={cn('ml-0.5', TONE_TEXT.danger)} aria-hidden>
              *
            </span>
          ) : null}
        </label>
        {children}
        {hint ? (
          <p id={hintId} className="text-xs leading-5 text-ink-muted">
            {hint}
          </p>
        ) : null}
        {errorText ? (
          <p id={errorId} className={cn('text-xs leading-5 font-medium', TONE_TEXT.danger)}>
            {errorText}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  )
}

function useFieldProps(id?: string, required?: boolean) {
  const ctx = useContext(FieldContext)
  return {
    id: id ?? ctx?.id,
    'aria-describedby': ctx?.describedBy,
    'aria-invalid': ctx?.invalid || undefined,
    required,
  }
}

const CONTROL =
  'w-full rounded-lg bg-surface-raised px-3 text-[0.8125rem] text-ink shadow-[var(--sh-pop)] ring-1 ring-inset ring-[var(--line-strong)] ' +
  'placeholder:text-ink-muted/75 outline-none transition-shadow duration-150 hover:ring-ink/35 ' +
  'focus-visible:ring-2 focus-visible:ring-accent focus:ring-2 focus:ring-accent disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:opacity-60 ' +
  'aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-[hsl(4_75%_52%/0.7)] dark:aria-[invalid=true]:ring-[hsl(4_90%_68%/0.7)]'
const CONTROL_H = 'h-11 sm:h-9'

export function Input({ className, id, required, ...props }: ComponentProps<'input'>) {
  return <input className={cn(CONTROL, CONTROL_H, className)} {...useFieldProps(id, required)} {...props} />
}

export function Textarea({ className, id, required, rows = 4, ...props }: ComponentProps<'textarea'>) {
  return <textarea rows={rows} className={cn(CONTROL, 'py-2.5 leading-relaxed', className)} {...useFieldProps(id, required)} {...props} />
}

export function Select({
  className,
  id,
  required,
  options,
  children,
  ...props
}: ComponentProps<'select'> & { options?: { value: string; label: string }[] }) {
  return (
    <select className={cn(CONTROL, CONTROL_H, 'cursor-pointer pr-8', className)} {...useFieldProps(id, required)} {...props}>
      {options?.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
      {children}
    </select>
  )
}

/** Toggle switch (role="switch"). Use with a visible label via `label` or Field. */
export function Switch({
  checked,
  onCheckedChange,
  label,
  disabled,
  id,
  className,
  size = 'md',
}: {
  checked: boolean
  onCheckedChange: (value: boolean) => void
  label?: ReactNode
  disabled?: boolean
  id?: string
  className?: string
  size?: 'sm' | 'md'
}) {
  const field = useFieldProps(id)
  const ownId = useId()
  const switchId = field.id ?? ownId
  const button = (
    <button
      type="button"
      role="switch"
      id={switchId}
      aria-checked={checked}
      aria-describedby={field['aria-describedby']}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:outline-2 focus-visible:outline-offset-2',
        // Invisible hit-area extension: ≥ 44 px tall on touch without changing the layout.
        'before:absolute before:-inset-x-1 before:-inset-y-3 before:content-[""]',
        size === 'sm' ? 'h-5 w-9' : 'h-6 w-11',
        checked ? 'bg-accent shadow-[inset_0_0_0_1px_hsl(42_80%_30%/0.15)]' : 'bg-ink/20 ring-1 ring-inset ring-ink/10 hover:bg-ink/25 dark:bg-ink/25 dark:hover:bg-ink/30',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'inline-block rounded-full bg-white shadow-[0_1px_2px_hsl(40_30%_9%/0.35),0_0_0_0.5px_hsl(40_30%_9%/0.08)] transition-transform duration-200 ease-out',
          size === 'sm' ? 'size-4' : 'size-5',
          checked ? (size === 'sm' ? 'translate-x-[1.125rem]' : 'translate-x-[1.375rem]') : 'translate-x-0.5',
        )}
      />
    </button>
  )
  if (!label) return button
  return (
    <span className={cn('inline-flex min-h-8 items-center gap-2.5', className)}>
      {button}
      <label htmlFor={switchId} className="cursor-pointer text-[0.8125rem] font-medium text-ink">
        {label}
      </label>
    </span>
  )
}

export function Checkbox({
  label,
  className,
  id,
  ...props
}: Omit<ComponentProps<'input'>, 'type'> & { label?: ReactNode }) {
  const ownId = useId()
  const inputId = id ?? ownId
  return (
    <span className={cn('inline-flex min-h-8 items-center gap-2.5', className)}>
      <input
        type="checkbox"
        id={inputId}
        className="size-4 cursor-pointer rounded border-line accent-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2"
        {...props}
      />
      {label ? (
        <label htmlFor={inputId} className="cursor-pointer text-[0.8125rem] font-medium text-ink">
          {label}
        </label>
      ) : null}
    </span>
  )
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  label,
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  label: string
  className?: string
}) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className={cn(CONTROL, CONTROL_H, 'pl-9')}
      />
    </div>
  )
}

/** Segmented control (radio group) for small option sets like the content language. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T
  onChange: (value: T) => void
  options: { value: T; label: ReactNode }[]
  label: string
  className?: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex flex-wrap gap-0.5 rounded-[0.625rem] bg-surface-sunken p-0.5 ring-1 ring-inset ring-line', className)}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'h-11 cursor-pointer rounded-lg px-3 text-[0.8125rem] font-medium transition duration-150 focus-visible:outline-2 sm:h-8',
              active ? 'bg-surface-raised text-ink shadow-[var(--sh-pop)] ring-1 ring-line' : 'text-ink-muted hover:bg-ink/[0.04] hover:text-ink',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
