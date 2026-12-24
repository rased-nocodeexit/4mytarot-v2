import Link from 'next/link'
import { ArrowRight, Calculator } from 'lucide-react'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { IconTile } from '@/features/tarot-content/ui'
import { cn } from '@/ui/cn'
import { tintClass } from '@/ui/page'
import { buttonClass } from '@/ui/primitives'
import { loadCards } from './server'

interface Copy {
  title: (card: string) => string
  text: (card: string) => string
  year: string
  birth: string
}

/**
 * On a Major Arcana lexicon entry: the card as a year card and as a birth card, with links to
 * that card's place on both calculators (SEO brief 2026-12-24, item 4: the calculators had no
 * links from the 22 card pages that are their results). In ES/IT/FR the anchors use the terms
 * people search for ("arcano del año", "arcano di nascita", "arcane de naissance").
 */
const COPY: Record<Locale, Copy> = {
  de: {
    title: (c) => `${c} als Jahres- und Geburtskarte`,
    text: (c) => `${c} ist eine der 22 Karten, die sich aus einem Geburtsdatum berechnen lassen: als Jahreskarte für ein bestimmtes Jahr oder als Geburtskarte für das ganze Leben.`,
    year: 'Jahreskarte berechnen',
    birth: 'Geburtskarte berechnen',
  },
  en: {
    title: (c) => `${c} as a year card and birth card`,
    text: (c) => `${c} is one of the 22 cards that can be calculated from a date of birth: as the year card for a given year, or as the birth card for a whole life.`,
    year: 'Calculate your year card',
    birth: 'Calculate your birth card',
  },
  es: {
    title: (c) => `${c} como arcano del año y arcano de nacimiento`,
    text: (c) => `${c} es uno de los 22 arcanos que se calculan a partir de una fecha de nacimiento: como arcano del año para un año concreto o como arcano de nacimiento para toda la vida.`,
    year: 'Calcular tu arcano del año',
    birth: 'Calcular tu arcano de nacimiento',
  },
  it: {
    title: (c) => `${c} come arcano dell’anno e arcano di nascita`,
    text: (c) => `${c} è uno dei 22 arcani che si calcolano da una data di nascita: come arcano dell’anno per un anno preciso o come arcano di nascita per tutta la vita.`,
    year: 'Calcola il tuo arcano dell’anno',
    birth: 'Calcola il tuo arcano di nascita',
  },
  fr: {
    title: (c) => `${c} comme arcane de l’année et arcane de naissance`,
    text: (c) => `${c} fait partie des 22 arcanes que l’on calcule à partir d’une date de naissance\u00a0: comme carte de l’année pour une année donnée, ou comme arcane de naissance pour toute la vie.`,
    year: 'Calculer ta carte de l’année',
    birth: 'Calculer ton arcane de naissance',
  },
  tr: {
    title: (c) => `Yıl kartı ve doğum kartı olarak ${c}`,
    text: (c) => `${c}, doğum tarihinden hesaplanabilen 22 karttan biridir: belirli bir yılın yıl kartı ya da bütün bir hayatın doğum kartı olarak.`,
    year: 'Yıl kartını hesapla',
    birth: 'Doğum kartını hesapla',
  },
}

export async function MajorCardCalculators({ locale, cardId }: { locale: Locale; cardId: number }) {
  if (cardId < 0 || cardId > 21) return null
  const cards = await loadCards(locale)
  const name = cards.name(cardId)
  const c = COPY[locale]
  return (
    <aside className={cn(tintClass, 'flex flex-col gap-4 p-5 sm:p-6')} aria-labelledby={`calculators-${cardId}`}>
      <div className="flex items-start gap-4">
        <IconTile className="bg-surface-raised">
          <Calculator />
        </IconTile>
        <div className="flex-1">
          <h2 id={`calculators-${cardId}`} className="font-serif text-xl font-[450] text-ink">
            {c.title(name)}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">{c.text(name)}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 sm:pl-14">
        <Link href={`${href(locale, { key: 'yearCard' })}#${cardId}`} className={buttonClass('secondary', 'md')}>
          {c.year} <ArrowRight className="size-4" aria-hidden />
        </Link>
        <Link href={`${href(locale, { key: 'birthCard' })}#birth-card-${cardId}`} className={buttonClass('secondary', 'md')}>
          {c.birth} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </aside>
  )
}
