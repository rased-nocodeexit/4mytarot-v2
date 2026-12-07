'use client'

import { RefreshCw, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { PolicyControls } from '../ui/PolicyControls'
import { Button, Field, Input, Spinner, Textarea } from '../ui/controls'
import { Modal, useConfirm } from '../ui/dialog'
import { Alert, DefinitionList, formatDateTime } from '../ui/server'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { EDITOR } from './editorLayout'
import { LinesField, MetaDescriptionField, PublicLink, SlugField, useFieldError } from './fields'
import { generateLexiconEntry, getLexiconEntry, saveLexiconEntry } from './lexicon-actions'
import { isNewer, joinLines, splitLines } from './text'
import type { LexiconDoc } from './types'

interface Form {
  cardName: string
  slug: string
  coreMeaning: string
  reflectionMeaning: string
  delimitation: string
  typicalQuestions: string
  keywords: string
  metaDescription: string
}

const toForm = (d: LexiconDoc): Form => ({
  cardName: d.cardName,
  slug: d.slug,
  coreMeaning: d.coreMeaning,
  reflectionMeaning: d.reflectionMeaning,
  delimitation: d.delimitation,
  typicalQuestions: joinLines(d.typicalQuestions),
  keywords: joinLines(d.keywords),
  metaDescription: d.metaDescription ?? '',
})

const sameForm = (a: Form, b: Form) => (Object.keys(a) as (keyof Form)[]).every((k) => a[k] === b[k])

/** Editor of one lexicon entry: every field, slug with redirect, AI regenerate, index policy. */
export function LexiconEditor({
  id,
  title,
  urlPattern,
  rowUpdatedAt,
  onClose,
}: {
  id: string
  title: string
  urlPattern: string
  /** updatedAt of the list row: differs from the loaded doc after a restore elsewhere. */
  rowUpdatedAt: string
  onClose: () => void
}) {
  const { t, locale } = useI18n()
  const confirm = useConfirm()
  const fieldError = useFieldError()
  const [doc, setDoc] = useState<LexiconDoc | null>(null)
  const [form, setForm] = useState<Form | null>(null)
  const load = useAdminAction(getLexiconEntry, { refresh: false })
  const save = useAdminAction(saveLexiconEntry)
  const generate = useAdminAction(generateLexiconEntry)

  const { run: runLoad } = load
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  useEffect(() => {
    let alive = true
    void runLoad({ id }).then((r) => {
      if (!alive) return
      if (r.ok) {
        setDoc(r.data)
        setForm(toForm(r.data))
      } else closeRef.current()
    })
    return () => {
      alive = false
    }
  }, [id, runLoad])

  const dirty = Boolean(doc && form && !sameForm(form, toForm(doc)))
  const stale = Boolean(doc && rowUpdatedAt && isNewer(rowUpdatedAt, doc.updatedAt))

  const policyState = useMemo(
    () =>
      doc
        ? { isPublished: doc.isPublished, indexable: doc.indexable, reviewedAt: doc.reviewedAt, reviewedByEmail: doc.reviewedByEmail }
        : null,
    [doc],
  )

  const reload = async () => {
    const r = await runLoad({ id })
    if (r.ok) {
      setDoc(r.data)
      setForm(toForm(r.data))
    }
  }

  const set = (key: keyof Form) => (value: string) => setForm((f) => (f ? { ...f, [key]: value } : f))

  const requestClose = async () => {
    if (dirty && !(await confirm({ description: t('adminv2.seo.editor.discardConfirm'), destructive: true }))) return
    onClose()
  }

  const submit = async (event: React.SyntheticEvent) => {
    event.preventDefault()
    if (!form || !doc) return
    const r = await save.run({
      id: doc.id,
      cardName: form.cardName,
      slug: form.slug.trim(),
      coreMeaning: form.coreMeaning,
      reflectionMeaning: form.reflectionMeaning,
      delimitation: form.delimitation,
      typicalQuestions: splitLines(form.typicalQuestions),
      keywords: splitLines(form.keywords),
      metaDescription: form.metaDescription,
    })
    if (!r.ok) return
    setDoc(r.data.doc)
    setForm(toForm(r.data.doc))
    if (!r.data.changed) toast.info(t('adminv2.seo.editor.noChanges'))
    else if (r.data.redirect) toast.success(t('adminv2.seo.editor.redirectCreated', { from: r.data.redirect.from }))
    else toast.success(t('adminv2.toast.saved'))
  }

  const regenerate = async () => {
    if (!doc) return
    const message = dirty ? `${t('adminv2.seo.editor.discardConfirm')} ${t('adminv2.seo.confirmRegenerate')}` : t('adminv2.seo.confirmRegenerate')
    if (!(await confirm({ description: message, confirmLabel: t('admin.common.regenerate') }))) return
    const r = await generate.run({ cardId: doc.cardId, lang: doc.lang })
    if (!r.ok) return
    toast.success(t('adminv2.seo.lexicon.toastGenerated', { cardId: doc.cardId }))
    setDoc(r.data.doc)
    setForm(toForm(r.data.doc))
  }

  const errors = save.fieldErrors
  const busy = save.pending || generate.pending

  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) void requestClose()
      }}
      title={title}
      description={doc ? `${t('adminv2.seo.lexicon.editorDescription')} · ${doc.lang.toUpperCase()}` : undefined}
      size="xl"
      footer={
        form ? (
          <>
            {dirty ? (
              <span className={EDITOR.unsaved}>
                <span aria-hidden className="size-1.5 rounded-full bg-sun-500" />
                {t('adminv2.seo.editor.unsaved')}
              </span>
            ) : null}
            <Button variant="outline" onClick={() => void requestClose()}>
              {t('admin.common.cancel')}
            </Button>
            <Button type="submit" form="lexicon-editor" variant="primary" loading={save.pending} disabled={!dirty || generate.pending}>
              {t('admin.common.save')}
            </Button>
          </>
        ) : null
      }
    >
      {!doc || !form || !policyState ? (
        <Spinner label={t('admin.common.loading')} />
      ) : (
        <div className={EDITOR.layout}>
          <form id="lexicon-editor" onSubmit={submit} className={EDITOR.canvas} noValidate>
            {stale ? (
              <Alert
                tone="warning"
                action={
                  <Button size="sm" variant="secondary" onClick={() => void reload()} loading={load.pending}>
                    <RefreshCw aria-hidden />
                    {t('adminv2.seo.editor.reload')}
                  </Button>
                }
              >
                {t('adminv2.seo.editor.changedElsewhere')}
              </Alert>
            ) : null}
            <div className={EDITOR.sectionGrid}>
              <Field label={t('adminv2.seo.field.cardName')} required error={fieldError(errors?.cardName)}>
                <Input value={form.cardName} onChange={(e) => set('cardName')(e.target.value)} />
              </Field>
              <SlugField
                value={form.slug}
                original={doc.slug}
                onChange={set('slug')}
                urlPattern={urlPattern}
                error={fieldError(errors?.slug)}
              />
            </div>
            <div className={EDITOR.section}>
            <Field label={t('adminv2.seo.field.coreMeaning')} required error={fieldError(errors?.coreMeaning)}>
              <Textarea rows={4} value={form.coreMeaning} onChange={(e) => set('coreMeaning')(e.target.value)} />
            </Field>
            <Field label={t('adminv2.seo.field.reflectionMeaning')} required error={fieldError(errors?.reflectionMeaning)}>
              <Textarea rows={7} value={form.reflectionMeaning} onChange={(e) => set('reflectionMeaning')(e.target.value)} />
            </Field>
            <LinesField
              label={t('adminv2.seo.field.typicalQuestions')}
              value={form.typicalQuestions}
              onChange={set('typicalQuestions')}
              error={fieldError(errors?.typicalQuestions)}
              rows={5}
            />
            <Field label={t('adminv2.seo.field.delimitation')} required error={fieldError(errors?.delimitation)}>
              <Textarea rows={4} value={form.delimitation} onChange={(e) => set('delimitation')(e.target.value)} />
            </Field>
            </div>
            <div className={EDITOR.sectionGrid}>
              <MetaDescriptionField value={form.metaDescription} onChange={set('metaDescription')} error={fieldError(errors?.metaDescription)} />
              <LinesField label={t('adminv2.seo.field.keywords')} value={form.keywords} onChange={set('keywords')} error={fieldError(errors?.keywords)} />
            </div>
          </form>

          <aside className={EDITOR.sidebar} aria-label={t('adminv2.seo.editor.sidebar')}>
            <section className={EDITOR.card}>
              <h3 className={EDITOR.cardTitle}>{t('adminv2.seo.editor.policy')}</h3>
              <PolicyControls
                kind="lexicon"
                id={doc.id}
                state={policyState}
                onChange={(next) =>
                  setDoc((d) =>
                    d
                      ? {
                          ...d,
                          isPublished: next.isPublished ?? d.isPublished,
                          indexable: next.indexable,
                          reviewedAt: next.reviewedAt,
                          reviewedByEmail: next.reviewedByEmail ?? null,
                        }
                      : d,
                  )
                }
              />
            </section>
            <section className={EDITOR.card}>
              <h3 className={EDITOR.cardTitle}>
                <Sparkles className="size-3.5 text-accent" aria-hidden />
                {t('adminv2.seo.editor.ai')}
              </h3>
              <p className="text-xs leading-relaxed text-ink-muted">{t('adminv2.seo.editor.aiHintLexicon')}</p>
              <Button variant="secondary" size="sm" onClick={() => void regenerate()} loading={generate.pending} disabled={busy}>
                <Sparkles aria-hidden />
                {t('admin.common.regenerate')}
              </Button>
            </section>
            <section className={EDITOR.card}>
              <h3 className={EDITOR.cardTitle}>{t('adminv2.seo.editor.details')}</h3>
              <DefinitionList
                className="grid-cols-[auto_1fr]"
                items={[
                  [t('admin.lexikon.id'), <span key="id" className="tabular-nums">{doc.cardId}</span>],
                  [t('admin.common.language'), doc.lang.toUpperCase()],
                  [t('admin.common.createdAt'), formatDateTime(doc.createdAt, locale)],
                  [t('adminv2.seo.editor.textUpdated'), formatDateTime(doc.updatedAt, locale)],
                ]}
              />
              <span className={EDITOR.publicUrl}>
                <PublicLink url={urlPattern.replace('{slug}', doc.slug)} label={t('adminv2.seo.openPublic')} />
                <span className="break-all">{urlPattern.replace('{slug}', doc.slug)}</span>
              </span>
            </section>
          </aside>
        </div>
      )}
    </Modal>
  )
}
