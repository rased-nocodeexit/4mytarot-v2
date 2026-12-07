'use client'

import { FileText, Image as ImageIcon, Save, Type, TextQuote } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { LOCALES, type Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button, Input } from '../ui/controls'
import { RevisionsButton } from '../ui/PolicyControls'
import { Badge, PageHeader, Panel, PanelBody, PanelHeader, formatDateTime } from '../ui/server'
import { TONE_DOT } from '../ui/tones'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { savePageContents } from './actions'
import { ImageUploader } from './ImageUploader'
import { LanguageTabs } from './LanguageTabs'
import { PAGE_CONFIGS, changedEntries, organizeContents, sectionsFor, type ContentData, type PageContentRow } from './pageConfig'
import { RichTextEditor } from './RichTextEditor'

const get = (data: ContentData, page: string, section: string, lang: Locale) => data[page]?.[section]?.[lang] ?? ''

function setIn(data: ContentData, page: string, section: string, lang: Locale, value: string): ContentData {
  return { ...data, [page]: { ...data[page], [section]: { ...data[page]?.[section], [lang]: value } } }
}

/**
 * Port of v1 AdminPages: page list, language tabs, text / rich text / image sections and
 * one save per page. v2: only changed values are saved (snapshot + revalidation per
 * document on the server), unsaved markers, revision history per section.
 */
export function PagesEditor({ rows }: { rows: PageContentRow[] }) {
  const { t, locale } = useI18n()
  const [activePage, setActivePage] = useState(PAGE_CONFIGS[0].key)
  const [lang, setLang] = useState<Locale>('de')
  const [initial, setInitial] = useState<ContentData>(() => organizeContents(rows))
  const [contents, setContents] = useState<ContentData>(initial)
  const [version, setVersion] = useState(0)
  const [syncedRows, setSyncedRows] = useState(rows)

  // Fresh server data (after a save or a restored revision): take over every value the
  // admin has not edited locally, keep local edits, remount editors.
  if (syncedRows !== rows) {
    setSyncedRows(rows)
    const fresh = organizeContents(rows)
    let merged = fresh
    for (const [page, sections] of Object.entries(contents)) {
      for (const [section, langs] of Object.entries(sections)) {
        for (const l of LOCALES) {
          const value = langs[l] ?? ''
          if (value !== get(initial, page, section, l)) merged = setIn(merged, page, section, l, value)
        }
      }
    }
    setInitial(fresh)
    setContents(merged)
    setVersion((v) => v + 1)
  }

  const docIndex = useMemo(() => new Map(rows.map((r) => [`${r.pageKey}/${r.sectionKey}/${r.lang}`, r])), [rows])
  const config = PAGE_CONFIGS.find((p) => p.key === activePage)!
  const sections = useMemo(() => sectionsFor(activePage, rows), [activePage, rows])
  const dirtyPages = useMemo(
    () => new Set(PAGE_CONFIGS.filter((p) => changedEntries(p.key, sectionsFor(p.key, rows), contents, initial).length > 0).map((p) => p.key)),
    [contents, initial, rows],
  )

  const save = useAdminAction(savePageContents)

  async function handleSave() {
    const entries = changedEntries(activePage, sections, contents, initial)
    if (entries.length === 0) {
      toast.info(t('adminv2.content.noChanges'))
      return
    }
    const result = await save.run({ pageKey: activePage, entries })
    if (result.ok) {
      toast.success(t('admin.pages.saved'), t('admin.pages.savedDescription'))
      setInitial((prev) => {
        let next = prev
        for (const e of entries) next = setIn(next, activePage, e.sectionKey, e.lang, e.value)
        return next
      })
    }
  }

  return (
    <>
      <PageHeader
        title={t('admin.nav.pages')}
        description={t('admin.pages.description')}
        actions={
          <>
            {dirtyPages.has(activePage) ? (
              <Badge dot tone="warning" className="py-1.5 pr-3 pl-2.5">
                {t('adminv2.content.unsaved')}
              </Badge>
            ) : null}
            <Button variant="primary" onClick={handleSave} loading={save.pending}>
              {save.pending ? null : <Save aria-hidden />}
              {t('admin.common.save')}
            </Button>
          </>
        }
      />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <nav aria-label={t('admin.nav.pages')} className="min-w-0 lg:sticky lg:top-24">
          <p className="mb-2 hidden px-3 text-[0.65rem] font-bold tracking-[0.14em] text-ink-muted uppercase lg:block">{t('admin.nav.pages')}</p>
          <ul className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
            {PAGE_CONFIGS.map((page) => {
              const active = page.key === activePage
              return (
                <li key={page.key} className="shrink-0 lg:shrink">
                  <button
                    type="button"
                    onClick={() => setActivePage(page.key)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left ring-1 transition duration-150 focus-visible:outline-2 lg:rounded-2xl lg:px-3 lg:py-2.5',
                      active
                        ? 'bg-surface-raised shadow-[var(--shadow-card)] ring-line'
                        : 'bg-surface-raised/60 ring-line hover:bg-surface-raised lg:bg-transparent lg:ring-transparent lg:hover:bg-ink/[0.04]',
                    )}
                  >
                    <span
                      className={cn(
                        'grid size-8 shrink-0 place-items-center rounded-xl transition',
                        active ? 'bg-accent-soft text-accent' : 'bg-surface-sunken text-ink-muted group-hover:text-ink',
                      )}
                      aria-hidden
                    >
                      <FileText className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn('flex items-center gap-1.5 text-[0.84rem] whitespace-nowrap text-ink', active ? 'font-bold' : 'font-semibold')}>
                        <span className="truncate">{t(page.labelKey)}</span>
                        {dirtyPages.has(page.key) ? (
                          <span className={cn('size-1.5 shrink-0 rounded-full', TONE_DOT.warning)} role="img" aria-label={t('adminv2.content.unsaved')} />
                        ) : null}
                      </span>
                      <span className="hidden truncate text-xs text-ink-muted lg:block">{t(page.descriptionKey)}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <Panel className="min-w-0">
          <PanelHeader as="h2" title={t(config.labelKey)} description={t(config.descriptionKey)} className="sm:px-6 sm:py-4" />
          <PanelBody className="p-3 sm:p-6">
            <LanguageTabs value={lang} onChange={setLang} filled={(l) => sections.some((s) => get(contents, activePage, s.key, l) !== '')}>
              {sections.map((section) => {
                const doc = docIndex.get(`${activePage}/${section.key}/${lang}`)
                const value = get(contents, activePage, section.key, lang)
                const label = section.labelKey ? t(section.labelKey) : t('adminv2.content.pages.otherSection', { key: section.key })
                const inputId = `pc-${activePage}-${section.key}-${lang}`
                const dirty = value !== '' && value !== get(initial, activePage, section.key, lang)
                const onValue = (v: string) => setContents((prev) => setIn(prev, activePage, section.key, lang, v))
                const TypeIcon = section.type === 'text' ? Type : section.type === 'richtext' ? TextQuote : ImageIcon
                return (
                  <section
                    key={section.key}
                    aria-labelledby={`${inputId}-label`}
                    className={cn(
                      'flex flex-col gap-3 rounded-3xl bg-surface-sunken/40 p-3.5 ring-1 ring-line transition sm:p-5',
                      dirty && 'ring-[hsl(36_80%_45%/0.45)] dark:ring-[hsl(40_90%_60%/0.35)]',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 id={`${inputId}-label`} className="flex min-w-0 items-center gap-2.5 font-sans text-[0.875rem] font-bold tracking-[-0.005em] text-ink">
                        <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-lg bg-surface-raised text-accent ring-1 ring-line">
                          <TypeIcon className="size-3.5" />
                        </span>
                        {section.type === 'text' ? <label htmlFor={inputId}>{label}</label> : label}
                      </h3>
                      <span className="flex flex-wrap items-center gap-1.5">
                        {dirty ? (
                          <Badge dot tone="warning">
                            {t('adminv2.content.unsaved')}
                          </Badge>
                        ) : null}
                        <Badge className="font-mono tracking-wide uppercase">{section.type}</Badge>
                        {doc ? <RevisionsButton kind="pageContent" id={doc.id} size="xs" /> : null}
                      </span>
                    </div>
                    {!section.labelKey ? <p className="text-xs text-ink-muted">{t('adminv2.content.pages.otherSectionHint')}</p> : null}

                    {section.type === 'text' ? (
                      <Input id={inputId} value={value} onChange={(e) => onValue(e.target.value)} placeholder={t('admin.pages.sectionPlaceholder')} />
                    ) : section.type === 'richtext' ? (
                      <>
                        <RichTextEditor key={`${inputId}-${version}`} label={label} content={value} onChange={onValue} />
                        <p className="text-xs text-ink-muted">{t('adminv2.content.pages.htmlSanitized')}</p>
                      </>
                    ) : (
                      <ImageUploader label={label} value={value || undefined} onChange={(url) => onValue(url ?? '')} folder={`pages/${activePage}`} />
                    )}
                    {doc?.updatedAt ? (
                      <p className="text-xs text-ink-muted">{t('adminv2.content.lastUpdated', { date: formatDateTime(doc.updatedAt, locale) })}</p>
                    ) : null}
                  </section>
                )
              })}
            </LanguageTabs>
          </PanelBody>
        </Panel>
      </div>
    </>
  )
}
