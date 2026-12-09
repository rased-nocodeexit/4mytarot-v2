'use client'

/**
 * The 12 × 12 compatibility table under the comparison tool (matrix.ts). Rows and columns
 * are the twelve signs; each cell shows the band as colour + icon + score, and a button that
 * opens the pair in the tool above (the diagonal is only shown: the tool compares two
 * different signs). The sign column stays put while the table scrolls sideways inside its
 * own box, so a 360 px phone never scrolls the page. Below it: how the bands are derived.
 */
import { useId } from 'react'
import { Heart, Zap, type LucideIcon } from 'lucide-react'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { GLYPH_CLASS, cardClass, textGlyph } from '../lumen'
import { WESTERN_TINTS, scoreTone } from '../zodiac/tints'
import { RATINGS, RATING_MIN, compatibilityMatrix, type CompatRating } from './matrix'

const MATRIX = compatibilityMatrix()

const RATING_STYLE: Record<CompatRating, { icon: LucideIcon; filled: boolean; tone: ReturnType<typeof scoreTone> }> = {
  veryGood: { icon: Heart, filled: true, tone: scoreTone(RATING_MIN.veryGood) },
  good: { icon: Heart, filled: false, tone: scoreTone(RATING_MIN.good) },
  // The ember tone of the sign pages' "challenging" group, so the three bands differ in hue too.
  challenging: { icon: Zap, filled: false, tone: scoreTone(0) },
}

function RatingIcon({ rating, className }: { rating: CompatRating; className?: string }) {
  const { icon: Icon, filled } = RATING_STYLE[rating]
  return <Icon aria-hidden className={cn('shrink-0', filled && 'fill-current', className)} strokeWidth={2.25} />
}

export function CompatibilityTable({ onSelect }: { onSelect: (sign1: string, sign2: string) => void }) {
  const { t } = useI18n()
  const id = useId()
  const titleId = `${id}-title`
  const captionId = `${id}-caption`
  const name = (key: string) => t(`zodiac.${key}`)
  const ratingLabel = (r: CompatRating) => t(`zodiacComparison.table.rating.${r}`)
  const range: Record<CompatRating, string> = {
    veryGood: t('zodiacComparison.table.range.veryGood', { min: RATING_MIN.veryGood }),
    good: t('zodiacComparison.table.range.good', { min: RATING_MIN.good, max: RATING_MIN.veryGood - 1 }),
    challenging: t('zodiacComparison.table.range.challenging', { max: RATING_MIN.good }),
  }

  return (
    <section aria-labelledby={titleId} className="mt-14">
      <h2 id={titleId} className="mb-3 scroll-mt-28 hyphens-auto text-[1.6rem] font-[450] leading-[1.1] tracking-[-0.015em] text-ink sm:text-[1.95rem]">
        {t('zodiacComparison.table.title')}
      </h2>
      <p className="max-w-[68ch] leading-relaxed text-ink-muted">{t('zodiacComparison.table.intro')}</p>

      <ul aria-label={t('zodiacComparison.table.legend')} className="mt-5 flex flex-wrap gap-2">
        {RATINGS.map((r) => (
          <li key={r} className={cn('inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm ring-1 ring-line', RATING_STYLE[r].tone.soft)}>
            <RatingIcon rating={r} className={cn('size-4', RATING_STYLE[r].tone.text)} />
            <span className="font-bold text-ink">{ratingLabel(r)}</span>
            <span className="tabular-nums text-ink-muted">{range[r]}</span>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-sm text-ink-muted lg:hidden">{t('zodiacComparison.table.scrollHint')}</p>

      <div role="region" aria-labelledby={captionId} className={cn(cardClass, 'relative mt-3 max-w-full overflow-x-auto overscroll-x-contain lg:mt-5')}>
        <table className="w-full min-w-max border-separate border-spacing-0 text-sm">
          <caption id={captionId} className="sr-only">
            {t('zodiacComparison.table.caption')}
          </caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-20 bg-surface-raised p-2">
                <span className="sr-only">{t('zodiacComparison.table.signs')}</span>
              </th>
              {ZODIAC_SIGNS.map((s) => (
                <th key={s.key} scope="col" className="w-[4.5rem] min-w-[4.5rem] border-b border-line px-1 pb-2 pt-3 align-bottom font-semibold">
                  <span aria-hidden className={cn(GLYPH_CLASS, 'block text-xl leading-none', WESTERN_TINTS[s.element].text)}>
                    {textGlyph(s.symbol)}
                  </span>
                  <span className="mt-1 block break-words text-[0.7rem] leading-tight text-ink-muted">{name(s.key)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ZODIAC_SIGNS.map((row) => (
              <tr key={row.key}>
                <th
                  scope="row"
                  className="sticky left-0 z-10 w-px border-r border-line bg-surface-raised py-1 pl-3 pr-2.5 text-left font-semibold shadow-[6px_0_8px_-6px_rgb(0_0_0/0.35)] sm:pl-4"
                >
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <span aria-hidden className={cn(GLYPH_CLASS, 'w-5 text-center text-lg leading-none', WESTERN_TINTS[row.element].text)}>
                      {textGlyph(row.symbol)}
                    </span>
                    <span className="text-[0.82rem] text-ink sm:text-sm">{name(row.key)}</span>
                  </span>
                </th>
                {ZODIAC_SIGNS.map((col) => {
                  const cell = MATRIX[row.key][col.key]
                  const { tone } = RATING_STYLE[cell.rating]
                  const vars = { first: name(row.key), second: name(col.key), rating: ratingLabel(cell.rating), score: cell.score }
                  const face = (
                    <>
                      <RatingIcon rating={cell.rating} className="size-3.5" />
                      <span className="tabular-nums">{cell.score}</span>
                    </>
                  )
                  const box = cn('flex h-11 w-full items-center justify-center gap-1 rounded-xl text-xs font-bold ring-1 ring-inset ring-line', tone.soft, tone.text)
                  return (
                    <td key={col.key} className="p-0.5">
                      {row.key === col.key ? (
                        <span className={cn(box, 'opacity-80')}>
                          {face}
                          <span className="sr-only">{t('zodiacComparison.table.sameSign', vars)}</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelect(row.key, col.key)}
                          aria-label={t('zodiacComparison.table.cell', vars)}
                          className={cn(box, 'cursor-pointer transition hover:ring-2 hover:ring-accent focus-visible:ring-2 focus-visible:ring-accent')}
                        >
                          {face}
                        </button>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 max-w-[68ch] space-y-3 leading-relaxed text-ink-muted">
        <h3 className="text-[1.25rem] font-[450] leading-tight text-ink sm:text-[1.4rem]">{t('zodiacComparison.table.howTitle')}</h3>
        <p>{t('zodiacComparison.table.how1')}</p>
        <p>{t('zodiacComparison.table.how2')}</p>
        <p>{t('zodiacComparison.table.how3', { veryGood: RATING_MIN.veryGood, good: RATING_MIN.good })}</p>
        <p className="text-ink">{t('zodiacComparison.table.note')}</p>
      </div>
    </section>
  )
}
