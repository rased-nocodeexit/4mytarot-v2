/**
 * Server UI of the Chinese horoscope 2027 (Year of the Fire Goat), all languages: the hub's
 * New Year section, the year table 1930–2031 (each row an anchor in the page's language,
 * #jahr-1979, #year-1979, #ano-1979 …) and the 2027 section of each animal page. Texts:
 * @core/data/chineseHoroscope2027; dates: @core/data/chineseNewYear.
 */
import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight, Briefcase, Flame, Heart, Leaf, Sparkles, Users } from 'lucide-react'
import type { Chinese2027Texts } from '@core/data/chineseHoroscope2027'
import { chineseYearTable } from '@core/data/chineseNewYear'
import { getChineseZodiacSign, type ChineseElement } from '@core/data/chineseZodiacSigns'
import type { ChineseSign } from '@/routes/astro'
import { cn } from '@/ui/cn'
import { PageSection, SectionTitle } from '@/ui/page'
import { IconTile, SignBadge, cardClass, labelCapsClass, type IconTone } from '../lumen'
import { CHINESE_TINTS } from './tints'

const prose = 'max-w-[68ch] text-[1.05rem] leading-[1.8] text-ink/90 sm:text-[1.1rem]'

/** Hub: "Chinese New Year 2027: date and animal" with key facts and the twelve relations. */
export function NewYear2027Section({
  texts,
  names,
  signHref,
}: {
  texts: Chinese2027Texts
  names: Record<string, string>
  signHref: (sign: string) => string
}) {
  const goatYears = chineseYearTable().filter((r) => r.sign === 'goat')
  return (
    <PageSection id={texts.anchors.newYear} title={texts.newYearTitle}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <div className="space-y-5">
          {texts.newYear.map((p) => (
            <p key={p} className={prose}>
              {p}
            </p>
          ))}
        </div>
        <dl className={cn(cardClass, 'h-fit divide-y divide-line px-5 sm:px-6')}>
          {texts.newYearFacts.map((f) => (
            <div key={f.label} className="grid gap-0.5 py-3.5">
              <dt className={labelCapsClass}>{f.label}</dt>
              <dd className="font-semibold text-ink">{f.value}</dd>
            </div>
          ))}
          <div className="grid gap-1.5 py-3.5">
            <dt className={labelCapsClass}>{texts.labels.goatYears}</dt>
            <dd className="flex flex-wrap gap-x-3 gap-y-1">
              {goatYears.map((r) => (
                <a key={r.year} href={`#${texts.anchors.year(r.year)}`} className="font-semibold tabular-nums text-accent underline-offset-4 hover:underline">
                  {r.year}
                </a>
              ))}
            </dd>
          </div>
        </dl>
      </div>

      <h3 className="mb-5 mt-12 hyphens-auto text-[1.45rem] leading-tight tracking-[-0.01em] text-ink sm:text-[1.65rem]">{texts.relationsTitle}</h3>
      <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(texts.animals).map(([key, a]) => {
          const sign = getChineseZodiacSign(key)!
          return (
            <li key={key}>
              <Link
                href={`${signHref(key)}#${texts.anchors.animal}`}
                className={cn(cardClass, 'group flex h-full items-center gap-3 p-3.5 no-underline transition hover:-translate-y-0.5 hover:ring-accent/40 motion-reduce:transform-none')}
              >
                <SignBadge tint={CHINESE_TINTS[sign.element]} symbol={sign.emoji} emoji size="xs" className="size-10 shrink-0 shadow-none" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{names[key]}</span>
                  <span className="block text-sm leading-snug text-ink-muted">{a.relation}</span>
                </span>
                <ArrowRight aria-hidden className="size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-ink motion-reduce:transform-none" />
              </Link>
            </li>
          )
        })}
      </ul>
    </PageSection>
  )
}

/**
 * Hub: every Chinese year from 1930 to 2031 with animal, element and first and last day. On
 * phones the last day is left out (it is the day before the next row's start).
 */
export function ChineseYearTableSection({
  texts,
  names,
  elements,
  yinYang,
  signHref,
}: {
  texts: Chinese2027Texts
  names: Record<string, string>
  elements: Record<ChineseElement, string>
  yinYang: Record<'yin' | 'yang', string>
  signHref: (sign: string) => string
}) {
  const rows = chineseYearTable()
  const l = texts.labels
  const cell = 'px-3 py-2.5 sm:px-4'
  return (
    <PageSection id={texts.anchors.table} title={texts.tableTitle} intro={<p>{texts.tableIntro}</p>}>
      <div className={cn(cardClass, 'overflow-hidden')}>
        <table className="w-full border-collapse text-left text-[0.95rem]">
          <caption className="sr-only">{texts.tableTitle}</caption>
          <thead className="bg-surface-sunken">
            <tr className={labelCapsClass}>
              <th scope="col" className={cell}>
                {l.yearHeader}
              </th>
              <th scope="col" className={cell}>
                {l.animalHeader}
              </th>
              <th scope="col" className={cn(cell, 'hidden md:table-cell')}>
                {l.elementHeader}
              </th>
              <th scope="col" className={cell}>
                {l.startHeader}
              </th>
              <th scope="col" className={cn(cell, 'hidden sm:table-cell')}>
                {l.endHeader}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => {
              const sign = getChineseZodiacSign(r.sign)!
              const tint = CHINESE_TINTS[r.element]
              return (
                <tr key={r.year} id={texts.anchors.year(r.year)} className={cn('scroll-mt-28 target:bg-accent-soft', r.year === 2027 && 'bg-accent-soft/60')}>
                  <th scope="row" className={cn(cell, 'font-serif text-[1.1rem] font-normal tabular-nums text-ink')}>
                    {r.year}
                  </th>
                  <td className={cell}>
                    <Link href={signHref(r.sign)} className="inline-flex items-center gap-2 font-semibold text-ink underline-offset-4 hover:underline">
                      <span aria-hidden>{sign.emoji}</span>
                      {names[r.sign]}
                    </Link>
                    <span className={cn('block text-sm md:hidden', tint.text)}>
                      {elements[r.element]} · {yinYang[r.yinYang]}
                    </span>
                  </td>
                  <td className={cn(cell, 'hidden md:table-cell')}>
                    <span className={cn('font-semibold', tint.text)}>{elements[r.element]}</span>
                    <span className="text-ink-muted"> · {yinYang[r.yinYang]}</span>
                  </td>
                  <td className={cn(cell, 'tabular-nums text-ink')}>
                    <time dateTime={r.start}>{texts.formatDate(r.start)}</time>
                  </td>
                  <td className={cn(cell, 'hidden tabular-nums text-ink-muted sm:table-cell')}>
                    <time dateTime={r.end}>{texts.formatDate(r.end)}</time>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </PageSection>
  )
}

function Part({ icon, tone, title, children }: { icon: ReactNode; tone: IconTone; title: string; children: string }) {
  return (
    <div className={cn(cardClass, 'p-5 sm:p-6')}>
      <h3 className="flex items-center gap-3 text-[1.3rem] leading-tight tracking-[-0.01em] text-ink sm:text-[1.4rem]">
        <IconTile tone={tone} className="size-9 rounded-xl [&_svg]:size-4">
          {icon}
        </IconTile>
        {title}
      </h3>
      <p className="mt-3 leading-[1.75] text-ink/90">{children}</p>
    </div>
  )
}

/** Animal page: "<animal> in the Year of the Fire Goat 2027". */
export function Animal2027Section({
  texts,
  animal,
  name,
  hubHref,
}: {
  texts: Chinese2027Texts
  animal: ChineseSign
  name: string
  hubHref: string
}) {
  const a = texts.animals[animal]
  const l = texts.labels
  return (
    <section id={texts.anchors.animal} aria-labelledby={`${texts.anchors.animal}-title`} className="scroll-mt-28 pb-10 sm:pb-14">
      <SectionTitle
        id={`${texts.anchors.animal}-title`}
        title={
          <span className="flex items-center gap-4">
            <IconTile tone="ember">
              <Flame aria-hidden />
            </IconTile>
            {texts.animalTitle(animal, name)}
          </span>
        }
        intro={<p className="text-base font-semibold text-accent">{a.relation}</p>}
        className="mb-6 sm:mb-8"
      />
      <p className={prose}>{a.intro}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Part icon={<Heart aria-hidden />} tone="ember" title={l.love}>
          {a.love}
        </Part>
        <Part icon={<Briefcase aria-hidden />} tone="sun" title={l.career}>
          {a.career}
        </Part>
        <Part icon={<Users aria-hidden />} tone="sky" title={l.family}>
          {a.family}
        </Part>
        <Part icon={<Leaf aria-hidden />} tone="sage" title={l.wellbeing}>
          {a.wellbeing}
        </Part>
        {a.tradition && l.tradition ? (
          <div className="sm:col-span-2">
            <Part icon={<Sparkles aria-hidden />} tone="accent" title={l.tradition}>
              {a.tradition}
            </Part>
          </div>
        ) : null}
      </div>
      <div className="mt-3 grid gap-3 rounded-3xl bg-surface-sunken p-5 ring-1 ring-line sm:grid-cols-2 sm:p-7">
        <div>
          <h3 className={labelCapsClass}>{l.mantra}</h3>
          <p className="mt-2 font-serif text-[1.35rem] leading-snug text-ink sm:text-[1.5rem]">{a.mantra}</p>
        </div>
        <div>
          <h3 className={labelCapsClass}>{l.question}</h3>
          <p className="mt-2 text-[1.05rem] leading-relaxed text-ink/90">{a.question}</p>
        </div>
      </div>
      <p className="mt-5">
        <Link href={`${hubHref}#${texts.anchors.newYear}`} className="inline-flex items-center gap-2 font-semibold text-accent underline-offset-4 hover:underline">
          {l.hubLink}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </p>
    </section>
  )
}
