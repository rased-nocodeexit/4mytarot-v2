'use client'

import { ArrowLeft, ExternalLink, Eye, FileText, Globe, Image as ImageIcon, Radio, Save, Settings2 } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import type { Locale } from '@/routes/locales'
import { Button, Field, Input, Textarea } from '../ui/controls'
import { PolicyControls } from '../ui/PolicyControls'
import { Badge, EmptyState, PageHeader, Panel, PanelBody, PanelHeader, adminButtonClass, formatDateTime } from '../ui/server'
import { TONE_SOFT } from '../ui/tones'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { saveBlogPost } from './actions'
import { SLUG_PATTERN, slugWhileTyping, translationForms, type TranslationForm } from './blogLogic'
import { ImageUploader } from './ImageUploader'
import { LanguageTabs } from './LanguageTabs'
import { RichTextEditor } from './RichTextEditor'
import type { BlogEditorData } from './server'
import { EditorShell, LengthMeter, RailSection } from './chrome'

interface FormState {
  slug: string
  category: string
  readTime: number
  featuredImage: string | undefined
  translations: Record<Locale, TranslationForm>
}

const fromPost = (post: BlogEditorData): FormState => ({
  slug: post.slug,
  category: post.category ?? '',
  readTime: post.readTimeMinutes || 5,
  featuredImage: post.featuredImageUrl ?? undefined,
  translations: translationForms(post.translations),
})

/** Google-style result preview of the SEO fields (falls back to title / excerpt). */
function SerpPreview({ title, description, path }: { title: string; description: string; path: string }) {
  return (
    <div aria-hidden className="rounded-2xl bg-surface-raised p-4 ring-1 ring-line">
      <p className="flex items-center gap-2 text-xs text-ink-muted">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft">
          <Globe className="size-3.5 text-accent" />
        </span>
        <span className="truncate">4mytarot.com › {path}</span>
      </p>
      <p className="mt-2 line-clamp-1 text-[1.05rem] leading-snug font-semibold text-link">{title || '—'}</p>
      <p className="mt-1 line-clamp-2 text-[0.8125rem] leading-relaxed text-ink-muted">{description || '—'}</p>
    </div>
  )
}

/**
 * Port of v1 AdminBlogEditor: per-language title / excerpt / rich text / SEO fields,
 * slug, category, read time, featured image, save; publishing moved to the v2
 * PolicyControls (publish, indexable, review, revisions — saved immediately).
 */
export function BlogEditor({ post, viewUrls }: { post: BlogEditorData; viewUrls: Partial<Record<Locale, string>> }) {
  const { t, locale } = useI18n()
  const [lang, setLang] = useState<Locale>('de')
  const [form, setForm] = useState<FormState>(() => fromPost(post))
  const [baseline, setBaseline] = useState(() => JSON.stringify(fromPost(post)))
  const [version, setVersion] = useState(0)
  const [syncedPost, setSyncedPost] = useState(post)
  const [isPublished, setIsPublished] = useState(post.isPublished)
  const dirty = JSON.stringify(form) !== baseline

  // New server data (after save, restore or a policy change): reload the form unless
  // the admin has unsaved edits.
  if (syncedPost !== post) {
    setSyncedPost(post)
    setIsPublished(post.isPublished)
    if (!dirty) {
      setForm(fromPost(post))
      setBaseline(JSON.stringify(fromPost(post)))
      setVersion((v) => v + 1)
    }
  }

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const save = useAdminAction(saveBlogPost)
  const slugValid = SLUG_PATTERN.test(form.slug)
  const tr = form.translations[lang]
  const setTr = (field: keyof TranslationForm, value: string) =>
    setForm((f) => ({ ...f, translations: { ...f.translations, [lang]: { ...f.translations[lang], [field]: value } } }))

  const policyState = useMemo(
    () => ({ isPublished: post.isPublished, indexable: post.indexable, reviewedAt: post.reviewedAt, reviewedByEmail: post.reviewedByEmail }),
    [post.isPublished, post.indexable, post.reviewedAt, post.reviewedByEmail],
  )

  async function handleSave() {
    if (!slugValid) {
      toast.error(t('admin.common.error'), t('adminv2.content.blog.slugInvalid'))
      return
    }
    const snapshot = JSON.stringify(form)
    const result = await save.run({
      id: post.id,
      slug: form.slug,
      category: form.category,
      readTimeMinutes: form.readTime,
      featuredImageUrl: form.featuredImage ?? null,
      translations: form.translations,
    })
    if (result.ok) {
      setBaseline(snapshot)
      toast.success(t('admin.blogEditor.saved'), t('admin.blogEditor.savedDescription'))
    }
  }

  const slugError = !slugValid
    ? t('adminv2.content.blog.slugInvalid')
    : save.fieldErrors?.slug
      ? save.fieldErrors.slug[0] === 'duplicate'
        ? t('adminv2.content.blog.slugTaken')
        : t('adminv2.content.blog.slugInvalid')
      : null
  const viewUrl = viewUrls[lang] ?? viewUrls.de

  return (
    <>
      <PageHeader
        title={t('admin.blogEditor.title')}
        description={t('admin.blogEditor.description')}
        actions={
          <>
            {dirty ? (
              <Badge dot tone="warning" className="py-1.5 pr-3 pl-2.5">
                {t('adminv2.content.unsaved')}
              </Badge>
            ) : null}
            <Link href="/admin/blog/" className={adminButtonClass('ghost')}>
              <ArrowLeft aria-hidden />
              {t('admin.common.back')}
            </Link>
            {isPublished && viewUrl ? (
              <a href={viewUrl} target="_blank" rel="noopener noreferrer" className={adminButtonClass('outline')}>
                <ExternalLink aria-hidden />
                {t('admin.blogEditor.view')}
              </a>
            ) : null}
            <Button variant="primary" onClick={handleSave} loading={save.pending}>
              {save.pending ? null : <Save aria-hidden />}
              {t('admin.common.save')}
            </Button>
          </>
        }
      />
      <EditorShell
        main={
          <Panel>
            <PanelHeader
              title={
                <span className="inline-flex items-center gap-2">
                  <FileText className="size-4 text-accent" aria-hidden />
                  {t('admin.blogEditor.contentSection')}
                </span>
              }
              description={t('admin.blogEditor.contentSectionDescription')}
            />
            <PanelBody className="p-3 sm:p-6">
              <LanguageTabs value={lang} onChange={setLang} filled={(l) => form.translations[l].title.trim() !== ''}>
                <Field label={t('admin.common.title')} hint={!tr.title.trim() ? t('adminv2.content.blog.titleMissing') : undefined}>
                  <Input
                    value={tr.title}
                    onChange={(e) => setTr('title', e.target.value)}
                    placeholder={t('admin.blogEditor.titlePlaceholder')}
                    className="h-auto min-h-14 rounded-2xl py-2.5 font-serif text-[1.6rem] leading-tight tracking-[-0.02em] sm:h-auto sm:text-[1.9rem]"
                  />
                </Field>
                <Field label={t('admin.blogEditor.excerpt')}>
                  <Textarea
                    value={tr.excerpt}
                    onChange={(e) => setTr('excerpt', e.target.value)}
                    placeholder={t('admin.blogEditor.excerptPlaceholder')}
                    rows={2}
                    className="text-[0.95rem]"
                  />
                </Field>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[0.8125rem] font-semibold text-ink">{t('admin.blogEditor.content')}</span>
                  <RichTextEditor
                    key={`${lang}-${version}`}
                    label={`${t('admin.blogEditor.content')} (${lang.toUpperCase()})`}
                    content={tr.content}
                    onChange={(html) => setTr('content', html)}
                  />
                  <p className="text-xs text-ink-muted">{t('adminv2.content.pages.htmlSanitized')}</p>
                </div>
                <fieldset className="flex flex-col gap-4 rounded-3xl bg-surface-sunken/50 p-4 ring-1 ring-line sm:p-5">
                  <legend className="sr-only">{t('admin.blogEditor.seoSection')}</legend>
                  <p aria-hidden className="flex items-center gap-2 text-[0.68rem] font-bold tracking-[0.16em] text-ink-muted uppercase">
                    <Globe className="size-3.5 text-accent" />
                    {t('admin.blogEditor.seoSection')}
                  </p>
                  <SerpPreview title={tr.metaTitle || tr.title} description={tr.metaDescription || tr.excerpt} path={`${lang} › ${form.slug || '…'}`} />
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field label={t('admin.blogEditor.seoTitle')} hint={<LengthMeter value={tr.metaTitle} max={60} />}>
                      <Input value={tr.metaTitle} onChange={(e) => setTr('metaTitle', e.target.value)} placeholder={t('admin.blogEditor.seoTitlePlaceholder')} />
                    </Field>
                    <Field label={t('admin.blogEditor.seoDescription')} hint={<LengthMeter value={tr.metaDescription} max={160} />}>
                      <Input
                        value={tr.metaDescription}
                        onChange={(e) => setTr('metaDescription', e.target.value)}
                        placeholder={t('admin.blogEditor.seoDescriptionPlaceholder')}
                      />
                    </Field>
                  </div>
                </fieldset>
              </LanguageTabs>
            </PanelBody>
          </Panel>
        }
        rail={
          <>
            <RailSection
              icon={<Radio />}
              title={t('admin.common.status')}
              description={t('adminv2.content.blog.policyHint')}
              aside={
                <Badge dot tone={isPublished ? 'success' : 'warning'} className="mt-1">
                  {isPublished ? t('admin.common.published') : t('admin.common.draft')}
                </Badge>
              }
            >
              <div className="flex flex-col gap-3">
                <PolicyControls kind="blog" id={post.id} state={policyState} onChange={(next) => setIsPublished(Boolean(next.isPublished))} />
                {isPublished ? (
                  <p className={cn('flex items-center gap-2 rounded-xl px-3 py-2 text-[0.8125rem] font-medium ring-1 ring-inset', TONE_SOFT.success)}>
                    <Eye className="size-4" aria-hidden />
                    {t('admin.blogEditor.publiclyVisible')}
                  </p>
                ) : null}
                {post.updatedAt ? (
                  <p className="text-xs text-ink-muted">{t('adminv2.content.lastUpdated', { date: formatDateTime(post.updatedAt, locale) })}</p>
                ) : null}
              </div>
            </RailSection>

            <RailSection icon={<Settings2 />} title={t('admin.blogEditor.metadata')}>
              <div className="flex flex-col gap-4">
                <Field label={t('admin.blogEditor.urlSlug')} error={slugError}>
                  <Input
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: slugWhileTyping(e.target.value) }))}
                    className="font-mono text-[0.8125rem]"
                  />
                </Field>
                <Field label={t('admin.blogEditor.category')}>
                  <Input
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    placeholder={t('admin.blogEditor.categoryPlaceholder')}
                  />
                </Field>
                <Field label={t('admin.blogEditor.readTime')}>
                  <Input
                    type="number"
                    min={1}
                    value={form.readTime}
                    onChange={(e) => setForm((f) => ({ ...f, readTime: Number.parseInt(e.target.value, 10) || 5 }))}
                    className="tabular-nums"
                  />
                </Field>
              </div>
            </RailSection>

            <RailSection icon={<ImageIcon />} title={t('admin.blogEditor.featuredImage')}>
              <ImageUploader
                label={t('admin.blogEditor.featuredImage')}
                value={form.featuredImage}
                onChange={(url) => setForm((f) => ({ ...f, featuredImage: url }))}
                folder="blog"
              />
            </RailSection>
          </>
        }
      />
    </>
  )
}

/** v1 "article not found" state. */
export function BlogNotFound() {
  const { t } = useI18n()
  return (
    <>
      <PageHeader title={t('admin.blogEditor.notFound')} />
      <Panel>
        <EmptyState
          icon={<FileText />}
          title={t('admin.blogEditor.notFound')}
          description={t('admin.blogEditor.notFoundDescription')}
          action={
            <Link href="/admin/blog/" className={adminButtonClass('primary')}>
              <ArrowLeft aria-hidden />
              {t('admin.blogEditor.backToOverview')}
            </Link>
          }
        />
      </Panel>
    </>
  )
}
