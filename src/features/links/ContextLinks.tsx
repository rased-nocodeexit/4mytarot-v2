/**
 * Contextual internal links with descriptive anchors (SEO audit 2026-12-14, H1 and H2):
 *   - "free": the five pages around free tarot, each with its own intent, so they point at each
 *     other with words that say which question each answers (tarot online = the head term "free
 *     online tarot reading" with the instant draw, reading = 3 cards on your topic, first card =
 *     one card, tarot free = what is free, home = the whole site) instead of all chasing one query;
 *   - "tools": the calculators and tools that had almost no in-content links (ascendant, life
 *     path number, moon calendar of the year, yes/no tarot, birth card, year card).
 * Server-rendered, all six languages; one section per set, the current page left out.
 */
import { currentYearCardYear } from '@/features/reading/server'
import { CALENDAR_YEAR_MAX, CALENDAR_YEAR_MIN } from '@/routes/calendar'
import type { Locale } from '@/routes/locales'
import { href, hrefOrNull, type Route } from '@/routes/registry'
import { latestYearlyHoroscopeYear } from '@/routes/yearly'
import { PageSection } from '@/ui/page'
import { ButtonLink, LinkGrid } from '@/ui/primitives'

export type FreeKey = 'home' | 'reading' | 'firstCard' | 'tarotOnline' | 'tarotFree'
export type ToolKey = 'ascendant' | 'lifePath' | 'moonYear' | 'yesNo' | 'birthCard' | 'yearCard'

type Entry = [anchor: string, description: string]

interface Copy {
  freeTitle: string
  free: Record<FreeKey, Entry>
  toolsTitle: string
  tools: Record<ToolKey, Entry>
}

/**
 * {year} in an anchor: for the moon calendar the year the site currently features (the newest
 * yearly horoscope), for the year card the year that page is about (currentYearCardYear).
 */
const COPY: Record<Locale, Copy> = {
  de: {
    freeTitle: 'Kostenlos Tarot legen: welche Seite passt zu deiner Frage?',
    free: {
      home: ['Tarot, Tageskarte und Horoskop', 'Die Startseite mit allen Tarot- und Astro-Tools.'],
      reading: ['Tarot mit 3 Karten legen', 'Die Legung zu Liebe, Beruf oder einer Entscheidung.'],
      firstCard: ['Eine Tarot Karte ziehen', 'Eine Karte, eine Botschaft: der schnellste Start.'],
      tarotOnline: ['Tarotkarten online legen – kostenlos', 'Drei Karten ziehen und sofort die Bedeutung lesen, ohne Anmeldung.'],
      tarotFree: ['Kostenlos oder Premium', 'Das kostenlose Angebot und Premium im Vergleich.'],
    },
    toolsTitle: 'Tarot- und Astro-Rechner',
    tools: {
      ascendant: ['Aszendent berechnen', 'Aszendent und Mondzeichen aus Geburtsdatum, Uhrzeit und Ort.'],
      lifePath: ['Lebenszahl berechnen', 'Deine Lebenszahl aus dem Geburtsdatum, mit Bedeutung.'],
      moonYear: ['Mondkalender {year}', 'Alle Vollmonde, Neumonde und Finsternisse des Jahres.'],
      yesNo: ['Ja-Nein-Tarot', 'Eine Karte als Tendenz zu deiner Ja-Nein-Frage.'],
      birthCard: ['Tarot-Geburtskarte berechnen', 'Persönlichkeits- und Seelenkarte aus deinem Geburtsdatum.'],
      yearCard: ['Tarot-Jahreskarte {year} berechnen', 'Die Karte, die dein Jahr begleitet, aus deinem Geburtstag.'],
    },
  },
  en: {
    freeTitle: 'Free tarot: which page fits your question?',
    free: {
      home: ['Tarot, card of the day and horoscopes', 'The home page with every tarot and astrology tool.'],
      reading: ['3 card tarot reading', 'A spread for love, career or a decision.'],
      firstCard: ['Pull one tarot card', 'One card, one message: the quickest start.'],
      tarotOnline: ['Free online tarot reading', 'Draw three cards and read their meaning right away, no sign-up.'],
      tarotFree: ['What is free on 4mytarot', 'The free readings and what Premium adds.'],
    },
    toolsTitle: 'Tarot and astrology calculators',
    tools: {
      ascendant: ['Rising sign calculator', 'Your ascendant and moon sign from birth date, time and place.'],
      lifePath: ['Life path number calculator', 'Your life path number from your birth date, with its meaning.'],
      moonYear: ['Moon calendar {year}', 'Every full moon, new moon and eclipse of the year.'],
      yesNo: ['Yes or no tarot', 'One card as a leaning for your yes-or-no question.'],
      birthCard: ['Tarot birth card calculator', 'Your personality and soul card from your birth date.'],
      yearCard: ['Tarot year card {year} calculator', 'The card that accompanies your year, from your birthday.'],
    },
  },
  es: {
    freeTitle: 'Tarot gratis: ¿qué página encaja con tu pregunta?',
    free: {
      home: ['Tarot, carta del día y horóscopo', 'La página de inicio con todas las herramientas de tarot y astrología.'],
      reading: ['Tarot gratis de 3 cartas', 'Una tirada para el amor, el trabajo o una decisión.'],
      firstCard: ['Sacar una carta del tarot', 'Una carta, un mensaje: el comienzo más rápido.'],
      tarotOnline: ['Tirada de tarot gratis online', 'Saca tres cartas y lee al momento su significado, sin registro.'],
      tarotFree: ['Qué es gratis en 4mytarot', 'Las lecturas gratuitas y lo que añade Premium.'],
    },
    toolsTitle: 'Calculadoras de tarot y astrología',
    tools: {
      ascendant: ['Calcular ascendente', 'Tu ascendente y tu signo lunar según fecha, hora y lugar de nacimiento.'],
      lifePath: ['Calcular número de vida', 'Tu número de camino de vida a partir de tu fecha de nacimiento.'],
      moonYear: ['Calendario lunar {year}', 'Todas las lunas llenas, lunas nuevas y eclipses del año.'],
      yesNo: ['Tarot sí o no', 'Una carta como tendencia para tu pregunta de sí o no.'],
      birthCard: ['Carta de nacimiento del tarot', 'Tu carta de personalidad y de alma según tu fecha de nacimiento.'],
      yearCard: ['Carta del año del tarot {year}', 'La carta que acompaña tu año, calculada con tu cumpleaños.'],
    },
  },
  fr: {
    freeTitle: 'Tarot gratuit : quelle page pour ta question ?',
    free: {
      home: ['Tarot, carte du jour et horoscope', 'La page d’accueil avec tous les outils de tarot et d’astrologie.'],
      reading: ['Tirage tarot gratuit en 3 cartes', 'Un tirage pour l’amour, le travail ou une décision.'],
      firstCard: ['Tirer une carte de tarot', 'Une carte, un message : le départ le plus rapide.'],
      tarotOnline: ['Tirage tarot gratuit en ligne', 'Tire trois cartes et lis aussitôt leur signification, sans inscription.'],
      tarotFree: ['Ce qui est gratuit sur 4mytarot', 'Les tirages gratuits et ce que Premium ajoute.'],
    },
    toolsTitle: 'Calculateurs de tarot et d’astrologie',
    tools: {
      ascendant: ['Calcul de l’ascendant', 'Ton ascendant et ton signe lunaire selon la date, l’heure et le lieu de naissance.'],
      lifePath: ['Calcul du chemin de vie', 'Ton chemin de vie à partir de ta date de naissance, avec sa signification.'],
      moonYear: ['Calendrier lunaire {year}', 'Toutes les pleines lunes, nouvelles lunes et éclipses de l’année.'],
      yesNo: ['Tarot oui ou non', 'Une carte comme tendance pour ta question oui ou non.'],
      birthCard: ['Carte de naissance du tarot', 'Ta carte de personnalité et d’âme selon ta date de naissance.'],
      yearCard: ['Carte de l’année {year} au tarot', 'La carte qui accompagne ton année, d’après ton anniversaire.'],
    },
  },
  it: {
    freeTitle: 'Tarocchi gratis: quale pagina fa per la tua domanda?',
    free: {
      home: ['Tarocchi, carta del giorno e oroscopo', 'La pagina iniziale con tutti gli strumenti di tarocchi e astrologia.'],
      reading: ['Tarocchi gratis a 3 carte', 'Una stesa per amore, lavoro o una decisione.'],
      firstCard: ['Estrarre una carta dei tarocchi', 'Una carta, un messaggio: il modo più rapido per iniziare.'],
      tarotOnline: ['Lettura tarocchi online gratis', 'Estrai tre carte e leggi subito il significato, senza registrazione.'],
      tarotFree: ['Cosa è gratis su 4mytarot', 'Le letture gratuite e cosa aggiunge Premium.'],
    },
    toolsTitle: 'Calcolatori di tarocchi e astrologia',
    tools: {
      ascendant: ['Calcolo ascendente', 'Il tuo ascendente e il segno lunare da data, ora e luogo di nascita.'],
      lifePath: ['Calcolo del numero del destino', 'Il tuo numero del destino dalla data di nascita, con il significato.'],
      moonYear: ['Calendario lunare {year}', 'Tutte le lune piene, le lune nuove e le eclissi dell’anno.'],
      yesNo: ['Tarocchi sì o no', 'Una carta come tendenza per la tua domanda sì o no.'],
      birthCard: ['Carta di nascita dei tarocchi', 'La tua carta della personalità e dell’anima dalla data di nascita.'],
      yearCard: ['Carta dell’anno dei tarocchi {year}', 'La carta che accompagna il tuo anno, dal tuo compleanno.'],
    },
  },
  tr: {
    freeTitle: 'Ücretsiz tarot: sorun için hangi sayfa uygun?',
    free: {
      home: ['Tarot, günün kartı ve burç yorumları', 'Tüm tarot ve astroloji araçlarının bulunduğu ana sayfa.'],
      reading: ['3 kart tarot falı', 'Aşk, kariyer ya da bir karar için açılım.'],
      firstCard: ['Tek kart tarot çek', 'Bir kart, bir mesaj: en hızlı başlangıç.'],
      tarotOnline: ['Ücretsiz online tarot falı bak', 'Üç kart çek ve anlamlarını hemen oku, kayıt olmadan.'],
      tarotFree: ["4mytarot'ta neler ücretsiz?", "Ücretsiz açılımlar ve Premium'un ekledikleri."],
    },
    toolsTitle: 'Tarot ve astroloji hesaplayıcıları',
    tools: {
      ascendant: ['Yükselen burç hesaplama', 'Doğum tarihi, saati ve yerinden yükselen burcun ve ay burcun.'],
      lifePath: ['Yaşam yolu sayısı hesaplama', 'Doğum tarihinden yaşam yolu (kader) sayın ve anlamı.'],
      moonYear: ['Ay takvimi {year}', 'Yılın tüm dolunayları, yeni ayları ve tutulmaları.'],
      yesNo: ['Evet hayır tarot', 'Evet-hayır sorun için eğilimi gösteren tek kart.'],
      birthCard: ['Tarot doğum kartı hesaplama', 'Doğum tarihinden kişilik ve ruh kartın.'],
      yearCard: ['Tarot yıl kartı {year} hesaplama', 'Doğum gününden yılına eşlik eden kart.'],
    },
  },
}

const FREE_KEYS: FreeKey[] = ['tarotOnline', 'reading', 'firstCard', 'tarotFree', 'home']
const TOOL_KEYS: ToolKey[] = ['ascendant', 'lifePath', 'moonYear', 'yesNo', 'birthCard', 'yearCard']

/** The year the links feature: the newest yearly horoscope (2027 from December 2026), within the calendar range. */
export function featuredYear(locale: Locale): number {
  const year = latestYearlyHoroscopeYear(locale) ?? CALENDAR_YEAR_MIN
  return Math.min(Math.max(year, CALENDAR_YEAR_MIN), CALENDAR_YEAR_MAX)
}

function route(key: FreeKey | ToolKey, year: number): Route {
  switch (key) {
    case 'ascendant':
      return { key: 'ascendantCalculator' }
    case 'lifePath':
      return { key: 'lifePathNumber' }
    case 'moonYear':
      return { key: 'moonCalendarYear', year }
    default:
      return { key } as Route
  }
}

export interface ContextLink {
  key: FreeKey | ToolKey
  href: string
  title: string
  description: string
}

/** The links of one set in `locale`, without the excluded keys and without routes the language lacks. */
export async function contextLinks(locale: Locale, set: 'free' | 'tools', exclude: (FreeKey | ToolKey)[] = []): Promise<ContextLink[]> {
  const copy = COPY[locale]
  const year = featuredYear(locale)
  const yearCardYear = await currentYearCardYear()
  const keys: (FreeKey | ToolKey)[] = set === 'free' ? FREE_KEYS : TOOL_KEYS
  const texts = (set === 'free' ? copy.free : copy.tools) as Record<string, Entry>
  return keys
    .filter((k) => !exclude.includes(k))
    .flatMap((key) => {
      const to = hrefOrNull(locale, route(key, year))
      if (!to) return []
      const [anchor, description] = texts[key]
      return [{ key, href: to, title: anchor.replace('{year}', String(key === 'yearCard' ? yearCardYear : year)), description }]
    })
}

export function contextLinksTitle(locale: Locale, set: 'free' | 'tools'): string {
  return set === 'free' ? COPY[locale].freeTitle : COPY[locale].toolsTitle
}

/**
 * Second button beside "start a reading" on card pages: the free three-card draw, under the words
 * people search for ("Tarotkarten online legen – kostenlos"). The card pages are the site's most
 * crawled content, and that page had only five links from other pages' texts.
 */
export function TarotOnlineButton({ locale }: { locale: Locale }) {
  return (
    <ButtonLink href={href(locale, { key: 'tarotOnline' })} variant="secondary" size="lg" className="h-auto min-h-13 py-3 text-center leading-snug">
      {COPY[locale].free.tarotOnline[0]}
    </ButtonLink>
  )
}

/** One section of contextual links (page kit: PageSection + LinkGrid). */
export async function ContextLinks({
  locale,
  set,
  exclude,
  id,
  className,
}: {
  locale: Locale
  set: 'free' | 'tools'
  exclude?: (FreeKey | ToolKey)[]
  id?: string
  className?: string
}) {
  const items = await contextLinks(locale, set, exclude)
  if (!items.length) return null
  return (
    <PageSection id={id ?? `${set === 'free' ? 'free-tarot' : 'tools'}-links`} title={contextLinksTitle(locale, set)} className={className}>
      <LinkGrid items={items.map((i) => ({ href: i.href, title: i.title, description: i.description }))} />
    </PageSection>
  )
}
