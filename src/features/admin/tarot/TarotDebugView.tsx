import 'server-only'
import { ArrowDown, ArrowUp, Briefcase, Heart, Lightbulb, Sparkles, TriangleAlert } from 'lucide-react'
import Link from 'next/link'
import type { Locale } from '@/routes/locales'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { cn } from '@/ui/cn'
import { getAdminI18n } from '../server/i18n'
import { Badge, Panel, PanelBody, PanelHeader, PageHeader } from '../ui/server'
import { TONE_SOFT, TONE_TEXT } from '../ui/tones'
import {
  INTERPRETATION_FIELDS,
  LANGUAGES,
  LANGUAGE_FLAGS,
  VARIANTS_PER_FIELD,
  cardCompleteness,
  hasVariantAt,
  missingFields,
  statusOf,
  variantText,
  type InterpretationField,
  type Suit,
} from './coverage'
import { debugHref, parseCardParam, parseLangParam } from './paths'
import { deckCards, loadAllCardTables } from './server'
import { CopyJsonButton, TarotDebugControls } from './TarotDebugControls'
import { ProgressBar, STATUS_TEXT, STATUS_TONE } from './ui'

const VARIANT_STYLES = [
  'admin.tarotDebug.styleDirect',
  'admin.tarotDebug.styleFlowing',
  'admin.tarotDebug.styleReflective',
  'admin.tarotDebug.styleMystical',
  'admin.tarotDebug.styleContemporary',
  'admin.tarotDebug.styleEmpathetic',
] as const

const FIELDS: { key: InterpretationField; labelKey: string; Icon: typeof ArrowUp }[] = [
  { key: 'upright', labelKey: 'admin.tarotDebug.fieldUpright', Icon: ArrowUp },
  { key: 'reversed', labelKey: 'admin.tarotDebug.fieldReversed', Icon: ArrowDown },
  { key: 'advice', labelKey: 'admin.tarotDebug.fieldAdvice', Icon: Lightbulb },
  { key: 'loveContext', labelKey: 'admin.tarotDebug.fieldLove', Icon: Heart },
  { key: 'careerContext', labelKey: 'admin.tarotDebug.fieldCareer', Icon: Briefcase },
  { key: 'spiritualContext', labelKey: 'admin.tarotDebug.fieldSpiritual', Icon: Sparkles },
]

const SUIT_KEYS: Record<Suit, string> = {
  major: 'admin.tarotDebug.suitMajor',
  wands: 'admin.tarotDebug.suitWands',
  cups: 'admin.tarotDebug.suitCups',
  swords: 'admin.tarotDebug.suitSwords',
  pentacles: 'admin.tarotDebug.suitPentacles',
}

/**
 * Port of v1 AdminTarotDebug: one card in one language — image, keywords, variants per field,
 * completeness and the six style columns side by side (missing variants marked "fehlt").
 * Rendered on the server; only the selected card's texts reach the browser (copy JSON).
 */
export async function TarotDebugView({ locale, card, lang }: { locale: Locale; card?: string; lang?: string }) {
  const { t } = await getAdminI18n(locale)
  const cards = deckCards()
  const cardId = parseCardParam(card, cards.length)
  const language = parseLangParam(lang, LANGUAGES)
  const tables = await loadAllCardTables()
  const selected = cards.find((c) => c.id === cardId)!
  const translation = tables[language](cardId)
  const completeness = cardCompleteness(translation)
  const missing = missingFields(translation)
  const perLanguage = LANGUAGES.map((l) => ({ lang: l, ...cardCompleteness(tables[l](cardId)) }))
  const status = statusOf(completeness.percentage)
  const cardName = translation.name || selected.name

  return (
    <>
      <PageHeader
        title={t('admin.tarotDebug.title')}
        description={t('admin.tarotDebug.description')}
        actions={<CopyJsonButton data={{ cardId, cardName: selected.name, language, translation }} />}
      />

      <div className="flex flex-col gap-6">
        <Panel>
          <div className="p-3 sm:p-4">
            <TarotDebugControls cards={cards} cardId={cardId} lang={language} />
          </div>
        </Panel>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
          {/* Card profile: art on an aurora well, identity, completeness and the six field meters. */}
          <Panel className="overflow-hidden">
            <div className="grid md:grid-cols-[15rem_minmax(0,1fr)]">
              <div className="relative isolate flex items-center justify-center overflow-hidden border-b border-line bg-surface-sunken/60 px-8 py-8 md:border-r md:border-b-0">
                <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-10 -z-10 opacity-70 blur-2xl" />
                <div className="w-32 md:w-40">
                  <TarotCardImage cardId={cardId} alt={cardName} sizes="160px" />
                </div>
              </div>
              <div className="flex min-w-0 flex-col gap-5 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[0.68rem] font-bold tracking-[0.16em] text-accent uppercase">
                      {selected.suit === 'major'
                        ? t('admin.tarotDebug.suitMajor')
                        : `${t('admin.tarotDebug.minorArcana')} • ${t(SUIT_KEYS[selected.suit])}`}
                    </p>
                    <h2 className="mt-1.5 text-[1.9rem] leading-tight text-ink">{cardName}</h2>
                    <p className="mt-1 text-xs font-semibold text-ink-muted">
                      #{cardId} · <span aria-hidden>{LANGUAGE_FLAGS[language]}</span> {language.toUpperCase()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[0.75rem] font-semibold text-ink-muted">{t('admin.tarotDebug.completeness')}</p>
                    <p className={cn('font-serif text-[2.4rem] leading-none font-[450] tracking-[-0.02em] tabular-nums', STATUS_TEXT[status])}>
                      {completeness.percentage}%
                    </p>
                    <p className="mt-1 text-xs text-ink-muted tabular-nums">
                      {completeness.total} / {completeness.max} {t('admin.tarotDebug.variants')}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 font-sans text-[0.75rem] font-bold tracking-[0.08em] text-ink-muted uppercase">
                    {t('admin.tarotDebug.keywords')}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {translation.keywords.length ? (
                      translation.keywords.map((keyword, i) => (
                        <span
                          key={i}
                          className="inline-flex h-7 items-center rounded-md bg-surface-raised px-3 text-xs font-semibold text-ink ring-1 ring-line"
                        >
                          {keyword}
                        </span>
                      ))
                    ) : (
                      <Badge tone="danger">{t('admin.tarotDebug.missing')}</Badge>
                    )}
                  </div>
                </div>

                <ul className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 2xl:grid-cols-3">
                  {FIELDS.map(({ key, labelKey, Icon }) => {
                    const count = completeness.fieldCounts[key]
                    const pct = (count / VARIANTS_PER_FIELD) * 100
                    return (
                      <li key={key} className="rounded-2xl bg-surface-sunken/50 p-3 ring-1 ring-line">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-2 text-[0.78rem] font-semibold text-ink">
                            <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
                              <Icon className="size-3.5" />
                            </span>
                            <span className="truncate">{t(labelKey)}</span>
                          </span>
                          <span className="shrink-0 text-xs font-bold text-ink-muted tabular-nums">
                            {count}/{VARIANTS_PER_FIELD}
                          </span>
                        </div>
                        <ProgressBar value={pct} label={t(labelKey)} tone={statusOf(pct)} className="h-1.5" />
                      </li>
                    )
                  })}
                </ul>
                {missing.length ? (
                  <p className={cn('flex items-start gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-medium ring-1 ring-inset', TONE_SOFT.danger)}>
                    <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                    <span>
                      {t('adminv2.tarot.debug.missingFields')}: {missing.map((f) => t(FIELDS.find((x) => x.key === f)!.labelKey)).join(', ')}
                    </span>
                  </p>
                ) : null}
              </div>
            </div>
          </Panel>

          {/* Coverage sidebar: this language in detail, then every language as a link list. */}
          <Panel className="h-fit xl:sticky xl:top-24">
            <PanelHeader title={t('admin.tarotDebug.coverageTitle')} description={t('admin.tarotDebug.coverageDescription')} />
            <PanelBody className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-[0.8125rem]">
                  <span className="text-ink-muted">
                    {INTERPRETATION_FIELDS.length} {t('admin.tarotDebug.fields')} × {VARIANTS_PER_FIELD} {t('admin.tarotDebug.variants')}
                  </span>
                  <span className="font-bold text-ink tabular-nums">
                    {completeness.total}/{completeness.max}
                  </span>
                </div>
                <ProgressBar value={completeness.percentage} label={t('admin.tarotDebug.coverageTitle')} tone={status} />
                <p className="text-xs text-ink-muted">
                  {t('admin.common.language')}: <span aria-hidden>{LANGUAGE_FLAGS[language]}</span> {language.toUpperCase()}
                </p>
              </div>
              <div>
                <h3 className="mb-2 font-sans text-[0.75rem] font-bold tracking-[0.08em] text-ink-muted uppercase">
                  {t('adminv2.tarot.debug.allLanguages')}
                </h3>
                <ul className="flex flex-col gap-1">
                  {perLanguage.map((p) => {
                    const current = p.lang === language
                    return (
                      <li key={p.lang}>
                        <Link
                          href={debugHref(cardId, p.lang)}
                          scroll={false}
                          aria-current={current ? 'page' : undefined}
                          className={cn(
                            'flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.8125rem] font-semibold text-ink no-underline ring-1 transition sm:min-h-10 focus-visible:outline-2',
                            current ? 'bg-accent-soft ring-accent/30' : 'ring-transparent hover:bg-ink/[0.04]',
                          )}
                        >
                          <span aria-hidden>{LANGUAGE_FLAGS[p.lang]}</span>
                          <span className="w-7">{p.lang.toUpperCase()}</span>
                          <ProgressBar
                            value={p.percentage}
                            label={`${p.lang.toUpperCase()} ${t('admin.tarotDebug.completeness')}`}
                            tone={statusOf(p.percentage)}
                            className="h-1.5 flex-1"
                          />
                          <Badge tone={STATUS_TONE[statusOf(p.percentage)]} className="min-w-12 justify-center tabular-nums">
                            {p.percentage}%
                          </Badge>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </PanelBody>
          </Panel>
        </div>

        <section aria-labelledby="debug-styles" className="flex flex-col gap-4">
          <div className="border-b border-line pb-3">
            <h2 id="debug-styles" className="text-[1.45rem] leading-tight text-ink sm:text-[1.6rem]">
              {t('admin.tarotDebug.stylesTitle')}
            </h2>
            <p className="mt-1 text-[0.84rem] text-ink-muted">{t('admin.tarotDebug.stylesDescription')}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {VARIANT_STYLES.map((nameKey, index) => (
              <Panel key={nameKey} className="flex h-full flex-col overflow-hidden">
                <div className="flex items-center gap-2.5 border-b border-line bg-surface-sunken/40 px-4 py-3">
                  <span
                    className="grid size-7 shrink-0 place-items-center rounded-lg bg-[linear-gradient(135deg,var(--color-uv-400),var(--color-uv-700))] text-[0.72rem] font-bold text-white tabular-nums"
                    aria-hidden
                  >
                    {index + 1}
                  </span>
                  <h3 className="font-sans text-sm font-bold text-ink">
                    <span className="sr-only">{index + 1}. </span>
                    {t(nameKey)}
                  </h3>
                </div>
                <div className="flex flex-col divide-y divide-line">
                  {FIELDS.map(({ key, labelKey, Icon }) => {
                    const value = translation[key]
                    const has = hasVariantAt(value, index)
                    return (
                      <div key={key} className="flex flex-col gap-1.5 px-4 py-3.5">
                        <h4 className="flex flex-wrap items-center gap-2 text-[0.75rem] font-bold tracking-[0.04em] text-ink-muted uppercase">
                          <Icon className="size-3.5" aria-hidden />
                          {t(labelKey)}
                          {!has ? <Badge tone="warning">{t('admin.tarotDebug.missing')}</Badge> : null}
                        </h4>
                        <p className={cn('text-[0.84rem] leading-relaxed', has ? 'text-ink' : cn('italic', TONE_TEXT.neutral))}>
                          {variantText(value, index)}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </Panel>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
