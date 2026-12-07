'use client'

/** Form pieces shared by the lexicon and card-article editors. */
import { ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Field, Input, Textarea } from '../ui/controls'
import { Badge, type Tone } from '../ui/server'
import { TONE_TEXT } from '../ui/tones'
import { slugError } from './slug'
import { META_MAX, META_RECOMMENDED } from './text'
import type { RowIssue } from './types'

/** Translated field error (zod/AdminError codes → adminv2.seo.fieldError.<code>). */
export function useFieldError() {
  const { t } = useI18n()
  return (codes: string[] | string | null | undefined) => {
    const code = Array.isArray(codes) ? codes[0] : codes
    if (!code) return undefined
    const key = `adminv2.seo.fieldError.${code}`
    const text = t(key)
    return text === key ? code : text
  }
}

export function MetaDescriptionField({
  value,
  onChange,
  error,
}: {
  value: string
  onChange: (value: string) => void
  error?: string
}) {
  const { t } = useI18n()
  const length = value.trim().length
  const tone = length > META_MAX ? cn('font-semibold', TONE_TEXT.danger) : length > META_RECOMMENDED ? cn('font-semibold', TONE_TEXT.warning) : ''
  return (
    <Field
      label={t('adminv2.seo.field.metaDescription')}
      error={error}
      hint={
        <span className={cn('tabular-nums', tone)}>
          {t('adminv2.seo.field.metaCounter', { count: length, max: META_MAX, recommended: META_RECOMMENDED })}
        </span>
      }
    >
      <Textarea rows={3} maxLength={META_MAX + 30} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  )
}

export function SlugField({
  value,
  original,
  onChange,
  urlPattern,
  error,
}: {
  value: string
  original: string
  onChange: (value: string) => void
  urlPattern: string
  error?: string
}) {
  const { t } = useI18n()
  const fieldError = useFieldError()
  const local = slugError(value.trim())
  const changed = value.trim() !== original
  const url = urlPattern.replace('{slug}', value.trim() || '…')
  return (
    <Field
      label={t('adminv2.seo.field.slug')}
      required
      error={error ?? (local ? fieldError(local) : undefined)}
      hint={
        <>
          <span className="break-all">{t('adminv2.seo.field.slugHint', { url })}</span>
          {changed && !local ? (
            <span className={cn('mt-1 block font-semibold', TONE_TEXT.warning)}>
              {t('adminv2.seo.field.slugChangeWarning', { from: urlPattern.replace('{slug}', original) })}
            </span>
          ) : null}
        </>
      }
    >
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value.toLowerCase())}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        className="font-mono text-[0.8125rem]"
      />
    </Field>
  )
}

/** Textarea editing a string list, one item per line. */
export function LinesField({
  label,
  value,
  onChange,
  error,
  rows = 4,
}: {
  label: ReactNode
  value: string
  onChange: (value: string) => void
  error?: string
  rows?: number
}) {
  const { t } = useI18n()
  const count = value.split(/\r?\n/).filter((l) => l.trim()).length
  return (
    <Field label={label} error={error} hint={t('adminv2.seo.field.linesHint', { count })}>
      <Textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  )
}

const ISSUE_TONE: Record<RowIssue, Tone> = {
  meta_missing: 'warning',
  meta_long: 'warning',
  german: 'danger',
  modules: 'warning',
  broken: 'danger',
  short: 'warning',
}

export function IssueBadges({ issues }: { issues: RowIssue[] }) {
  const { t } = useI18n()
  if (issues.length === 0) return null
  return (
    <span className="inline-flex flex-wrap gap-1">
      {issues.map((i) => (
        <Badge key={i} tone={ISSUE_TONE[i]}>
          {t(`adminv2.seo.issue.${i}`)}
        </Badge>
      ))}
    </span>
  )
}

/** Icon link to the public page (new tab). */
export function PublicLink({ url, label, className }: { url: string; label: string; className?: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={cn(
        'inline-grid size-11 place-items-center rounded-md text-ink-muted transition hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 sm:size-8 [&_svg]:size-4',
        className,
      )}
    >
      <ExternalLink aria-hidden />
    </a>
  )
}

/** Thin progress bar with an accessible value. */
export function ProgressBar({ value, label, className }: { value: number; label: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line ring-inset', className)}
    >
      <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-uv-600))] transition-[width] duration-300 motion-reduce:transition-none dark:bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-uv-300))]" style={{ width: `${pct}%` }} />
    </div>
  )
}
