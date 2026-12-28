/**
 * Annual reading (v1 supabase/functions/generate-annual-reading): 12 unique Major Arcana
 * cards, one per month (30 % reversed each), a monthly impulse per card plus an overall
 * theme and advice — per-language prompt, labels and fallbacks. Yearly subscribers only.
 *
 * Stored data (v1 annual_readings row): year, sun_sign, moon_sign, cards
 * [{month, card_id, reversed}], messages [{month, impulse}], overall_theme, overall_advice.
 */
import { yearKey } from '../period'
import { isFatalAiError } from './sharedA'
import { MAJOR_ARCANA_I18N, fillTemplate, type Rand } from './sharedB'
import type { AiChat, AiRequest, PersonalGenerator } from './types'
import { PREVIEW_MODEL } from './types'

const DEFAULT_LANGUAGE = 'de'

/** Zodiac sign names per language (v1 ZODIAC_NAMES_I18N). */
const ZODIAC_NAMES_I18N: Record<string, Record<string, string>> = {
  de: {
    aries: 'Widder',
    taurus: 'Stier',
    gemini: 'Zwillinge',
    cancer: 'Krebs',
    leo: 'Löwe',
    virgo: 'Jungfrau',
    libra: 'Waage',
    scorpio: 'Skorpion',
    sagittarius: 'Schütze',
    capricorn: 'Steinbock',
    aquarius: 'Wassermann',
    pisces: 'Fische',
  },
  en: {
    aries: 'Aries',
    taurus: 'Taurus',
    gemini: 'Gemini',
    cancer: 'Cancer',
    leo: 'Leo',
    virgo: 'Virgo',
    libra: 'Libra',
    scorpio: 'Scorpio',
    sagittarius: 'Sagittarius',
    capricorn: 'Capricorn',
    aquarius: 'Aquarius',
    pisces: 'Pisces',
  },
  es: {
    aries: 'Aries',
    taurus: 'Tauro',
    gemini: 'Géminis',
    cancer: 'Cáncer',
    leo: 'Leo',
    virgo: 'Virgo',
    libra: 'Libra',
    scorpio: 'Escorpio',
    sagittarius: 'Sagitario',
    capricorn: 'Capricornio',
    aquarius: 'Acuario',
    pisces: 'Piscis',
  },
  fr: {
    aries: 'Bélier',
    taurus: 'Taureau',
    gemini: 'Gémeaux',
    cancer: 'Cancer',
    leo: 'Lion',
    virgo: 'Vierge',
    libra: 'Balance',
    scorpio: 'Scorpion',
    sagittarius: 'Sagittaire',
    capricorn: 'Capricorne',
    aquarius: 'Verseau',
    pisces: 'Poissons',
  },
  it: {
    aries: 'Ariete',
    taurus: 'Toro',
    gemini: 'Gemelli',
    cancer: 'Cancro',
    leo: 'Leone',
    virgo: 'Vergine',
    libra: 'Bilancia',
    scorpio: 'Scorpione',
    sagittarius: 'Sagittario',
    capricorn: 'Capricorno',
    aquarius: 'Acquario',
    pisces: 'Pesci',
  },
  tr: {
    aries: 'Koç',
    taurus: 'Boğa',
    gemini: 'İkizler',
    cancer: 'Yengeç',
    leo: 'Aslan',
    virgo: 'Başak',
    libra: 'Terazi',
    scorpio: 'Akrep',
    sagittarius: 'Yay',
    capricorn: 'Oğlak',
    aquarius: 'Kova',
    pisces: 'Balık',
  },
}

// Month names per language, used in the prompt card list and in the fallback text
const MONTH_NAMES_I18N: Record<string, string[]> = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
}

export interface AnnualCard {
  month: number
  card_id: number
  reversed: boolean
}

export interface MonthlyImpulse {
  month: number
  impulse: string
}

interface AnnualLanguageConfig {
  systemPrompt: string
  /** Section labels the model must emit; the parser is built from exactly these. */
  monthLabels: string[]
  themeLabel: string
  adviceLabel: string
  upright: string
  reversed: string
  /** Bracket hints inside the format block; {month} is substituted. */
  impulseHint: string
  themeHint: string
  adviceHint: string
  /** {sun} / {moon} are substituted with the localized sign names. */
  personalizationBoth: string
  personalizationSun: string
  personalizationMoon: string
  /** {year} / {personalization} / {cardList} / {format} are substituted. */
  promptTemplate: string
  /** {card} — used when a single month section could not be parsed. */
  fallbackImpulse: string
  /** {card} / {orientation} / {month} — used when no AI answer is available at all. */
  fallbackImpulseOffline: string
  /** {year} */
  fallbackTheme: string
  fallbackAdvice: string
}

const ANNUAL_LANGUAGE_CONFIG: Record<string, AnnualLanguageConfig> = {
  de: {
    systemPrompt:
      'Du bist eine einfühlsame Tarot-Beraterin, die tiefgründige Jahreslegungen auf Deutsch verfasst. Du verbindest 12 Karten zu einer kohärenten Jahresübersicht.',
    monthLabels: [
      'JANUAR_IMPULS',
      'FEBRUAR_IMPULS',
      'MAERZ_IMPULS',
      'APRIL_IMPULS',
      'MAI_IMPULS',
      'JUNI_IMPULS',
      'JULI_IMPULS',
      'AUGUST_IMPULS',
      'SEPTEMBER_IMPULS',
      'OKTOBER_IMPULS',
      'NOVEMBER_IMPULS',
      'DEZEMBER_IMPULS',
    ],
    themeLabel: 'JAHRESTHEMA',
    adviceLabel: 'JAHRESRAT',
    upright: 'aufrecht',
    reversed: 'umgekehrt',
    impulseHint: 'Impuls für {month}',
    themeHint: 'Übergreifendes Thema in 1-2 Sätzen',
    adviceHint: 'Allgemeiner Rat für das Jahr, max. 3 Sätze',
    personalizationBoth: 'Der Nutzer ist ein {sun} (Sonne) mit {moon}-Mond.',
    personalizationSun: 'Der Nutzer ist ein {sun}.',
    personalizationMoon: 'Der Nutzer hat einen {moon}-Mond.',
    promptTemplate: `Erstelle eine umfassende Jahreslegung für {year} basierend auf 12 Tarot-Karten (eine pro Monat).

{personalization}

Karten:
{cardList}

Erstelle für jeden Monat einen kurzen, prägnanten Impuls (max. 2-3 Sätze), der die Energie der Karte für diesen Monat beschreibt. Zusätzlich ein übergreifendes Jahresthema und einen Jahresrat.

Der Ton sollte warmherzig, mystisch aber bodenständig sein. Keine Vorhersagen, sondern Impulse zur Selbstreflexion.

Schreibe ALLE Inhalte auf Deutsch und übernimm die Abschnitts-Labels unverändert.

Antworte EXAKT im folgenden Format:
{format}`,
    fallbackImpulse: 'Die Energie von {card} begleitet dich in diesem Monat.',
    fallbackImpulseOffline:
      'Die Energie von "{card}" ({orientation}) begleitet dich im {month}. Öffne dich für die Botschaft dieser Karte.',
    fallbackTheme: '{year} bietet dir die Chance, tiefer in deine innere Weisheit einzutauchen.',
    fallbackAdvice:
      'Nimm dir Zeit, jeden Monat die Energie der zugehörigen Karte zu reflektieren. Diese Jahreslegung ist dein persönlicher Kompass.',
  },
  en: {
    systemPrompt:
      'You are a compassionate tarot reader who writes profound annual readings in English. You weave 12 cards into one coherent overview of the year.',
    monthLabels: [
      'JANUARY_IMPULSE',
      'FEBRUARY_IMPULSE',
      'MARCH_IMPULSE',
      'APRIL_IMPULSE',
      'MAY_IMPULSE',
      'JUNE_IMPULSE',
      'JULY_IMPULSE',
      'AUGUST_IMPULSE',
      'SEPTEMBER_IMPULSE',
      'OCTOBER_IMPULSE',
      'NOVEMBER_IMPULSE',
      'DECEMBER_IMPULSE',
    ],
    themeLabel: 'YEAR_THEME',
    adviceLabel: 'YEAR_ADVICE',
    upright: 'upright',
    reversed: 'reversed',
    impulseHint: 'Impulse for {month}',
    themeHint: 'Overarching theme in 1-2 sentences',
    adviceHint: 'General advice for the year, max. 3 sentences',
    personalizationBoth: 'The person has Sun in {sun} and Moon in {moon}.',
    personalizationSun: 'The person has Sun in {sun}.',
    personalizationMoon: 'The person has Moon in {moon}.',
    promptTemplate: `Create a comprehensive annual reading for {year} based on 12 tarot cards (one per month).

{personalization}

Cards:
{cardList}

For every month write a short, precise impulse (max. 2-3 sentences) describing the energy of that month's card. Add an overarching theme for the year and one piece of advice for the year.

The tone should be warm, mystical but grounded. No predictions, but impulses for self-reflection.

Write ALL content in English and keep the section labels exactly as given.

Respond EXACTLY in this format:
{format}`,
    fallbackImpulse: 'The energy of {card} accompanies you this month.',
    fallbackImpulseOffline: 'The energy of "{card}" ({orientation}) accompanies you in {month}. Be open to the message of this card.',
    fallbackTheme: '{year} offers you the chance to dive deeper into your inner wisdom.',
    fallbackAdvice: 'Take time each month to reflect on the energy of its card. This annual reading is your personal compass.',
  },
  es: {
    systemPrompt:
      'Eres una tarotista empática que escribe lecturas anuales profundas en un español neutro y natural, tuteando a la persona. Unes 12 cartas en una visión coherente del año.',
    monthLabels: [
      'ENERO_IMPULSO',
      'FEBRERO_IMPULSO',
      'MARZO_IMPULSO',
      'ABRIL_IMPULSO',
      'MAYO_IMPULSO',
      'JUNIO_IMPULSO',
      'JULIO_IMPULSO',
      'AGOSTO_IMPULSO',
      'SEPTIEMBRE_IMPULSO',
      'OCTUBRE_IMPULSO',
      'NOVIEMBRE_IMPULSO',
      'DICIEMBRE_IMPULSO',
    ],
    themeLabel: 'TEMA_ANUAL',
    adviceLabel: 'CONSEJO_ANUAL',
    upright: 'al derecho',
    reversed: 'invertida',
    impulseHint: 'Impulso para {month}',
    themeHint: 'Tema general en 1-2 frases',
    adviceHint: 'Consejo general para el año, máx. 3 frases',
    personalizationBoth: 'La persona tiene el Sol en {sun} y la Luna en {moon}.',
    personalizationSun: 'La persona tiene el Sol en {sun}.',
    personalizationMoon: 'La persona tiene la Luna en {moon}.',
    promptTemplate: `Crea una lectura anual completa para {year} basada en 12 cartas del tarot (una por mes).

{personalization}

Cartas:
{cardList}

Para cada mes escribe un impulso breve y preciso (máx. 2-3 frases) que describa la energía de la carta de ese mes. Añade además un tema general para el año y un consejo para el año.

El tono debe ser cálido, místico pero con los pies en la tierra. Nada de predicciones, sino impulsos para la autorreflexión.

Escribe TODO el contenido en español y mantén las etiquetas de sección exactamente como se indican.

Responde EXACTAMENTE en el siguiente formato:
{format}`,
    fallbackImpulse: 'La energía de {card} te acompaña este mes.',
    fallbackImpulseOffline: 'La energía de "{card}" ({orientation}) te acompaña en {month}. Ábrete al mensaje de esta carta.',
    fallbackTheme: '{year} te ofrece la oportunidad de profundizar en tu sabiduría interior.',
    fallbackAdvice: 'Tómate tiempo cada mes para reflexionar sobre la energía de su carta. Esta lectura anual es tu brújula personal.',
  },
  fr: {
    systemPrompt:
      "Tu es une tarologue empathique qui rédige des lectures annuelles profondes en français. Tu relies 12 cartes en une vue d'ensemble cohérente de l'année.",
    monthLabels: [
      'JANVIER_IMPULSION',
      'FEVRIER_IMPULSION',
      'MARS_IMPULSION',
      'AVRIL_IMPULSION',
      'MAI_IMPULSION',
      'JUIN_IMPULSION',
      'JUILLET_IMPULSION',
      'AOUT_IMPULSION',
      'SEPTEMBRE_IMPULSION',
      'OCTOBRE_IMPULSION',
      'NOVEMBRE_IMPULSION',
      'DECEMBRE_IMPULSION',
    ],
    themeLabel: 'THEME_ANNUEL',
    adviceLabel: 'CONSEIL_ANNUEL',
    upright: "à l'endroit",
    reversed: 'inversée',
    impulseHint: 'Message pour {month}',
    themeHint: 'Thème général en 1-2 phrases',
    adviceHint: "Conseil général pour l'année, 3 phrases max.",
    personalizationBoth: 'La personne a le Soleil en {sun} et la Lune en {moon}.',
    personalizationSun: 'La personne a le Soleil en {sun}.',
    personalizationMoon: 'La personne a la Lune en {moon}.',
    promptTemplate: `Crée une lecture annuelle complète pour {year} basée sur 12 cartes de tarot (une par mois).

{personalization}

Cartes :
{cardList}

Pour chaque mois, rédige un message court et précis (2-3 phrases max.) qui décrit l'énergie de la carte du mois. Ajoute ensuite un thème général et un conseil pour l'année.

Le ton doit être chaleureux, mystique mais ancré. Pas de prédictions, mais des pistes de réflexion personnelle.

Rédige TOUT le contenu en français naturel, en tutoyant la personne, et conserve les libellés de section exactement tels quels.

Réponds EXACTEMENT dans ce format :
{format}`,
    fallbackImpulse: "L'énergie de {card} t'accompagne ce mois-ci.",
    fallbackImpulseOffline: "L'énergie de « {card} » ({orientation}) t'accompagne en {month}. Ouvre-toi au message de cette carte.",
    fallbackTheme: "{year} t'offre l'occasion d'explorer plus profondément ta sagesse intérieure.",
    fallbackAdvice:
      "Chaque mois, prends le temps de réfléchir à l'énergie de la carte du mois. Ce tirage annuel est ta boussole personnelle.",
  },
  it: {
    systemPrompt:
      "Sei una tarologa empatica che scrive letture annuali profonde in italiano. Colleghi 12 carte in una visione coerente dell'anno.",
    monthLabels: [
      'GENNAIO_IMPULSO',
      'FEBBRAIO_IMPULSO',
      'MARZO_IMPULSO',
      'APRILE_IMPULSO',
      'MAGGIO_IMPULSO',
      'GIUGNO_IMPULSO',
      'LUGLIO_IMPULSO',
      'AGOSTO_IMPULSO',
      'SETTEMBRE_IMPULSO',
      'OTTOBRE_IMPULSO',
      'NOVEMBRE_IMPULSO',
      'DICEMBRE_IMPULSO',
    ],
    themeLabel: 'TEMA_ANNUALE',
    adviceLabel: 'CONSIGLIO_ANNUALE',
    upright: 'dritta',
    reversed: 'rovesciata',
    impulseHint: 'Impulso per {month}',
    themeHint: 'Tema generale in 1-2 frasi',
    adviceHint: "Consiglio generale per l'anno, max. 3 frasi",
    personalizationBoth: 'La persona ha il Sole in {sun} e la Luna in {moon}.',
    personalizationSun: 'La persona ha il Sole in {sun}.',
    personalizationMoon: 'La persona ha la Luna in {moon}.',
    promptTemplate: `Crea una lettura annuale completa per il {year} basata su 12 carte dei tarocchi (una per mese).

{personalization}

Carte:
{cardList}

Per ogni mese scrivi un impulso breve e preciso (max. 2-3 frasi) che descriva l'energia della carta di quel mese. Aggiungi poi un tema generale per l'anno e un consiglio per l'anno.

Il tono deve essere caloroso, mistico ma concreto. Nessuna previsione, ma impulsi per la riflessione personale.

Scrivi TUTTI i contenuti in italiano e mantieni le etichette di sezione esattamente come indicate.

Rispondi ESATTAMENTE in questo formato:
{format}`,
    fallbackImpulse: "L'energia di {card} ti accompagna in questo mese.",
    fallbackImpulseOffline: 'L\'energia di "{card}" ({orientation}) ti accompagna a {month}. Apriti al messaggio di questa carta.',
    fallbackTheme: 'Il {year} ti offre la possibilità di immergerti più a fondo nella tua saggezza interiore.',
    fallbackAdvice:
      "Ogni mese prenditi del tempo per riflettere sull'energia della carta corrispondente. Questa lettura annuale è la tua bussola personale.",
  },
  tr: {
    systemPrompt:
      'Türkçe yazan, derinlikli yıllık tarot açılımları yorumlayan duyarlı bir tarot danışmanısın. 12 kartı tutarlı bir yıl özetinde birleştirirsin.',
    monthLabels: [
      'OCAK_ITKI',
      'SUBAT_ITKI',
      'MART_ITKI',
      'NISAN_ITKI',
      'MAYIS_ITKI',
      'HAZIRAN_ITKI',
      'TEMMUZ_ITKI',
      'AGUSTOS_ITKI',
      'EYLUL_ITKI',
      'EKIM_ITKI',
      'KASIM_ITKI',
      'ARALIK_ITKI',
    ],
    themeLabel: 'YIL_TEMASI',
    adviceLabel: 'YIL_TAVSIYESI',
    upright: 'düz',
    reversed: 'ters',
    impulseHint: '{month} için ilham',
    themeHint: '1-2 cümlelik genel tema',
    adviceHint: 'Yıl için genel tavsiye, en fazla 3 cümle',
    personalizationBoth: 'Kişinin Güneş burcu {sun}, Ay burcu {moon}.',
    personalizationSun: 'Kişinin Güneş burcu {sun}.',
    personalizationMoon: 'Kişinin Ay burcu {moon}.',
    promptTemplate: `{year} yılı için 12 tarot kartına (her ay için bir kart) dayanan kapsamlı bir yıllık açılım yorumu oluştur.

{personalization}

Kartlar:
{cardList}

Her ay için o ayın kartının enerjisini anlatan kısa ve öz bir ilham mesajı (en fazla 2-3 cümle) yaz. Ayrıca yılın genel temasını ve yıl için bir tavsiye ekle.

Ton sıcak, mistik ama gerçekçi olmalı. Kehanet değil, kendi üzerine düşünmeye davet eden mesajlar yaz.

TÜM içeriği Türkçe yaz ve bölüm etiketlerini aynen koru.

TAM OLARAK şu formatta yanıt ver:
{format}`,
    fallbackImpulse: '{card} kartının enerjisi bu ay sana eşlik ediyor.',
    fallbackImpulseOffline: '"{card}" ({orientation}) kartının enerjisi {month} ayında sana eşlik ediyor. Bu kartın mesajına açık ol.',
    fallbackTheme: '{year} yılı, iç bilgeliğine daha derin bir yolculuk yapman için bir fırsat sunuyor.',
    fallbackAdvice: 'Her ay o ayın kartının enerjisi üzerine düşünmek için zaman ayır. Bu yıllık açılım senin kişisel pusulan.',
  },
}

/** v1 drawTwelveCards: 12 unique Major Arcana (0–21), one per month, 30 % reversed. */
export function drawTwelveCards(rand: Rand = Math.random): AnnualCard[] {
  const available = [...Array(22).keys()]
  const cards: AnnualCard[] = []
  for (let month = 1; month <= 12; month++) {
    const index = Math.floor(rand() * available.length)
    const cardId = available.splice(index, 1)[0]
    const reversed = rand() < 0.3
    cards.push({ month, card_id: cardId, reversed })
  }
  return cards
}

function context(language: string) {
  return {
    config: ANNUAL_LANGUAGE_CONFIG[language] || ANNUAL_LANGUAGE_CONFIG[DEFAULT_LANGUAGE],
    cardNames: MAJOR_ARCANA_I18N[language] || MAJOR_ARCANA_I18N[DEFAULT_LANGUAGE],
    monthNames: MONTH_NAMES_I18N[language] || MONTH_NAMES_I18N[DEFAULT_LANGUAGE],
    zodiacNames: ZODIAC_NAMES_I18N[language] || ZODIAC_NAMES_I18N[DEFAULT_LANGUAGE],
  }
}

export interface AnnualPromptInput {
  cards: AnnualCard[]
  sunSign: string | null
  moonSign: string | null
  year: number
  language: string
}

export function buildAnnualReadingPrompt(input: AnnualPromptInput): AiRequest {
  const { config, cardNames, monthNames, zodiacNames } = context(input.language)
  const cardList = input.cards
    .map((c) => `- ${monthNames[c.month - 1]}: ${cardNames[c.card_id]} (${c.reversed ? config.reversed : config.upright})`)
    .join('\n')
  const sunSignName = input.sunSign ? zodiacNames[input.sunSign] || input.sunSign : null
  const moonSignName = input.moonSign ? zodiacNames[input.moonSign] || input.moonSign : null
  let personalization = ''
  if (sunSignName && moonSignName) personalization = fillTemplate(config.personalizationBoth, { sun: sunSignName, moon: moonSignName })
  else if (sunSignName) personalization = fillTemplate(config.personalizationSun, { sun: sunSignName })
  else if (moonSignName) personalization = fillTemplate(config.personalizationMoon, { moon: moonSignName })

  const format = [
    ...config.monthLabels.map((label, i) => `${label}: [${fillTemplate(config.impulseHint, { month: monthNames[i] })}]`),
    `${config.themeLabel}: [${config.themeHint}]`,
    `${config.adviceLabel}: [${config.adviceHint}]`,
  ].join('\n')

  return {
    model: PREVIEW_MODEL,
    system: config.systemPrompt,
    user: fillTemplate(config.promptTemplate, { year: String(input.year), personalization, cardList, format }),
    temperature: 0.8,
  }
}

export interface AnnualContent {
  messages: MonthlyImpulse[]
  overallTheme: string
  overallAdvice: string
}

/** v1 parser: every missing section gets its own fallback text. */
export function parseAnnualReading(content: string, cards: AnnualCard[], year: number, language: string): AnnualContent {
  const { config, cardNames } = context(language)
  const messages: MonthlyImpulse[] = []
  for (let i = 0; i < 12; i++) {
    const nextLabel = config.monthLabels[i + 1] || config.themeLabel
    const match = content.match(new RegExp(`${config.monthLabels[i]}:\s*(.+?)(?=${nextLabel}:|$)`, 's'))
    messages.push({
      month: i + 1,
      impulse: match ? match[1].trim() : fillTemplate(config.fallbackImpulse, { card: cardNames[cards[i].card_id] }),
    })
  }
  const themeMatch = content.match(new RegExp(`${config.themeLabel}:\s*(.+?)(?=${config.adviceLabel}:|$)`, 's'))
  const adviceMatch = content.match(new RegExp(`${config.adviceLabel}:\s*(.+?)$`, 's'))
  return {
    messages,
    overallTheme: themeMatch ? themeMatch[1].trim() : fillTemplate(config.fallbackTheme, { year: String(year) }),
    overallAdvice: adviceMatch ? adviceMatch[1].trim() : config.fallbackAdvice,
  }
}

/** v1 offline fallback (no AI answer at all). */
export function annualReadingFallback(cards: AnnualCard[], year: number, language: string): AnnualContent {
  const { config, cardNames, monthNames } = context(language)
  return {
    messages: cards.map((c) => ({
      month: c.month,
      impulse: fillTemplate(config.fallbackImpulseOffline, {
        card: cardNames[c.card_id],
        orientation: c.reversed ? config.reversed : config.upright,
        month: monthNames[c.month - 1],
      }),
    })),
    overallTheme: fillTemplate(config.fallbackTheme, { year: String(year) }),
    overallAdvice: config.fallbackAdvice,
  }
}

export async function generateAnnualContent(input: AnnualPromptInput, ai: AiChat) {
  try {
    const res = await ai(buildAnnualReadingPrompt(input))
    return { ...parseAnnualReading(res.content, input.cards, input.year, input.language), model: res.model as string | null }
  } catch (error) {
    if (isFatalAiError(error)) throw error
  }
  return { ...annualReadingFallback(input.cards, input.year, input.language), model: null }
}

export const annualReading: PersonalGenerator = {
  type: 'annualReading',
  access: 'yearly',
  periodKey: (now) => yearKey(now),
  async generate(input, ai) {
    const sunSign = input.signs.sun
    const moonSign = input.signs.moon
    const year = /^\d{4}$/.test(input.periodKey) ? Number(input.periodKey) : Number(yearKey(input.now))
    const cards = drawTwelveCards()
    const r = await generateAnnualContent({ cards, sunSign, moonSign, year, language: input.locale }, ai)
    return {
      data: {
        year,
        sun_sign: sunSign,
        moon_sign: moonSign,
        cards,
        messages: r.messages,
        overall_theme: r.overallTheme,
        overall_advice: r.overallAdvice,
      },
      sunSign,
      moonSign,
      model: r.model,
    }
  },
}
