'use client'

import { Check, Copy, Link as LinkIcon, Tag } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    return false // clipboard blocked — the value stays selectable
  }
}

function CopyButton({ value, copyLabel, copiedLabel }: { value: string; copyLabel: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(value)) {
          setCopied(true)
          window.setTimeout(() => setCopied(false), 2000)
        }
      }}
      className={cn(buttonClass(copied ? 'secondary' : 'ink', 'sm'), 'h-11 shrink-0')}
    >
      {copied ? <Check className="size-4 text-[hsl(152_60%_32%)] dark:text-emerald-300" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      <span aria-live="polite">{copied ? copiedLabel : copyLabel}</span>
    </button>
  )
}

/** Label + value + copy button: the discount code and every tracking link (v1 CopyField). */
export function CopyField({
  label,
  value,
  icon,
  hint,
  emphasis,
  copyLabel,
  copiedLabel,
  className,
}: {
  label: string
  value: string
  icon: 'tag' | 'link'
  hint?: string
  emphasis?: boolean
  copyLabel: string
  copiedLabel: string
  className?: string
}) {
  const Icon = icon === 'tag' ? Tag : LinkIcon
  return (
    <div
      className={cn(
        'relative isolate overflow-hidden rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6',
        emphasis && 'bg-[linear-gradient(160deg,var(--accent-soft),var(--surface-raised)_60%)]',
        className,
      )}
    >
      {emphasis ? <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-16 -top-16 -z-10 h-40 w-64 opacity-60 blur-2xl" /> : null}
      <p className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-muted">
        <Icon className="size-3.5 shrink-0 text-accent" aria-hidden />
        <span className="truncate">{label}</span>
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span
          className={cn(
            'min-w-0 select-all truncate',
            emphasis ? 'font-serif text-3xl tracking-[0.12em] text-ink' : 'rounded-xl bg-surface-sunken px-3 py-2 font-mono text-sm text-ink ring-1 ring-line',
          )}
          title={value}
        >
          {value}
        </span>
        <CopyButton value={value} copyLabel={copyLabel} copiedLabel={copiedLabel} />
      </div>
      {hint ? <p className="mt-2 text-xs text-ink-muted">{hint}</p> : null}
    </div>
  )
}

/**
 * A copyable block — an HTML embed or a ready-to-post caption (v1 CopySnippet). The live
 * preview only ever renders markup built by shareKit.ts (escaped, no scripts).
 */
export function CopySnippet({
  title,
  description,
  value,
  previewHtml,
  previewLabel,
  copyLabel,
  copiedLabel,
}: {
  title: string
  description?: string
  value: string
  previewHtml?: string
  previewLabel: string
  copyLabel: string
  copiedLabel: string
}) {
  return (
    <div className="rounded-3xl bg-surface-sunken p-4 ring-1 ring-line sm:p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-sans text-base font-bold tracking-normal text-ink">{title}</h3>
          {description ? <p className="mt-0.5 text-xs text-ink-muted">{description}</p> : null}
        </div>
        <CopyButton value={value} copyLabel={copyLabel} copiedLabel={copiedLabel} />
      </div>
      {previewHtml ? (
        <div className="mb-3 space-y-1.5">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-ink-muted">{previewLabel}</p>
          <div className="relative overflow-x-auto rounded-2xl bg-surface-raised p-4 ring-1 ring-line" dangerouslySetInnerHTML={{ __html: previewHtml }} />
        </div>
      ) : null}
      <pre className="max-h-56 overflow-auto rounded-2xl bg-ink-950 p-4 text-xs leading-relaxed text-ink-100">
        <code className="whitespace-pre-wrap break-words font-mono">{value}</code>
      </pre>
    </div>
  )
}
