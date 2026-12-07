'use client'

import { AlertTriangle, Check, Code2, Copy, Download, FileCode2, Gauge, Info, Layers, Play, Square } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { Button, Field, Select } from '../ui/controls'
import { Alert, EmptyState, Panel, PanelBody, PanelHeader, PageHeader, StatCard } from '../ui/server'
import { toast } from '../ui/toast'
import { useErrorMessage } from '../ui/useAdminAction'
import { generateTarotVariants } from './actions'
import { ProgressBar } from './ui'
import {
  DECK_SIZE,
  DELAY_BETWEEN_CARDS_MS,
  buildCodeOutput,
  estimatedMinutes,
  outputFileName,
  progressPercent,
  type VariantLanguage,
  type VariantResult,
} from './variantPrompts'

interface Progress {
  total: number
  completed: number
  current: string
  errors: string[]
}

/** Codes after which the remaining cards would fail the same way: stop the run. */
const FATAL = new Set(['ai_unavailable', 'unauthorized', 'forbidden', 'mfa_required'])

/**
 * Port of v1 AdminTarotVariants + useTarotVariantGenerator: generates the style variants of all
 * cards (or a range) card by card through a server action and shows the translation-table code
 * for copy / download.
 */
export function TarotVariantsGenerator({
  cards,
  names,
}: {
  /** German deck names for the range selects. */
  cards: { id: number; name: string }[]
  /** Card names of the source table per language (progress label, v1). */
  names: Record<VariantLanguage, string[]>
}) {
  const { t } = useI18n()
  const errorMessage = useErrorMessage()
  const [language, setLanguage] = useState<VariantLanguage>('de')
  const [from, setFrom] = useState(0)
  const [to, setTo] = useState(DECK_SIZE - 1)
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState<Progress>({ total: DECK_SIZE, completed: 0, current: '', errors: [] })
  const [output, setOutput] = useState('')
  const [outputLanguage, setOutputLanguage] = useState<VariantLanguage>('de')
  const [copied, setCopied] = useState(false)
  const cancelled = useRef(false)
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      cancelled.current = true
      if (copiedTimer.current) clearTimeout(copiedTimer.current)
    },
    [],
  )

  const LANGUAGE_OPTIONS: { value: VariantLanguage; label: string; description: string }[] = [
    { value: 'de', label: t('admin.tarotVariants.languageDe'), description: t('admin.tarotVariants.languageDeDescription') },
    { value: 'tr', label: t('admin.tarotVariants.languageTr'), description: t('admin.tarotVariants.languageTrDescription') },
  ]
  const selectedLangInfo = LANGUAGE_OPTIONS.find((l) => l.value === language)
  const isFullDeck = from === 0 && to === DECK_SIZE - 1

  async function handleGenerate() {
    const start = Math.min(from, to)
    const end = Math.max(from, to)
    const total = end - start + 1
    cancelled.current = false
    setIsGenerating(true)
    setOutput('')
    setProgress({ total, completed: 0, current: '', errors: [] })

    const results: VariantResult[] = []
    const errors: string[] = []
    let aborted: string | null = null

    for (let cardId = start; cardId <= end; cardId++) {
      if (cancelled.current) break
      const cardName = names[language][cardId] || `Karte ${cardId}`
      setProgress((p) => ({ ...p, current: cardName, completed: cardId - start }))

      let result: Awaited<ReturnType<typeof generateTarotVariants>>
      try {
        result = await generateTarotVariants({ cardId, language })
      } catch {
        result = { ok: false, error: 'network' }
      }
      if (result.ok) {
        results.push(result.data)
      } else {
        errors.push(`${cardId}. ${cardName}: ${errorMessage(result.error)}`)
        if (FATAL.has(result.error)) aborted = result.error
      }
      setProgress((p) => ({ ...p, completed: cardId - start + 1, errors: [...errors] }))
      if (aborted) break
      // v1: small delay between cards to avoid rate limiting
      if (cardId < end && !cancelled.current) await new Promise((resolve) => setTimeout(resolve, DELAY_BETWEEN_CARDS_MS))
    }

    setIsGenerating(false)
    if (aborted) toast.error(t('admin.common.error'), errorMessage(aborted))
    else if (cancelled.current) toast.info(t('adminv2.tarot.variants.stopped'))
    if (results.length > 0) {
      setOutput(buildCodeOutput(results, language))
      setOutputLanguage(language)
      toast.success(
        language === 'tr' ? t('admin.tarotVariants.generationFinished') : t('admin.tarotVariants.generationCompleted'),
        `${results.length} ${t('admin.tarotVariants.cardsGenerated')}, ${errors.length} ${t('admin.tarotVariants.errors')}`,
      )
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(output)
    } catch {
      toast.error(t('admin.common.error'))
      return
    }
    setCopied(true)
    toast.success(t('admin.common.copied'))
    if (copiedTimer.current) clearTimeout(copiedTimer.current)
    copiedTimer.current = setTimeout(() => setCopied(false), 2000)
  }

  function handleDownload() {
    const url = URL.createObjectURL(new Blob([output], { type: 'text/typescript;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = outputFileName(outputLanguage)
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  const percent = progressPercent(progress.completed, progress.total)
  const minutes = estimatedMinutes(progress.total, progress.completed)
  const lang = language.toUpperCase()

  const copyButton = (size: 'sm' | 'md') => (
    <Button variant="outline" size={size} onClick={handleCopy}>
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {copied ? t('admin.common.copied') : t('admin.common.copy')}
    </Button>
  )

  return (
    <>
      <PageHeader
        title={t('admin.tarotVariants.title')}
        description={t('admin.tarotVariants.description')}
        actions={
          <>
            {isGenerating ? (
              <Button variant="outline" onClick={() => (cancelled.current = true)}>
                <Square aria-hidden /> {t('adminv2.tarot.variants.stop')}
              </Button>
            ) : null}
            <Button variant="primary" onClick={handleGenerate} loading={isGenerating}>
              {isGenerating ? null : <Play aria-hidden />}
              {isGenerating
                ? `${t('admin.common.generating')} (${lang})`
                : isFullDeck
                  ? `${t('admin.tarotVariants.generateAllCards')} (${lang})`
                  : `${t('adminv2.tarot.variants.generateRange', { from: Math.min(from, to), to: Math.max(from, to) })} (${lang})`}
            </Button>
            {output ? copyButton('md') : null}
            {output ? (
              <Button variant="outline" onClick={handleDownload}>
                <Download aria-hidden /> {t('admin.common.download')}
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[21rem_minmax(0,1fr)]">
        {/* Settings rail: language + range, sticky beside the run / output canvas. */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-24">
          <Panel>
            <PanelHeader title={t('admin.tarotVariants.generatorTitle')} description={t('admin.tarotVariants.generatorDescription')} />
            <PanelBody className="flex flex-col gap-4">
              <Field label={t('admin.tarotVariants.targetLanguage')} hint={selectedLangInfo?.description}>
                <Select value={language} onChange={(e) => setLanguage(e.target.value as VariantLanguage)} disabled={isGenerating}>
                  {LANGUAGE_OPTIONS.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label} ({l.value.toUpperCase()})
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid gap-4 rounded-2xl bg-surface-sunken/50 p-3 ring-1 ring-line">
                <Field label={t('adminv2.tarot.variants.from')}>
                  <Select value={from} onChange={(e) => setFrom(Number(e.target.value))} disabled={isGenerating}>
                    {cards.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.id}. {c.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={t('adminv2.tarot.variants.to')} hint={t('adminv2.tarot.variants.rangeHint')}>
                  <Select value={to} onChange={(e) => setTo(Number(e.target.value))} disabled={isGenerating}>
                    {cards.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.id}. {c.name}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
            </PanelBody>
          </Panel>

          {language === 'tr' && !isGenerating && !output ? (
            <Alert
              tone="warning"
              title={
                <span className="inline-flex items-center gap-2">
                  <Info className="size-4" aria-hidden />
                  {t('admin.tarotVariants.turkishInfoTitle')}
                </span>
              }
            >
              <p>{t('admin.tarotVariants.turkishInfoIntro')}</p>
              <ul className="mt-1 ml-4 list-disc space-y-0.5">
                <li>{t('admin.tarotVariants.turkishInfoItem1')}</li>
                <li>{t('admin.tarotVariants.turkishInfoItem2')}</li>
                <li>{t('admin.tarotVariants.turkishInfoItem3')}</li>
                <li>{t('admin.tarotVariants.turkishInfoItem4')}</li>
              </ul>
            </Alert>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          {isGenerating ? (
            <Panel aria-live="polite">
              <div className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0 [&>*]:rounded-none [&>*]:shadow-none [&>*]:ring-0">
                <StatCard
                  label={t('admin.tarotVariants.progress')}
                  value={`${Math.round(percent)}%`}
                  icon={<Gauge />}
                  tone="accent"
                  hint={`${progress.completed} / ${progress.total} ${t('admin.tarotVariants.cards')}`}
                />
                <StatCard
                  label={t('admin.tarotVariants.currentCard')}
                  value={<span className="text-xl">{progress.current || '—'}</span>}
                  icon={<Layers />}
                  tone="info"
                  hint={`~${minutes} ${t('admin.tarotVariants.minutesEstimated')}`}
                />
                <StatCard
                  label={t('admin.common.error')}
                  value={progress.errors.length}
                  icon={<AlertTriangle />}
                  tone={progress.errors.length > 0 ? 'danger' : 'success'}
                  hint={t('admin.tarotVariants.duringGeneration')}
                />
              </div>
              <div className="flex flex-col gap-2 border-t border-line p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[0.8125rem]">
                  <span className="text-ink-muted">
                    {progress.current} ({progress.completed}/{progress.total})
                  </span>
                  <span className="font-bold text-ink tabular-nums">{Math.round(percent)}%</span>
                </div>
                <ProgressBar value={percent} label={t('admin.tarotVariants.progress')} />
                <p className="text-xs text-ink-muted">
                  {t('admin.tarotVariants.estimatedTime')}: ~{minutes} {t('admin.tarotVariants.minutes')}
                </p>
              </div>
            </Panel>
          ) : null}

          {progress.errors.length > 0 ? (
            <Alert tone="danger" title={`${progress.errors.length} ${t('admin.tarotVariants.errors')}`}>
              <ul className="flex flex-col gap-1 text-xs">
                {progress.errors.slice(0, 5).map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
                {progress.errors.length > 5 ? (
                  <li>
                    +{progress.errors.length - 5} {t('admin.tarotVariants.moreErrors')}
                  </li>
                ) : null}
              </ul>
            </Alert>
          ) : null}

          {output ? (
            <Panel className="overflow-hidden">
              <PanelHeader
                title={`${t('admin.tarotVariants.generatedCode')} (${outputLanguage.toUpperCase()})`}
                description={`${t('admin.tarotVariants.generatedCodeDescription')} src/data/tarotTranslations/${outputLanguage}.ts`}
                actions={copyButton('sm')}
              />
              <div className="bg-ink-950 text-white">
                <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5 text-xs font-semibold text-white/70">
                  <FileCode2 className="size-4 text-uv-300" aria-hidden />
                  <span className="font-mono">{outputFileName(outputLanguage)}</span>
                </div>
                <pre
                  tabIndex={0}
                  aria-label={t('admin.tarotVariants.generatedCode')}
                  className="max-h-[600px] overflow-auto p-4 font-mono text-xs leading-relaxed text-white/85 focus-visible:outline-2 focus-visible:-outline-offset-2"
                >
                  {output}
                </pre>
              </div>
            </Panel>
          ) : !isGenerating ? (
            <Panel>
              <EmptyState icon={<Code2 />} title={t('admin.tarotVariants.emptyTitle')} description={t('admin.tarotVariants.emptyDescription')} />
            </Panel>
          ) : null}
        </div>
      </div>
    </>
  )
}
