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
import type { Locale } from '@/routes/locales'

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
}

const trimmed = (list: readonly string[]) => list.map((s) => s.trim())
const variants = (value: string | readonly string[] | undefined) => (Array.isArray(value) ? [...value] : value ? [value as string] : []).map((s) => s.trim()).filter(Boolean)

export async function buildAppTools(lang: Locale): Promise<AppTools> {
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
  } satisfies Omit<AppTools, 'version'>
  return { version: createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 16), ...body }
}
