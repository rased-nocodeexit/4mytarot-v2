import { HelpCircle, Link2, MapPin, XCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { looksGerman } from '@core/utils/looksGerman'
import { getCardLinkIndex, loadCards } from '@/features/cards/server'
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { cn } from '@/ui/cn'
import { h3Class, tintClass } from '@/ui/page'
import type { CardCombination } from './data'
import { ArtRow, IconTile, PANEL } from './ui'

/**
 * The card article's extra modules (v1 SeoArticleModules): reflection questions, what the
 * card does not mean, typical life situations and card combinations. Outside German, a
 * list the generator wrote in German is dropped (same rule as the article text).
 */
interface ModuleLists {
  locale: Locale
  reflectionQuestions: string[]
  notMeanings: string[]
  lifeSituations: string[]
  cardCombinations: CardCombination[]
}

/** The module lists that are shown in this language (outside German, German lists are dropped). */
function visibleLists({ locale, reflectionQuestions, notMeanings, lifeSituations, cardCombinations }: ModuleLists) {
  const inLanguage = <T,>(list: T[], text: (l: T[]) => string): T[] => (list.length && (locale === 'de' || !looksGerman(text(list))) ? list : [])
  return {
    questions: inLanguage(reflectionQuestions, (l) => l.join(' ')),
    not: inLanguage(notMeanings, (l) => l.join(' ')),
    situations: inLanguage(lifeSituations, (l) => l.join(' ')),
    combos: inLanguage(cardCombinations, (l) => l.map((c) => c.description).join(' ')),
  }
}

/** Section ids of the modules, for jump links. */
export const MODULE_IDS = { questions: 'reflection-questions', not: 'not-meanings', situations: 'life-situations', combos: 'card-combinations' } as const

/** The visible modules' ids and headings, in page order (jump chips / table of contents). */
export async function articleModuleHeadings(lists: ModuleLists): Promise<{ id: string; label: string }[]> {
  const v = visibleLists(lists)
  const { t } = await getTranslator(lists.locale)
  return [
    v.questions.length && { id: MODULE_IDS.questions, label: t('seoArticle.reflectionQuestions') },
    v.not.length && { id: MODULE_IDS.not, label: t('seoArticle.notMeanings') },
    v.situations.length && { id: MODULE_IDS.situations, label: t('seoArticle.lifeSituations') },
    v.combos.length && { id: MODULE_IDS.combos, label: t('seoArticle.cardCombinations') },
  ].filter(Boolean) as { id: string; label: string }[]
}

export async function ArticleModules(props: ModuleLists) {
  const { locale } = props
  const { questions, not, situations, combos } = visibleLists(props)
  if (!questions.length && !not.length && !situations.length && !combos.length) return null

  const [{ t }, index, cards] = await Promise.all([getTranslator(locale), getCardLinkIndex(locale), loadCards(locale)])
  // The stored cardName is often German ("Der Tod" on a French page); the card tables are right.
  const comboName = (c: CardCombination) => cards.name(c.cardId) || c.cardName
  // Real DB slugs, falling back to the lexicon hub.
  const lexiconHref = (cardId: number) => index.lexicon.get(cardId)?.href ?? href(locale, { key: 'lexicon' })

  return (
    <div className="mt-14 space-y-4">
      {questions.length || not.length ? (
        <div className={cn('grid gap-4', questions.length && not.length && 'xl:grid-cols-2')}>
          {questions.length ? (
            <section id={MODULE_IDS.questions} className={cn(PANEL, 'scroll-mt-28')}>
              <ModuleHeading icon={<HelpCircle />}>{t('seoArticle.reflectionQuestions')}</ModuleHeading>
              <ol className="divide-y divide-line">
                {questions.map((q, i) => (
                  <li key={q} className="flex gap-4 py-3.5 first:pt-0 last:pb-0">
                    <span aria-hidden className="w-7 shrink-0 pt-0.5 font-serif text-lg leading-none text-accent tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="leading-relaxed text-ink/90">{q}</span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {not.length ? (
            <section
              id={MODULE_IDS.not}
              className="scroll-mt-28 rounded-3xl bg-[hsl(40_100%_96%)] p-6 ring-1 ring-[hsl(40_80%_82%)] dark:bg-sun-500/[0.07] dark:ring-sun-500/20 sm:p-8"
            >
              <ModuleHeading icon={<XCircle />} tone="warm">
                {t('seoArticle.notMeanings')}
              </ModuleHeading>
              <ul className="space-y-3.5">
                {not.map((m) => (
                  <li key={m} className="flex gap-3.5">
                    <span
                      className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-surface-raised text-xs font-bold text-[hsl(30_80%_30%)] ring-1 ring-[hsl(40_80%_82%)] dark:bg-sun-500/15 dark:text-sun-300 dark:ring-sun-500/20"
                      aria-hidden
                    >
                      ✕
                    </span>
                    <span className="leading-relaxed text-ink/90">{m}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}

      {situations.length ? (
        <section id={MODULE_IDS.situations} className={cn(tintClass, 'scroll-mt-28 p-6 sm:p-8')}>
          <ModuleHeading icon={<MapPin />} tileClassName="bg-surface-raised">
            {t('seoArticle.lifeSituations')}
          </ModuleHeading>
          <ul className="grid gap-3 sm:grid-cols-2">
            {situations.map((s) => (
              <li key={s} className="flex gap-3 rounded-3xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-highlight" aria-hidden />
                <span className="leading-relaxed text-ink/90">{s}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {combos.length ? (
        <section id={MODULE_IDS.combos} className={cn(PANEL, 'scroll-mt-28')}>
          <ModuleHeading icon={<Link2 />}>{t('seoArticle.cardCombinations')}</ModuleHeading>
          <ul className="grid gap-3 sm:grid-cols-2">
            {combos.map((combo) => (
              <li key={combo.cardId}>
                <ArtRow
                  href={lexiconHref(combo.cardId)}
                  cardId={combo.cardId}
                  alt={comboName(combo)}
                  title={comboName(combo)}
                  titleAs="h3"
                  text={combo.description}
                  className="bg-surface-sunken/60 shadow-none"
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}

function ModuleHeading({
  icon,
  tone = 'accent',
  tileClassName,
  children,
}: {
  icon: ReactNode
  tone?: 'accent' | 'warm'
  tileClassName?: string
  children: ReactNode
}) {
  return (
    <div className="mb-6 flex items-center gap-3.5">
      <IconTile tone={tone} className={tileClassName}>
        {icon}
      </IconTile>
      <h2 className={cn(h3Class, 'text-[1.5rem] sm:text-[1.75rem]')}>{children}</h2>
    </div>
  )
}
