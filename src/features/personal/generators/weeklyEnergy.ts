/**
 * Weekly energy (v1 supabase/functions/generate-weekly-energy, table weekly_energy). Focus
 * card (random 0–77, 30 % reversed), prompt, parser, default scores and fallbacks follow v1;
 * the default strings v1 stored in English/German are in the user's language here.
 */
import { isoWeekKey, mondayOfIsoWeek, weekStartKey } from '../period'
import { LANGUAGE_NAMES, SIGN_ELEMENTS, ZODIAC_NAMES_DE, isFatalAiError, personalization } from './sharedA'
import type { AiChat, AiRequest, PersonalGenerator } from './types'

export interface DailyScore {
  day: string
  score: number
  label: string
}

export interface WeeklyEnergyResult {
  overview: string
  actionDays: string[]
  restDays: string[]
  focusArea: string
  dailyScores: DailyScore[]
  focusCardId: number
  focusCardReversed: boolean
  focusCardMessage: string
}

/** German card names v1 put into the prompt (deck order 0–77). */
export const TAROT_CARDS: string[] = [
  'Der Narr', 'Der Magier', 'Die Hohepriesterin', 'Die Herrscherin', 'Der Herrscher', 'Der Hierophant',
  'Die Liebenden', 'Der Wagen', 'Die Kraft', 'Der Eremit', 'Das Rad des Schicksals', 'Die Gerechtigkeit',
  'Der Gehängte', 'Der Tod', 'Die Mäßigkeit', 'Der Teufel', 'Der Turm', 'Der Stern', 'Der Mond', 'Die Sonne',
  'Das Gericht', 'Die Welt',
  'Ass der Stäbe', 'Zwei der Stäbe', 'Drei der Stäbe', 'Vier der Stäbe', 'Fünf der Stäbe', 'Sechs der Stäbe',
  'Sieben der Stäbe', 'Acht der Stäbe', 'Neun der Stäbe', 'Zehn der Stäbe', 'Page der Stäbe', 'Ritter der Stäbe',
  'Königin der Stäbe', 'König der Stäbe',
  'Ass der Kelche', 'Zwei der Kelche', 'Drei der Kelche', 'Vier der Kelche', 'Fünf der Kelche', 'Sechs der Kelche',
  'Sieben der Kelche', 'Acht der Kelche', 'Neun der Kelche', 'Zehn der Kelche', 'Page der Kelche', 'Ritter der Kelche',
  'Königin der Kelche', 'König der Kelche',
  'Ass der Schwerter', 'Zwei der Schwerter', 'Drei der Schwerter', 'Vier der Schwerter', 'Fünf der Schwerter',
  'Sechs der Schwerter', 'Sieben der Schwerter', 'Acht der Schwerter', 'Neun der Schwerter', 'Zehn der Schwerter',
  'Page der Schwerter', 'Ritter der Schwerter', 'Königin der Schwerter', 'König der Schwerter',
  'Ass der Münzen', 'Zwei der Münzen', 'Drei der Münzen', 'Vier der Münzen', 'Fünf der Münzen', 'Sechs der Münzen',
  'Sieben der Münzen', 'Acht der Münzen', 'Neun der Münzen', 'Zehn der Münzen', 'Page der Münzen', 'Ritter der Münzen',
  'Königin der Münzen', 'König der Münzen',
]

export function buildWeeklyEnergyPrompt(
  sunSign: string | null,
  moonSign: string | null,
  language: string,
  focusCardId: number,
  focusCardReversed: boolean,
): AiRequest {
  const sunSignName = sunSign ? ZODIAC_NAMES_DE[sunSign] || sunSign : null
  const moonSignName = moonSign ? ZODIAC_NAMES_DE[moonSign] || moonSign : null
  const targetLanguage = LANGUAGE_NAMES[language] || 'Deutsch'
  const focusCardName = TAROT_CARDS[focusCardId]
  const cardOrientation = focusCardReversed ? '(reversed)' : '(upright)'

  const sunElement = sunSign ? SIGN_ELEMENTS[sunSign] : null
  let elementHint = ''
  if (sunElement === 'fire') elementHint = 'Fire element: energy, initiative, passion'
  else if (sunElement === 'earth') elementHint = 'Earth element: stability, practicality, endurance'
  else if (sunElement === 'air') elementHint = 'Air element: communication, ideas, flexibility'
  else if (sunElement === 'water') elementHint = 'Water element: intuition, feelings, depth'

  const prompt = `Create a personalized weekly energy analysis ${personalization(sunSignName, moonSignName)}.
${elementHint ? `Consider: ${elementHint}` : ''}

The Tarot focus card for this week is: ${focusCardName} ${cardOrientation}

IMPORTANT: Write ALL content in ${targetLanguage}. Keep the format labels (ÜBERBLICK:, AKTIONSTAGE:, RUHETAGE:, FOKUSBEREICH:, TAGESWERTE:, TAROTKARTE:) unchanged.

The analysis should reveal the overarching themes of the upcoming week and provide practical guidance. Integrate the focus card's meaning as the week's guiding motif.

Respond exactly in this format:
ÜBERBLICK: [An inspiring overview of the week's energy in 3-4 sentences, in ${targetLanguage}]
AKTIONSTAGE: [2-3 weekdays that are particularly good for initiative, with brief reasoning. Use localized day names for ${targetLanguage}. Format: "Tuesday: good for conversations", "Thursday: ideal for new projects"]
RUHETAGE: [1-2 weekdays suitable for retreat, with brief reasoning. Use localized day names for ${targetLanguage}]
FOKUSBEREICH: [The most important focus area for this week in 1-2 sentences, in ${targetLanguage}]
TAGESWERTE: [For each weekday an energy value from 0-100 and a short label in ${targetLanguage}. Format: "Mo:65:Calm|Tu:80:Active|We:70:Creative|Th:85:Powerful|Fr:75:Social|Sa:60:Relaxed|Su:55:Reflective"]
TAROTKARTE: [An inspiring message from the focus card ${focusCardName} for this week in 2-3 sentences in ${targetLanguage}. Explain how it supports the week's energy as a guiding motif.]`

  return {
    system: `You are an experienced astrologer providing practical weekly energy guidance. Write ALL content values strictly in ${targetLanguage}. Keep ONLY the format labels (ÜBERBLICK:, AKTIONSTAGE:, RUHETAGE:, FOKUSBEREICH:, TAGESWERTE:, TAROTKARTE:) unchanged.`,
    user: prompt,
    temperature: 0.8,
  }
}

/*
 * Default strings for the user's language. Day abbreviations match the `weekdays.*` labels
 * (WeeklyEnergyCurve looks scores up by them), and the action/rest days contain them.
 * TAROT_CARDS holds German names, so only the German card messages name the card.
 */
const DAY_ABBREVIATIONS: Record<string, string[]> = {
  de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  es: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
  fr: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  it: ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'],
  tr: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
}

interface WeeklyDefaults {
  /** Labels for the parser's default scores (65, 75, 80, 85, 70, 60, 55). */
  parsedLabels: string[]
  /** Labels for the fallback's scores (60, 75, 70, 80, 65, 55, 50). */
  fallbackLabels: string[]
  parsedActionDays: string[]
  parsedRestDays: string[]
  fallbackActionDays: string[]
  fallbackRestDays: string[]
  parsedCardMessage: (germanCardName: string) => string
  fallbackCardMessage: (germanCardName: string) => string
}

const WEEKLY_DEFAULTS: Record<string, WeeklyDefaults> = {
  de: {
    parsedLabels: ['Ruhiger Start', 'Aufbauend', 'Aktiv', 'Kraftvoll', 'Gesellig', 'Entspannt', 'Besinnlich'],
    fallbackLabels: ['Ruhig', 'Aktiv', 'Kreativ', 'Kraftvoll', 'Gesellig', 'Entspannt', 'Besinnlich'],
    parsedActionDays: ['Dienstag: gute Energie für Neues', 'Donnerstag: ideal für wichtige Gespräche'],
    parsedRestDays: ['Sonntag: Zeit zum Auftanken'],
    fallbackActionDays: ['Dienstag: gute Energie für neue Projekte', 'Donnerstag: ideal für wichtige Gespräche'],
    fallbackRestDays: ['Sonntag: Zeit für innere Einkehr'],
    parsedCardMessage: (card) => `${card} ist diese Woche dein Leitmotiv und lädt dich ein, die Energie dieser Karte in deinen Alltag zu bringen.`,
    fallbackCardMessage: (card) => `${card} ist diese Woche dein Leitmotiv und lädt dich ein, die Energie dieser Karte achtsam wahrzunehmen.`,
  },
  en: {
    parsedLabels: ['Calm start', 'Building up', 'Active', 'Powerful', 'Social', 'Relaxed', 'Reflective'],
    fallbackLabels: ['Calm', 'Active', 'Creative', 'Powerful', 'Social', 'Relaxed', 'Reflective'],
    parsedActionDays: ['Tuesday: good energy for new things', 'Thursday: ideal for important conversations'],
    parsedRestDays: ['Sunday: time to recharge'],
    fallbackActionDays: ['Tuesday: good energy for new projects', 'Thursday: ideal for important conversations'],
    fallbackRestDays: ['Sunday: time for inner reflection'],
    parsedCardMessage: () => 'Your focus card is your guiding theme this week and invites you to bring its energy into your daily life.',
    fallbackCardMessage: () => 'Your focus card is your guiding theme this week and invites you to notice its energy mindfully.',
  },
  es: {
    parsedLabels: ['Inicio tranquilo', 'Constructivo', 'Activo', 'Enérgico', 'Sociable', 'Relajado', 'Reflexivo'],
    fallbackLabels: ['Tranquilo', 'Activo', 'Creativo', 'Enérgico', 'Sociable', 'Relajado', 'Reflexivo'],
    parsedActionDays: ['Martes: buena energía para lo nuevo', 'Jueves: ideal para conversaciones importantes'],
    parsedRestDays: ['Domingo: tiempo para recargar energías'],
    fallbackActionDays: ['Martes: buena energía para nuevos proyectos', 'Jueves: ideal para conversaciones importantes'],
    fallbackRestDays: ['Domingo: tiempo para la reflexión interior'],
    parsedCardMessage: () => 'Tu carta de la semana es tu hilo conductor y te invita a llevar su energía a tu día a día.',
    fallbackCardMessage: () => 'Tu carta de la semana es tu hilo conductor y te invita a percibir su energía con atención.',
  },
  fr: {
    parsedLabels: ['Début en douceur', 'Constructif', 'Actif', 'Puissant', 'Sociable', 'Détendu', 'Introspectif'],
    fallbackLabels: ['Calme', 'Actif', 'Créatif', 'Puissant', 'Sociable', 'Détendu', 'Introspectif'],
    parsedActionDays: ['Mardi : belle énergie pour la nouveauté', 'Jeudi : idéal pour les conversations importantes'],
    parsedRestDays: ['Dimanche : le moment de recharger tes batteries'],
    fallbackActionDays: ['Mardi : belle énergie pour de nouveaux projets', 'Jeudi : idéal pour les conversations importantes'],
    fallbackRestDays: ['Dimanche : un temps pour te recentrer'],
    parsedCardMessage: () => "Ta carte de la semaine est ton fil conducteur et t'invite à faire entrer son énergie dans ton quotidien.",
    fallbackCardMessage: () => "Ta carte de la semaine est ton fil conducteur et t'invite à accueillir son énergie en pleine conscience.",
  },
  it: {
    parsedLabels: ['Inizio tranquillo', 'Costruttivo', 'Attivo', 'Energico', 'Socievole', 'Rilassato', 'Riflessivo'],
    fallbackLabels: ['Calmo', 'Attivo', 'Creativo', 'Energico', 'Socievole', 'Rilassato', 'Riflessivo'],
    parsedActionDays: ['Martedì: buona energia per le novità', 'Giovedì: ideale per le conversazioni importanti'],
    parsedRestDays: ['Domenica: tempo per ricaricarti'],
    fallbackActionDays: ['Martedì: buona energia per nuovi progetti', 'Giovedì: ideale per le conversazioni importanti'],
    fallbackRestDays: ['Domenica: tempo per la riflessione interiore'],
    parsedCardMessage: () => 'La tua carta della settimana è il tuo filo conduttore e ti invita a portare la sua energia nella vita di tutti i giorni.',
    fallbackCardMessage: () => "La tua carta della settimana è il tuo filo conduttore e ti invita a percepirne l'energia con consapevolezza.",
  },
  tr: {
    parsedLabels: ['Sakin başlangıç', 'Yükselişte', 'Aktif', 'Güçlü', 'Sosyal', 'Rahat', 'İçe dönük'],
    fallbackLabels: ['Sakin', 'Aktif', 'Yaratıcı', 'Güçlü', 'Sosyal', 'Rahat', 'İçe dönük'],
    parsedActionDays: ['Salı: yeni şeyler için güzel bir enerji', 'Perşembe: önemli konuşmalar için ideal'],
    parsedRestDays: ['Pazar: enerjini toplama zamanı'],
    fallbackActionDays: ['Salı: yeni projeler için güzel bir enerji', 'Perşembe: önemli konuşmalar için ideal'],
    fallbackRestDays: ['Pazar: kendinle baş başa kalma zamanı'],
    parsedCardMessage: () => 'Bu haftanın odak kartı sana yol gösteriyor ve seni onun enerjisini gündelik hayatına taşımaya davet ediyor.',
    fallbackCardMessage: () => 'Bu haftanın odak kartı sana yol gösteriyor ve seni onun enerjisini bilinçle fark etmeye davet ediyor.',
  },
}

const defaultsFor = (language: string) => ({
  days: DAY_ABBREVIATIONS[language] ?? DAY_ABBREVIATIONS.de,
  text: WEEKLY_DEFAULTS[language] ?? WEEKLY_DEFAULTS.de,
})

const scoresWithLabels = (days: string[], scores: number[], labels: string[]): DailyScore[] =>
  days.map((day, i) => ({ day, score: scores[i], label: labels[i] }))

/** v1 parser; null when overview or focus area is missing (→ fallback). Defaults are in `language`. */
export function parseWeeklyEnergy(content: string, focusCardId: number, focusCardReversed: boolean, language = 'de'): WeeklyEnergyResult | null {
  const defaults = defaultsFor(language)
  const focusCardName = TAROT_CARDS[focusCardId]
  const overviewMatch = content.match(/ÜBERBLICK:\s*(.+?)(?=AKTIONSTAGE:|$)/s)
  const actionDaysMatch = content.match(/AKTIONSTAGE:\s*(.+?)(?=RUHETAGE:|$)/s)
  const restDaysMatch = content.match(/RUHETAGE:\s*(.+?)(?=FOKUSBEREICH:|$)/s)
  const focusAreaMatch = content.match(/FOKUSBEREICH:\s*(.+?)(?=TAGESWERTE:|$)/s)
  const dailyValuesMatch = content.match(/TAGESWERTE:\s*(.+?)(?=TAROTKARTE:|$)/s)
  const tarotCardMatch = content.match(/TAROTKARTE:\s*(.+?)$/s)
  if (!overviewMatch || !focusAreaMatch) return null

  const lines = (text: string) =>
    text
      .split('\n')
      .filter((d) => d.trim())
      .map((d) => d.trim().replace(/^[-•]\s*/, ''))
  const actionDays = lines(actionDaysMatch ? actionDaysMatch[1].trim() : '')
  const restDays = lines(restDaysMatch ? restDaysMatch[1].trim() : '')

  let dailyScores: DailyScore[] = []
  if (dailyValuesMatch) {
    dailyScores = dailyValuesMatch[1]
      .trim()
      .split('|')
      .map((part) => {
        const [day, scoreStr, label] = part.split(':')
        return {
          day: day?.trim() || 'Mo',
          score: Math.min(100, Math.max(0, parseInt(scoreStr) || 50)),
          label: label?.trim() || '',
        }
      })
      .filter((d) => d.day)
  }
  if (dailyScores.length < 7) {
    dailyScores = scoresWithLabels(defaults.days, [65, 75, 80, 85, 70, 60, 55], defaults.text.parsedLabels)
  }

  return {
    overview: overviewMatch[1].trim(),
    actionDays: actionDays.length > 0 ? actionDays : defaults.text.parsedActionDays,
    restDays: restDays.length > 0 ? restDays : defaults.text.parsedRestDays,
    focusArea: focusAreaMatch[1].trim(),
    dailyScores,
    focusCardId,
    focusCardReversed,
    focusCardMessage: tarotCardMatch ? tarotCardMatch[1].trim() : defaults.text.parsedCardMessage(focusCardName),
  }
}

const FALLBACK_OVERVIEW: Record<string, string> = {
  de: 'Diese Woche trägt eine Energie der Transformation in sich. Du darfst alte Muster hinterfragen und neue Wege erkunden. Vertraue auf deinen inneren Kompass.',
  en: 'This week brings an energy of transformation. It is a good time to question old patterns and explore new paths. Trust your inner compass.',
  es: 'Esta semana trae una energía de transformación. Puedes cuestionar viejos patrones y explorar caminos nuevos. Confía en tu brújula interior.',
  fr: 'Cette semaine est placée sous le signe de la transformation. Tu peux remettre en question tes vieux schémas et explorer de nouvelles voies. Fais confiance à ta boussole intérieure.',
  it: "Questa settimana porta un'energia di trasformazione. Puoi mettere in discussione vecchi schemi ed esplorare nuovi percorsi. Fidati della tua bussola interiore.",
  tr: 'Bu hafta dönüşüm enerjisi taşıyor. Eski kalıpları sorgulayabilir ve yeni yollar keşfedebilirsin. İç pusulana güven.',
}
const FALLBACK_FOCUS: Record<string, string> = {
  de: 'Selbstreflexion und bewusste Entscheidungen stehen diese Woche im Vordergrund.',
  en: 'This week is all about self-reflection and mindful decisions.',
  es: 'Esta semana, la reflexión personal y las decisiones conscientes pasan a primer plano.',
  fr: "Cette semaine, l'introspection et les décisions prises en conscience passent au premier plan.",
  it: "Questa settimana in primo piano ci sono l'autoriflessione e le decisioni consapevoli.",
  tr: 'Bu hafta kendini dinlemek ve bilinçli kararlar vermek ön planda.',
}

export function weeklyEnergyFallback(language: string, focusCardId: number, focusCardReversed: boolean): WeeklyEnergyResult {
  const defaults = defaultsFor(language)
  return {
    overview: FALLBACK_OVERVIEW[language] || FALLBACK_OVERVIEW.de,
    actionDays: defaults.text.fallbackActionDays,
    restDays: defaults.text.fallbackRestDays,
    focusArea: FALLBACK_FOCUS[language] || FALLBACK_FOCUS.de,
    dailyScores: scoresWithLabels(defaults.days, [60, 75, 70, 80, 65, 55, 50], defaults.text.fallbackLabels),
    focusCardId,
    focusCardReversed,
    focusCardMessage: defaults.text.fallbackCardMessage(TAROT_CARDS[focusCardId]),
  }
}

async function generateResult(sunSign: string | null, moonSign: string | null, language: string, ai: AiChat) {
  const focusCardId = Math.floor(Math.random() * 78)
  const focusCardReversed = Math.random() < 0.3
  try {
    const res = await ai(buildWeeklyEnergyPrompt(sunSign, moonSign, language, focusCardId, focusCardReversed))
    const parsed = parseWeeklyEnergy(res.content, focusCardId, focusCardReversed, language)
    if (parsed) return { result: parsed, model: res.model as string | null }
  } catch (error) {
    if (isFatalAiError(error)) throw error
  }
  return { result: weeklyEnergyFallback(language, focusCardId, focusCardReversed), model: null }
}

export const weeklyEnergy: PersonalGenerator = {
  type: 'weeklyEnergy',
  access: 'premium',
  periodKey: (now) => isoWeekKey(now),
  async generate(input, ai) {
    const weekStart = mondayOfIsoWeek(input.periodKey) ?? weekStartKey(input.now)
    const sunSign = input.signs.sun
    const moonSign = input.signs.moon
    const { result: r, model } = await generateResult(sunSign, moonSign, input.locale, ai)
    return {
      data: {
        week_start: weekStart,
        sun_sign: sunSign,
        moon_sign: moonSign,
        overview: r.overview,
        action_days: r.actionDays,
        rest_days: r.restDays,
        focus_area: r.focusArea,
        daily_scores: r.dailyScores,
        focus_card_id: r.focusCardId,
        focus_card_reversed: r.focusCardReversed,
        focus_card_message: r.focusCardMessage,
      },
      sunSign,
      moonSign,
      model,
    }
  },
}
