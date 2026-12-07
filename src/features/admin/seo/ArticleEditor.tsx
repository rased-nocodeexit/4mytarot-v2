'use client'

import { isBrokenArticleContent } from '@core/utils/articleContent'
import { looksGerman } from '@core/utils/looksGerman'
import { Plus, Puzzle, RefreshCw, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { PolicyControls } from '../ui/PolicyControls'
import { Button, Field, Input, Select, Spinner, Textarea } from '../ui/controls'
import { Modal, useConfirm } from '../ui/dialog'
import { Alert, DefinitionList, formatDateTime } from '../ui/server'
import { TONE_TEXT } from '../ui/tones'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { generateCardArticle, getCardArticle, saveCardArticle, updateArticleModules } from './article-actions'
import type { CardCombination } from './article-ai'
import { LinesField, MetaDescriptionField, PublicLink, SlugField, useFieldError } from './fields'
import { EDITOR } from './editorLayout'
import { isNewer, joinLines, splitLines, wordCount } from './text'
import type { ArticleDoc } from './types'

interface Form {
  cardName: string
  slug: string
  title: string
  metaDescription: string
  content: string
  keywords: string
  reflectionQuestions: string
  notMeanings: string
  lifeSituations: string
  cardCombinations: CardCombination[]
}

const toForm = (d: ArticleDoc): Form => ({
  cardName: d.cardName,
  slug: d.slug,
  title: d.title,
  metaDescription: d.metaDescription ?? '',
  content: d.content,
  keywords: joinLines(d.keywords),
  reflectionQuestions: joinLines(d.reflectionQuestions),
  notMeanings: joinLines(d.notMeanings),
  lifeSituations: joinLines(d.lifeSituations),
  cardCombinations: (d.cardCombinations ?? []).map((c) => ({ ...c })),
})

const sameForm = (a: Form, b: Form) => JSON.stringify(a) === JSON.stringify(b)

/** Editor of one card article: all text fields, modules, combinations, slug, AI, index policy. */
export function ArticleEditor({
  id,
  title,
  urlPattern,
  cardNames,
  contextLabel,
  rowUpdatedAt,
  onClose,
}: {
  id: string
  title: string
  urlPattern: string
  cardNames: string[]
  contextLabel: string
  rowUpdatedAt: string
  onClose: () => void
}) {
  const { t, locale } = useI18n()
  const confirm = useConfirm()
  const fieldError = useFieldError()
  const [doc, setDoc] = useState<ArticleDoc | null>(null)
  const [form, setForm] = useState<Form | null>(null)
  const load = useAdminAction(getCardArticle, { refresh: false })
  const save = useAdminAction(saveCardArticle)
  const generate = useAdminAction(generateCardArticle)
  const modules = useAdminAction(updateArticleModules)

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

  const apply = (next: ArticleDoc) => {
    setDoc(next)
    setForm(toForm(next))
  }
  const reload = async () => {
    const r = await runLoad({ id })
    if (r.ok) apply(r.data)
  }
  const set = <K extends keyof Form>(key: K) => (value: Form[K]) => setForm((f) => (f ? { ...f, [key]: value } : f))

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
      title: form.title,
      metaDescription: form.metaDescription,
      content: form.content,
      keywords: splitLines(form.keywords),
      reflectionQuestions: splitLines(form.reflectionQuestions),
      notMeanings: splitLines(form.notMeanings),
      lifeSituations: splitLines(form.lifeSituations),
      cardCombinations: form.cardCombinations,
    })
    if (!r.ok) return
    apply(r.data.doc)
    if (!r.data.changed) toast.info(t('adminv2.seo.editor.noChanges'))
    else if (r.data.redirect) toast.success(t('adminv2.seo.editor.redirectCreated', { from: r.data.redirect.from }))
    else toast.success(t('adminv2.toast.saved'))
  }

  const confirmAi = async (message: string, label: string) =>
    confirm({ description: dirty ? `${t('adminv2.seo.editor.discardConfirm')} ${message}` : message, confirmLabel: label })

  const regenerate = async () => {
    if (!doc || !(await confirmAi(t('adminv2.seo.confirmRegenerate'), t('admin.common.regenerate')))) return
    const r = await generate.run({ cardId: doc.cardId, lang: doc.lang, context: doc.context })
    if (!r.ok) return
    toast.success(t('admin.seoArticles.toastRegeneratedTitle'), t('admin.seoArticles.toastRegeneratedDescription'))
    apply(r.data.doc)
  }

  const refreshModules = async () => {
    if (!doc || !(await confirmAi(t('adminv2.seo.confirmModules'), t('admin.seoArticles.updateModules')))) return
    const r = await modules.run({ id: doc.id })
    if (!r.ok) return
    toast.success(t('admin.seoArticles.toastModulesDoneTitle'))
    apply(r.data.doc)
  }

  const errors = save.fieldErrors
  const aiBusy = generate.pending || modules.pending
  const words = form ? wordCount(form.content) : 0
  const broken = form ? isBrokenArticleContent(form.content) : false
  const german = Boolean(form && doc && doc.lang !== 'de' && looksGerman(form.content.slice(0, 2000)))

  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) void requestClose()
      }}
      title={title}
      description={doc ? `${contextLabel} · ${doc.lang.toUpperCase()}` : undefined}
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
            <Button type="submit" form="article-editor" variant="primary" loading={save.pending} disabled={!dirty || aiBusy}>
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
          <form id="article-editor" onSubmit={submit} className={EDITOR.canvas} noValidate>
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
            <div className={EDITOR.section}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={t('admin.common.title')} required error={fieldError(errors?.title)} hint={`${form.title.trim().length}/60`}>
                <Input value={form.title} onChange={(e) => set('title')(e.target.value)} />
              </Field>
              <Field label={t('adminv2.seo.field.cardName')} required error={fieldError(errors?.cardName)}>
                <Input value={form.cardName} onChange={(e) => set('cardName')(e.target.value)} />
              </Field>
            </div>
            <SlugField value={form.slug} original={doc.slug} onChange={set('slug')} urlPattern={urlPattern} error={fieldError(errors?.slug)} />
            <MetaDescriptionField value={form.metaDescription} onChange={set('metaDescription')} error={fieldError(errors?.metaDescription)} />
            </div>
            {broken ? <Alert tone="danger">{t('adminv2.seo.editor.brokenContent')}</Alert> : null}
            {german ? <Alert tone="warning">{t('adminv2.seo.editor.germanContent', { lang: doc.lang.toUpperCase() })}</Alert> : null}
            <div className={EDITOR.section}>
            <Field
              label={t('adminv2.seo.field.content')}
              required
              error={fieldError(errors?.content)}
              hint={<span className="tabular-nums">{t('adminv2.seo.field.wordCount', { count: words })}</span>}
            >
              <Textarea rows={18} value={form.content} onChange={(e) => set('content')(e.target.value)} className="font-mono text-[0.8125rem]" />
            </Field>
            </div>
            <div className={EDITOR.sectionGrid}>
              <LinesField
                label={t('adminv2.seo.field.reflectionQuestions')}
                value={form.reflectionQuestions}
                onChange={set('reflectionQuestions')}
                error={fieldError(errors?.reflectionQuestions)}
              />
              <LinesField
                label={t('adminv2.seo.field.notMeanings')}
                value={form.notMeanings}
                onChange={set('notMeanings')}
                error={fieldError(errors?.notMeanings)}
              />
              <LinesField
                label={t('adminv2.seo.field.lifeSituations')}
                value={form.lifeSituations}
                onChange={set('lifeSituations')}
                error={fieldError(errors?.lifeSituations)}
              />
              <LinesField label={t('adminv2.seo.field.keywords')} value={form.keywords} onChange={set('keywords')} error={fieldError(errors?.keywords)} />
            </div>
            <CombinationsField
              value={form.cardCombinations}
              onChange={set('cardCombinations')}
              cardNames={cardNames}
              error={fieldError(errors?.cardCombinations)}
            />
          </form>

          <aside className={EDITOR.sidebar} aria-label={t('adminv2.seo.editor.sidebar')}>
            <section className={EDITOR.card}>
              <h3 className={EDITOR.cardTitle}>{t('adminv2.seo.editor.policy')}</h3>
              <PolicyControls
                kind="cardArticle"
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
              <p className="text-xs leading-relaxed text-ink-muted">{t('adminv2.seo.editor.aiHintArticle')}</p>
              <Button variant="secondary" size="sm" onClick={() => void regenerate()} loading={generate.pending} disabled={aiBusy || save.pending}>
                <Sparkles aria-hidden />
                {t('admin.seoArticles.regenerateWithModules')}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => void refreshModules()} loading={modules.pending} disabled={aiBusy || save.pending}>
                <Puzzle aria-hidden />
                {t('admin.seoArticles.updateModules')}
              </Button>
            </section>
            <section className={EDITOR.card}>
              <h3 className={EDITOR.cardTitle}>{t('adminv2.seo.editor.details')}</h3>
              <DefinitionList
                className="grid-cols-[auto_1fr]"
                items={[
                  [t('admin.lexikon.id'), <span key="id" className="tabular-nums">{doc.cardId}</span>],
                  [t('admin.common.language'), doc.lang.toUpperCase()],
                  [t('admin.seoArticles.context'), contextLabel],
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

function CombinationsField({
  value,
  onChange,
  cardNames,
  error,
}: {
  value: CardCombination[]
  onChange: (next: CardCombination[]) => void
  cardNames: string[]
  error?: string
}) {
  const { t } = useI18n()
  const update = (index: number, patch: Partial<CardCombination>) => onChange(value.map((c, i) => (i === index ? { ...c, ...patch } : c)))
  const options = cardNames.map((name, id) => ({ value: String(id), label: `${id} · ${name}` }))
  return (
    <fieldset className={EDITOR.fieldset}>
      <legend className={EDITOR.legend}>{t('adminv2.seo.field.cardCombinations')}</legend>
      {value.length === 0 ? <p className="text-xs text-ink-muted">{t('adminv2.seo.field.noCombinations')}</p> : null}
      {value.map((c, index) => (
        <div key={index} className="grid gap-3 rounded-xl bg-surface-raised p-3 ring-1 ring-line md:grid-cols-[14rem_minmax(0,1fr)_auto]">
          <div className="flex flex-col gap-2">
            <Field label={t('adminv2.seo.field.combinationCard', { n: index + 1 })}>
              <Select
                value={String(c.cardId)}
                options={options}
                onChange={(e) => {
                  const cardId = Number(e.target.value)
                  // Follow the card's name unless it was edited by hand.
                  const keepName = c.cardName && c.cardName !== cardNames[c.cardId]
                  update(index, { cardId, cardName: keepName ? c.cardName : cardNames[cardId] })
                }}
              />
            </Field>
            <Field label={t('adminv2.seo.field.combinationName')}>
              <Input value={c.cardName} onChange={(e) => update(index, { cardName: e.target.value })} />
            </Field>
          </div>
          <Field label={t('adminv2.seo.field.combinationDescription')}>
            <Textarea rows={4} value={c.description} onChange={(e) => update(index, { description: e.target.value })} />
          </Field>
          <div className="flex items-start md:pt-6">
            <Button
              size="icon"
              variant="ghost"
              className={TONE_TEXT.danger}
              aria-label={t('adminv2.seo.field.removeCombination', { n: index + 1 })}
              onClick={() => onChange(value.filter((_, i) => i !== index))}
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
        </div>
      ))}
      <div>
        <Button size="sm" variant="outline" onClick={() => onChange([...value, { cardId: 0, cardName: cardNames[0] ?? '', description: '' }])}>
          <Plus aria-hidden />
          {t('adminv2.seo.field.addCombination')}
        </Button>
      </div>
      {error ? <p className={`text-xs font-semibold ${TONE_TEXT.danger}`}>{error}</p> : null}
    </fieldset>
  )
}
