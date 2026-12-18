/**
 * The offline data of the app's card tools, one bundle per language, built from the same data
 * modules the website's tool pages render (nothing is written here):
 *
 *   yesNo      /yes-no-tarot      @core/data/tarotYesNo (answer per card + its sentence) and
 *                                 the tool's labels (@core/data/yesNoContent)
 *   love       /love-tarot        the deck's love texts (loveContext, every variant: the website
 *                                 picks one at random per draw) and the tool's positions and
 *                                 questions (@core/data/loveTarotContent)
 *   birthCard  /tarot-birth-card  the 22 birth-card texts (@core/data/birthCardContent, card
 *                                 names filled in) and the form/result labels; the calculation
 *                                 is @core/utils/birthCard (documented in docs/app/API.md)
 *   yearCard   /tarot-year-card   the 22 year themes (@core/data/yearCardContent) and labels;
 *                                 the calculation is @core/utils/yearCard
 *
 * Served by GET /api/app/v1/tools/<lang> and written to mobile/assets/content/tools-<lang>.json
 * by scripts/app/export-tools.ts. No server-only imports (the script runs under plain tsx).
 */
import { createHash } from 'node:crypto'
import { BIRTH_CARD_COPY, fillBirthCard } from '@core/data/birthCardContent'
import { LOVE_TAROT_COPY } from '@core/data/loveTarotContent'
import { CARD_COUNT } from '@core/data/tarotCardKeys'
import { tarotDeck } from '@core/data/tarotDeck'
import { getAllTranslations, loadTarotTranslations } from '@core/data/tarotTranslations'
import { TAROT_YES_NO, YES_NO_LABELS, yesNoExplanation, type YesNo } from '@core/data/tarotYesNo'
import { YES_NO_COPY } from '@core/data/yesNoContent'
import { YEAR_CARD_COPY } from '@core/data/yearCardContent'
import { BIRTH_YEAR_MIN } from '@core/utils/birthCard'
import { LIFE_PATH_NUMBERS, LIFE_PATH_YEAR_MIN, MASTER_NUMBERS } from '@core/utils/lifePath'
import { NIGHT_COUNT, nightLabel, rauhnachtSeason, seasonLabel } from '@core/utils/rauhnaechte'
import { lifePathContent, type LifePathCopy, type LifePathText } from '@/features/numerology/content'
import { RAUHNAECHTE_COPY } from '@/features/reading/content'
import { RAUHNACHT_MONTHS, RAUHNACHT_TOOL_COPY, RAUHNAECHTE_GUIDE, nightCounts, type NightCount } from '@/features/reading/rauhnaechteGuide'
import type { Locale } from '@/routes/locales'
import { markdownAppBlocks, type AppBlock } from './blocks'
import { readLongformSource } from './longform'

export const APP_TOOLS_SCHEMA = 1
export const MAJOR_ARCANA_COUNT = 22

export interface AppTools {
  version: string
  schema: number
  lang: Locale
  /** Card names by id (0–77), as in content/<lang>: the tools' texts name the cards. */
  names: string[]
  yesNo: {
    labels: Record<YesNo, string> & { heading: string }
    copy: { questionPlaceholder: string; draw: string; again: string; yourCard: string; reversedTitle: string; reversedText: string; limitsTitle: string; limitsText: string }
    /** 78 entries, index = card id. Cards are drawn upright only (as on the website). */
    cards: { id: number; answer: YesNo; text: string }[]
  }
  love: {
    copy: {
      prompt: string
      one: string
      three: string
      again: string
      single: string
      /** Three-card draw: you, the connection, a next step. */
      positions: [string, string, string]
      reflect: string
      /** One reflection question per position, and the one for a single card. */
      questions: [string, string, string]
      singleQuestion: string
      limitsTitle: string
      limitsText: string
    }
    /** 78 entries, index = card id: every love-text variant; show one picked at random per draw. */
    cards: { id: number; texts: string[] }[]
  }
  birthCard: {
    /** Earliest birth year the website's form offers (the latest is the current year). */
    yearMin: number
    copy: {
      form: { day: string; month: string; year: string; submit: string }
      result: { overline: string; personality: string; soul: string; both: string; middle: string; calc: string; again: string }
      how: string[]
    }
    /** 22 entries, index = Major Arcana card id 0–21. */
    cards: { id: number; text: string }[]
  }
  yearCard: {
    copy: {
      form: { day: string; month: string; year: string; submit: string }
      /** Contains "{year}". */
      result: string
      again: string
      /** Contain "{year}" (and "{card}" for universalTitle / universalText). */
      universalTitle: string
      universalText: string
      how: string[]
    }
    /** 22 entries, index = Major Arcana card id 0–21: the theme of a year under the card. */
    cards: { id: number; theme: string }[]
  }
  /** Milestone 4: life path number calculator (/life-path-number-calculator). */
  lifePath: AppLifePath
  /** Milestone 4, German only (the page exists only in German): the Rauhnächte. Left out in other languages. */
  rauhnaechte?: AppRauhnaechte
}

export interface AppLifePath {
  /** Earliest birth year the form offers (the latest is the current year). */
  yearMin: number
  numbers: number[]
  masterNumbers: number[]
  /** "Lebenszahl {n}" / "Life Path Number {n}". */
  numberName: string
  /** Between number and theme in headings (": ", French " : "). */
  colon: string
  /** Heading of a number's section ("{n}"). */
  heading: string
  copy: Omit<LifePathCopy, 'title' | 'description' | 'linkLabel' | 'home'>
  /** 12 entries: 1–9, 11, 22, 33. */
  texts: LifePathText[]
}

export interface AppRauhnaechte {
  /** The season the website shows today (2026 = 2026/27; a new one from 7 January). */
  season: number
  seasonLabel: string
  title: string
  lead: string
  /** The twelve nights, counted from 24/25 December. `start` = the evening the night begins. */
  nights: { night: number; label: string; start: string; month: string; question: string }[]
  /** "{month}", "{n}", "{date}" are placeholders. */
  copy: { standsFor: string; night: string; draw: string; reset: string }
  counts: NightCount[]
  guide: {
    start: { title: string; lead: string; firstEvening: string; nights: string; from: string; to: string; paragraphs: string[] }
    wishes: {
      title: string
      lead: string
      needTitle: string
      need: string[]
      stepsTitle: string
      steps: string[]
      troubleTitle: string
      trouble: string[]
      honestTitle: string
      honest: string
      printTitle: string
      printIntro: string
      sheetTitle: string
      sheetNote: string
    }
    switzerland: { title: string; paragraphs: string[] }
    faqTitle: string
    faq: { question: string; answer: string }[]
    newYear: { title: string; text: string; link: string }
  }
  /** The page's explainer (content/pages/de/rauhnaechte.md). */
  explainer: AppBlock[]
}

/** Today's date in Zurich as a local Date at noon (the website's season rule reads local fields). */
function zurichToday(now = new Date()): Date {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  )
  return new Date(Number(parts.year), Number(parts.month) - 1, Number(parts.day), 12)
}

function buildLifePath(lang: Locale): AppLifePath {
  const content = lifePathContent(lang)
  // The page's meta title/description, link label and breadcrumb are left out.
  const copy: Partial<LifePathCopy> = { ...content.copy }
  delete copy.title
  delete copy.description
  delete copy.linkLabel
  delete copy.home
  return {
    yearMin: LIFE_PATH_YEAR_MIN,
    numbers: [...LIFE_PATH_NUMBERS],
    masterNumbers: [...MASTER_NUMBERS],
    numberName: content.numberName,
    colon: content.colon,
    heading: content.heading,
    copy: JSON.parse(JSON.stringify(copy)) as AppLifePath['copy'],
    texts: content.texts.map((t) => ({ ...t, keywords: [...t.keywords] as unknown as LifePathText['keywords'] })),
  }
}

/** The ISO date of 24 December + `days` in `season` (night 0 starts on the evening of 24 December). */
function nightStart(season: number, night: number): string {
  const d = new Date(Date.UTC(season, 11, 24 + night))
  return d.toISOString().slice(0, 10)
}

export async function buildRauhnaechte(season: number): Promise<AppRauhnaechte> {
  const label = seasonLabel(season)
  const g = RAUHNAECHTE_GUIDE
  const explainer = await readLongformSource('pages', 'de', 'rauhnaechte')
  return {
    season,
    seasonLabel: label,
    title: RAUHNAECHTE_COPY.h1(label),
    lead: RAUHNAECHTE_COPY.lead,
    nights: Array.from({ length: NIGHT_COUNT }, (_, night) => ({
      night: night + 1,
      label: nightLabel(night),
      start: nightStart(season, night),
      month: RAUHNACHT_MONTHS[night].month,
      question: RAUHNACHT_MONTHS[night].question,
    })),
    copy: { ...RAUHNACHT_TOOL_COPY },
    counts: nightCounts(season),
    guide: {
      start: { ...g.start, paragraphs: [...g.start.paragraphs] },
      wishes: {
        title: g.wishes.title,
        lead: g.wishes.lead,
        needTitle: g.wishes.needTitle,
        need: [...g.wishes.need],
        stepsTitle: g.wishes.stepsTitle,
        steps: [...g.wishes.steps],
        troubleTitle: g.wishes.troubleTitle,
        trouble: [...g.wishes.trouble],
        honestTitle: g.wishes.honestTitle,
        honest: g.wishes.honest,
        printTitle: g.wishes.printTitle,
        printIntro: g.wishes.printIntro,
        sheetTitle: g.wishes.sheetTitle(season + 1),
        sheetNote: g.wishes.sheetNote,
      },
      switzerland: { title: g.switzerland.title, paragraphs: [...g.switzerland.paragraphs] },
      faqTitle: g.faqTitle,
      faq: g.faq.map((f) => ({ question: f.question, answer: f.answer })),
      newYear: { ...g.newYear },
    },
    explainer: explainer ? markdownAppBlocks(explainer.markdown) : [],
  }
}

const trimmed = (list: readonly string[]) => list.map((s) => s.trim())
const variants = (value: string | readonly string[] | undefined) => (Array.isArray(value) ? [...value] : value ? [value as string] : []).map((s) => s.trim()).filter(Boolean)

/** `season`: the Rauhnächte season to show (default: the website's, from today's Zurich date). */
export async function buildAppTools(lang: Locale, season: number = rauhnachtSeason(zurichToday())): Promise<AppTools> {
  await loadTarotTranslations(lang)
  const table = getAllTranslations(lang)
  const names = tarotDeck.map((card) => table[card.id].name.trim())
  if (names.length !== CARD_COUNT) throw new Error(`app tools: ${names.length} cards for ${lang}, expected ${CARD_COUNT}`)

  const yn = YES_NO_COPY[lang]
  const love = LOVE_TAROT_COPY[lang]
  const birth = BIRTH_CARD_COPY[lang]
  const year = YEAR_CARD_COPY[lang]
  const majors = Array.from({ length: MAJOR_ARCANA_COUNT }, (_, id) => id)
  const fillBirth = (text: string) => fillBirthCard(text, names).trim()

  const body = {
    schema: APP_TOOLS_SCHEMA,
    lang,
    names,
    yesNo: {
      labels: { ...YES_NO_LABELS[lang] },
      copy: {
        questionPlaceholder: yn.questionPlaceholder,
        draw: yn.draw,
        again: yn.again,
        yourCard: yn.yourCard,
        reversedTitle: yn.reversedTitle,
        reversedText: yn.reversedText,
        limitsTitle: yn.limitsTitle,
        limitsText: yn.limitsText,
      },
      cards: names.map((name, id) => ({ id, answer: TAROT_YES_NO[id], text: yesNoExplanation(lang, name, TAROT_YES_NO[id]) })),
    },
    love: {
      copy: {
        prompt: love.tool.prompt,
        one: love.tool.one,
        three: love.tool.three,
        again: love.tool.again,
        single: love.tool.single,
        positions: [...love.tool.positions] as [string, string, string],
        reflect: love.tool.reflect,
        questions: [...love.tool.questions] as [string, string, string],
        singleQuestion: love.tool.singleQuestion,
        limitsTitle: love.limitsTitle,
        limitsText: love.limitsText,
      },
      cards: names.map((_, id) => ({ id, texts: variants(table[id].loveContext) })),
    },
    birthCard: {
      yearMin: BIRTH_YEAR_MIN,
      copy: {
        form: { ...birth.form },
        result: {
          overline: birth.result.overline,
          personality: birth.result.personality,
          soul: birth.result.soul,
          both: birth.result.both,
          middle: birth.result.middle,
          calc: birth.result.calc,
          again: birth.result.again,
        },
        how: birth.how.map(fillBirth),
      },
      cards: majors.map((id) => ({ id, text: fillBirth(birth.cards[id] ?? '') })),
    },
    yearCard: {
      copy: {
        form: { ...year.form },
        result: year.result,
        again: year.again,
        universalTitle: year.universalTitle,
        universalText: year.universalText,
        how: trimmed(year.how),
      },
      cards: majors.map((id) => ({ id, theme: (year.themes[id] ?? '').trim() })),
    },
    lifePath: buildLifePath(lang),
    ...(lang === 'de' ? { rauhnaechte: await buildRauhnaechte(season) } : {}),
  } satisfies Omit<AppTools, 'version'>
  return { version: createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 16), ...body }
}
