'use client'

/**
 * Journal of one saved reading ("My readings"): a disclosure with the private note and the
 * later reflection ("how did it turn out?"). Explicit save (button or Ctrl/⌘ + Enter) with a
 * live status message; the text is only ever rendered as text, never as HTML.
 */
import { ChevronRight, Loader2, NotebookPen, Save } from 'lucide-react'
import { useEffect, useId, useState, type KeyboardEvent } from 'react'
import { api, ApiError } from '@/features/member/client'
import { errorText, formatDateTime, inputClass, labelClass, successText } from '@/features/member/ui'
import type { Locale } from '@/routes/locales'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { confirmDialog, toast } from '@/ui/dialog'
import { Button } from '@/ui/primitives'
import { JOURNAL_COPY } from './copy'
import type { ReadingNoteDto } from './types'

const MAX = 2000
const normalise = (v: string) => v.replace(/\r\n?/g, '\n').trim()

export function ReadingNote({ id, locale, initial }: { id: string; locale: Locale; initial: ReadingNoteDto }) {
  const c = JOURNAL_COPY[locale].note
  const { t } = useI18n()
  const uid = useId()
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(initial)
  const [note, setNote] = useState(initial.note ?? '')
  const [reflection, setReflection] = useState(initial.reflection ?? '')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null)

  const noteChanged = normalise(note) !== (saved.note ?? '')
  const reflectionChanged = normalise(reflection) !== (saved.reflection ?? '')
  const dirty = noteChanged || reflectionChanged
  const hasNote = Boolean(saved.note || saved.reflection)

  // Leaving the page with unsaved text asks first.
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const save = async () => {
    if (!dirty || busy) return
    // Emptying a stored text and saving deletes it: ask first.
    const clears = (noteChanged && saved.note && !normalise(note)) || (reflectionChanged && saved.reflection && !normalise(reflection))
    if (
      clears &&
      !(await confirmDialog({
        tone: 'danger',
        icon: 'trash',
        title: t('dialog.note.deleteTitle'),
        description: t('dialog.note.deleteText'),
        confirmLabel: t('dialog.note.delete'),
      }))
    )
      return
    setBusy(true)
    setMsg(null)
    try {
      const body: { note?: string | null; reflection?: string | null } = {}
      if (noteChanged) body.note = normalise(note) || null
      if (reflectionChanged) body.reflection = normalise(reflection) || null
      const res = await api<ReadingNoteDto>(`/api/readings/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) })
      setSaved(res)
      setNote(res.note ?? '')
      setReflection(res.reflection ?? '')
      toast(c.saved)
    } catch (e) {
      const status = e instanceof ApiError ? e.status : 0
      setMsg({ text: status === 400 ? c.tooLong : status === 429 ? c.rateLimited : c.error, error: true })
    } finally {
      setBusy(false)
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      void save()
    }
  }

  const field = (key: 'note' | 'reflection', value: string, set: (v: string) => void) => {
    const fieldId = `${uid}-${key}`
    return (
      <div className="space-y-2">
        <label htmlFor={fieldId} className={labelClass}>
          {key === 'note' ? c.noteLabel : c.reflectionLabel}
        </label>
        <textarea
          id={fieldId}
          value={value}
          onChange={(e) => {
            set(e.target.value)
            if (msg && !msg.error) setMsg(null)
          }}
          onKeyDown={onKeyDown}
          maxLength={MAX}
          rows={key === 'note' ? 4 : 3}
          placeholder={key === 'note' ? c.notePlaceholder : c.reflectionPlaceholder}
          aria-describedby={`${fieldId}-hint ${fieldId}-count`}
          className={cn(inputClass, 'h-auto min-h-28 resize-y py-3 leading-relaxed')}
        />
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 text-xs text-ink-muted">
          <p id={`${fieldId}-hint`}>{key === 'note' ? c.noteHint : c.reflectionHint}</p>
          <p id={`${fieldId}-count`} className="shrink-0 tabular-nums">
            {c.count(value.length, MAX)}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="border-t border-line">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${uid}-panel`}
        onClick={() => setOpen((o) => !o)}
        className="group/n flex min-h-12 w-full items-center justify-between gap-2 px-3 py-1.5 text-left"
      >
        <span className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-accent transition group-hover/n:bg-accent-soft">
          <NotebookPen className="size-4" aria-hidden />
          {c.toggle}
          {hasNote ? (
            <>
              <span aria-hidden className="size-2 rounded-full bg-accent" />
              <span className="sr-only">({c.hasNote})</span>
            </>
          ) : null}
          <ChevronRight className={cn('size-4 transition-transform motion-reduce:transition-none', open && 'rotate-90')} aria-hidden />
        </span>
      </button>
      <div id={`${uid}-panel`} hidden={!open} className="space-y-5 border-t border-line bg-surface-sunken/70 p-4 sm:p-5">
        {field('note', note, setNote)}
        {field('reflection', reflection, setReflection)}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="ink" onClick={() => void save()} disabled={!dirty || busy} aria-busy={busy} className="disabled:opacity-60">
            {busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Save className="size-4" aria-hidden />}
            {busy ? c.saving : c.save}
          </Button>
          {dirty && !busy ? <span className="text-sm font-medium text-ink-muted">{c.unsaved}</span> : null}
          <p role="status" aria-live="polite" className={cn('text-sm font-medium', msg?.error ? errorText : successText, !msg && 'sr-only')}>
            {msg?.text ?? ''}
          </p>
        </div>
        {saved.noteUpdatedAt ? (
          <p className="text-xs tabular-nums text-ink-muted">
            <time dateTime={saved.noteUpdatedAt}>{c.lastEdited(formatDateTime(locale, saved.noteUpdatedAt))}</time>
          </p>
        ) : null}
      </div>
    </div>
  )
}
