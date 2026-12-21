/**
 * Prompts for the generated daily and weekly horoscopes, written natively in each language
 * (never "translate this"): the computed sky as fact lines in that language, the editorial
 * line, informal address (du / you / tu / tu / tú / sen), and a strict JSON answer with six
 * sections. The previous period's text of the same sign is passed so the model does not repeat it.
 *
 * Pure module.
 */
import type { AiRequest } from '@/features/personal/generators/types'
import { WESTERN_SIGN_NAMES } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { SECTION_KEYS, factLines, longDate, weekRange, type HoroscopeSections } from './copy'
import { addDays, type HoroscopeFacts, type HoroscopeKind } from './sky'
import { SECTION_LENGTHS } from './validate'

const ELEMENT: Record<string, 'fire' | 'earth' | 'air' | 'water'> = {
  aries: 'fire', leo: 'fire', sagittarius: 'fire',
  taurus: 'earth', virgo: 'earth', capricorn: 'earth',
  gemini: 'air', libra: 'air', aquarius: 'air',
  cancer: 'water', scorpio: 'water', pisces: 'water',
}

interface PromptLang {
  system: string
  task: (kind: HoroscopeKind, sign: string, when: string) => string
  element: (sign: string, element: 'fire' | 'earth' | 'air' | 'water') => string
  factsHeader: string
  rules: (kind: HoroscopeKind) => string[]
  previousHeader: (kind: HoroscopeKind) => string
  /** Lines of a second try after a rejected draft: introduction, repeated sentences, banned words, form of address. */
  retry: { intro: string; repeated: string; banned: string; formal: string }
  answer: string
  chars: string
  sections: (kind: HoroscopeKind) => Record<(typeof SECTION_KEYS)[number], string>
}

const L: Record<Locale, PromptLang> = {
  de: {
    system:
      'Du schreibst Horoskope für 4mytarot.com: warm, klar, bodenständig, ohne Esoterik-Floskeln. Du duzt deine Leserin oder deinen Leser. Astrologie ist für dich ein Spiegel zur Selbstreflexion, keine Vorhersage. Du antwortest ausschließlich mit gültigem JSON.',
    task: (k, s, w) => (k === 'daily' ? `Schreibe das Tageshoroskop für das Sternzeichen ${s} für ${w}.` : `Schreibe das Wochenhoroskop für das Sternzeichen ${s} für die Woche ${w}.`),
    element: (s, e) => `${s} ist ein ${{ fire: 'Feuer', earth: 'Erd', air: 'Luft', water: 'Wasser' }[e]}zeichen. Lass das Temperament des Zeichens spürbar werden, damit der Text nur zu ${s} passt.`,
    factsHeader: 'Der berechnete Himmel (Zürcher Zeit). Nutze nur diese Fakten; erfinde keine weiteren Himmelsereignisse, Daten oder Uhrzeiten:',
    rules: (k) => [
      'Nenne die Fakten in einfachen Worten und mit dem Bereich, so wie sie oben stehen, z. B. „mit dem Mond in deinem 7. Bereich, dem von Partnerschaft und engen Beziehungen“. Der Überblick erwähnt den Mond, sein Zeichen und seinen Bereich.',
      k === 'weekly' ? 'Wenn du Tage nennst, dann nur die oben genannten, mit Wochentag.' : 'Uhrzeiten nur, wenn sie oben stehen.',
      'Reflexion statt Vorhersage: „kann“, „lädt ein“, „vielleicht“. Keine Gewissheiten, keine Versprechen, keine Angstmache.',
      'Keine Aussagen zu Gesundheit, Krankheit, Ernährung oder Therapie. „wellbeing“ handelt von Stimmung, Rhythmus, Pausen und dem, was dir guttut.',
      '„money“ handelt vom Umgang mit Ressourcen, Prioritäten und Wert – keine Anlage-, Kauf-, Kredit- oder Finanztipps.',
      'Keine Aussagen zu Rechtsfragen oder Schwangerschaft.',
      'Keine Anrede mit „Sie“, kein Markdown, keine Emojis, keine Überschriften im Text.',
    ],
    previousHeader: (k) => (k === 'daily' ? 'Der Text von gestern (übernimm keinen Satz daraus, wiederhole keine Bilder):' : 'Der Text der Vorwoche (übernimm keinen Satz daraus):'),
    retry: {
      intro: 'Dein erster Entwurf wurde abgelehnt. Schreibe den ganzen Text neu und halte dich dabei an Folgendes:',
      repeated: 'Diese Sätze standen schon in einem anderen Text. Verwende sie nicht, auch nicht leicht abgewandelt; sag es mit einem anderen Gedanken:',
      banned: 'Diese Wörter dürfen nicht vorkommen:',
      formal: 'Sprich durchgehend mit „du“ an, nie mit „Sie“.',
    },
    answer: 'Antworte nur mit diesem JSON-Objekt:',
    chars: 'Zeichen',
    sections: (k) => ({
      overview: k === 'daily' ? '3–4 Sätze: die Energie des Tages für dich, mit Mond, Zeichen und Bereich' : '4–6 Sätze: der Bogen der Woche, mit dem Mondlauf und den wichtigen Tagen',
      love: '2–3 Sätze zu Liebe und Beziehungen',
      career: '2–3 Sätze zu Beruf und Vorhaben',
      money: '2 Sätze zum Umgang mit Geld und Ressourcen',
      wellbeing: '2 Sätze zu Stimmung, Rhythmus und Ausgleich',
      tip: k === 'daily' ? 'ein kurzer, konkreter Impuls für den Tag (1 Satz)' : 'ein kurzer, konkreter Impuls für die Woche (1 Satz)',
    }),
  },
  en: {
    system:
      'You write horoscopes for 4mytarot.com: warm, clear and grounded, without new-age clichés. You speak to the reader directly as "you". For you, astrology is a mirror for self-reflection, not a forecast. You answer with valid JSON only.',
    task: (k, s, w) => (k === 'daily' ? `Write the daily horoscope for ${s} for ${w}.` : `Write the weekly horoscope for ${s} for the week of ${w}.`),
    element: (s, e) => `${s} is a ${e} sign. Let the sign's temperament come through so the text could only belong to ${s}.`,
    factsHeader: 'The calculated sky (Central European Time). Use only these facts; never invent other sky events, dates or times:',
    rules: (k) => [
      'Name the facts in plain words together with the house as given above, e.g. "with the Moon in your 7th house of partnership and close relationships". The overview mentions the Moon, its sign and its house.',
      k === 'weekly' ? 'If you mention days, use only the ones listed above, with their weekday.' : 'Mention clock times only if they are listed above.',
      'Reflection, not prediction: "may", "invites", "perhaps". No certainty, no promises, no fear.',
      'Nothing about health, illness, diet or therapy. "wellbeing" is about mood, rhythm, rest and what does you good.',
      '"money" is about how you handle resources, priorities and value: no investment, buying, loan or financial advice.',
      'Nothing about legal matters or pregnancy.',
      'No markdown, no emojis, no headings inside the text.',
    ],
    previousHeader: (k) => (k === 'daily' ? "Yesterday's text (do not reuse any sentence or image from it):" : "Last week's text (do not reuse any sentence from it):"),
    retry: {
      intro: 'Your first draft was rejected. Write the whole text again and keep to the following:',
      repeated: 'These sentences already stand in another text. Do not use them, not even slightly changed; make the point with a different thought:',
      banned: 'These words must not appear:',
      formal: 'Address the reader informally and directly throughout.',
    },
    answer: 'Answer with this JSON object only:',
    chars: 'characters',
    sections: (k) => ({
      overview: k === 'daily' ? "3–4 sentences: the day's energy for you, with the Moon, its sign and house" : "4–6 sentences: the arc of the week, with the Moon's path and the key days",
      love: '2–3 sentences on love and relationships',
      career: '2–3 sentences on work and plans',
      money: '2 sentences on handling money and resources',
      wellbeing: '2 sentences on mood, rhythm and balance',
      tip: k === 'daily' ? 'one short, concrete prompt for the day (1 sentence)' : 'one short, concrete prompt for the week (1 sentence)',
    }),
  },
  fr: {
    system:
      "Tu écris des horoscopes pour 4mytarot.com : chaleureux, clairs, ancrés dans le concret, sans clichés ésotériques. Tu tutoies ta lectrice ou ton lecteur. Pour toi, l'astrologie est un miroir pour réfléchir, pas une prédiction. Tu réponds uniquement avec du JSON valide.",
    task: (k, s, w) => (k === 'daily' ? `Écris l'horoscope du jour du signe ${s} pour ${w}.` : `Écris l'horoscope de la semaine du signe ${s} pour la semaine ${w}.`),
    element: (s, e) => `${s} est un signe ${{ fire: 'de feu', earth: 'de terre', air: "d'air", water: "d'eau" }[e]}. Fais sentir le tempérament du signe, pour que le texte ne convienne qu'au ${s}.`,
    factsHeader: "Le ciel calculé (heure d'Europe centrale). Utilise uniquement ces faits ; n'invente aucun autre événement céleste, aucune date ni heure :",
    rules: (k) => [
      "Cite les faits avec des mots simples et avec la maison telle qu'indiquée ci-dessus, par ex. « avec la Lune dans ta maison 7, celle du couple et des relations proches ». Le paragraphe d'ensemble mentionne la Lune, son signe et sa maison.",
      k === 'weekly' ? 'Si tu cites des jours, uniquement ceux de la liste ci-dessus, avec le jour de la semaine.' : 'Cite une heure seulement si elle figure ci-dessus.',
      'Réflexion plutôt que prédiction : « peut », « t’invite », « peut-être ». Aucune certitude, aucune promesse, rien qui fasse peur.',
      'Rien sur la santé, la maladie, l’alimentation ou une thérapie. « wellbeing » parle d’humeur, de rythme, de pauses et de ce qui te fait du bien.',
      '« money » parle de ta façon de gérer tes ressources, tes priorités et ta valeur : aucun conseil de placement, d’achat, de crédit ou financier.',
      'Rien sur des questions juridiques ou une grossesse.',
      'Pas de vouvoiement, pas de markdown, pas d’emojis, pas de titres dans le texte.',
    ],
    previousHeader: (k) => (k === 'daily' ? "Le texte d'hier (n'en reprends aucune phrase ni image) :" : 'Le texte de la semaine dernière (n’en reprends aucune phrase) :'),
    retry: {
      intro: 'Ton premier jet a été refusé. Réécris tout le texte en respectant ceci :',
      repeated: 'Ces phrases figurent déjà dans un autre texte. Ne les reprends pas, même légèrement modifiées ; exprime l’idée autrement :',
      banned: 'Ces mots ne doivent pas apparaître :',
      formal: 'Tutoie du début à la fin : « tu », « ton », « tes », jamais « vous », « votre », « vos ».',
    },
    answer: 'Réponds uniquement avec cet objet JSON :',
    chars: 'caractères',
    sections: (k) => ({
      overview: k === 'daily' ? '3 à 4 phrases : l’énergie du jour pour toi, avec la Lune, son signe et sa maison' : '4 à 6 phrases : l’arc de la semaine, avec le parcours de la Lune et les jours clés',
      love: '2 à 3 phrases sur l’amour et les relations',
      career: '2 à 3 phrases sur le travail et les projets',
      money: '2 phrases sur ta façon de gérer l’argent et les ressources',
      wellbeing: '2 phrases sur l’humeur, le rythme et l’équilibre',
      tip: k === 'daily' ? 'une idée courte et concrète pour la journée (1 phrase)' : 'une idée courte et concrète pour la semaine (1 phrase)',
    }),
  },
  it: {
    system:
      "Scrivi oroscopi per 4mytarot.com: caldi, chiari, concreti, senza frasi fatte esoteriche. Dai del tu a chi legge. Per te l'astrologia è uno specchio per riflettere, non una previsione. Rispondi solo con JSON valido.",
    task: (k, s, w) => (k === 'daily' ? `Scrivi l'oroscopo del giorno per il segno ${s} per ${w}.` : `Scrivi l'oroscopo della settimana per il segno ${s} per la settimana ${w}.`),
    element: (s, e) => `${s} è un segno ${{ fire: 'di fuoco', earth: 'di terra', air: "d'aria", water: "d'acqua" }[e]}. Fai sentire il temperamento del segno, così che il testo vada bene solo per ${s}.`,
    factsHeader: "Il cielo calcolato (ora dell'Europa centrale). Usa solo questi fatti; non inventare altri eventi celesti, date od orari:",
    rules: (k) => [
      'Riporta i fatti con parole semplici e con la casa come indicato sopra, ad es. «con la Luna nella tua casa 7, quella della coppia e delle relazioni strette». La panoramica nomina la Luna, il suo segno e la sua casa.',
      k === 'weekly' ? 'Se citi dei giorni, solo quelli elencati sopra, con il giorno della settimana.' : 'Cita un orario solo se compare sopra.',
      'Riflessione, non previsione: «può», «ti invita», «forse». Nessuna certezza, nessuna promessa, niente paura.',
      'Niente su salute, malattie, alimentazione o terapie. «wellbeing» parla di umore, ritmo, pause e di ciò che ti fa bene.',
      '«money» parla di come gestisci risorse, priorità e valore: nessun consiglio su investimenti, acquisti, prestiti o finanze.',
      'Niente su questioni legali o gravidanza.',
      'Niente forma di cortesia (Lei), niente markdown, emoji o titoli nel testo.',
    ],
    previousHeader: (k) => (k === 'daily' ? 'Il testo di ieri (non riprenderne nessuna frase né immagine):' : 'Il testo della settimana scorsa (non riprenderne nessuna frase):'),
    retry: {
      intro: 'La tua prima bozza è stata rifiutata. Riscrivi tutto il testo rispettando quanto segue:',
      repeated: 'Queste frasi compaiono già in un altro testo. Non usarle, nemmeno leggermente cambiate; esprimi il concetto con un altro pensiero:',
      banned: 'Queste parole non devono comparire:',
      formal: 'Dai sempre del tu, mai del Lei.',
    },
    answer: 'Rispondi solo con questo oggetto JSON:',
    chars: 'caratteri',
    sections: (k) => ({
      overview: k === 'daily' ? "3–4 frasi: l'energia del giorno per te, con la Luna, il suo segno e la sua casa" : "4–6 frasi: l'arco della settimana, con il percorso della Luna e i giorni chiave",
      love: "2–3 frasi su amore e relazioni",
      career: '2–3 frasi su lavoro e progetti',
      money: '2 frasi su come gestisci denaro e risorse',
      wellbeing: '2 frasi su umore, ritmo ed equilibrio',
      tip: k === 'daily' ? 'uno spunto breve e concreto per la giornata (1 frase)' : 'uno spunto breve e concreto per la settimana (1 frase)',
    }),
  },
  es: {
    system:
      'Escribes horóscopos para 4mytarot.com: cálidos, claros y con los pies en la tierra, sin tópicos esotéricos. Tuteas a quien lee. Para ti, la astrología es un espejo para reflexionar, no una predicción. Respondes solo con JSON válido.',
    task: (k, s, w) => (k === 'daily' ? `Escribe el horóscopo diario de ${s} para ${w}.` : `Escribe el horóscopo semanal de ${s} para la semana del ${w}.`),
    element: (s, e) => `${s} es un signo de ${{ fire: 'fuego', earth: 'tierra', air: 'aire', water: 'agua' }[e]}. Deja que se note el temperamento del signo, para que el texto solo encaje con ${s}.`,
    factsHeader: 'El cielo calculado (hora de Europa central). Usa solo estos hechos; no inventes otros eventos celestes, fechas ni horas:',
    rules: (k) => [
      'Menciona los hechos con palabras sencillas y con la casa tal como aparece arriba, p. ej. «con la Luna en tu casa 7, la de la pareja y las relaciones cercanas». El resumen nombra la Luna, su signo y su casa.',
      k === 'weekly' ? 'Si nombras días, solo los de la lista de arriba, con el día de la semana.' : 'Menciona horas solo si aparecen arriba.',
      'Reflexión, no predicción: «puede», «te invita», «quizá». Sin certezas, sin promesas, sin miedo.',
      'Nada sobre salud, enfermedades, alimentación o terapias. «wellbeing» trata del ánimo, el ritmo, las pausas y lo que te sienta bien.',
      '«money» trata de cómo manejas tus recursos, prioridades y valor: ningún consejo de inversión, compra, préstamo o finanzas.',
      'Nada sobre asuntos legales ni embarazo.',
      'Sin «usted», sin markdown, sin emojis, sin títulos dentro del texto.',
    ],
    previousHeader: (k) => (k === 'daily' ? 'El texto de ayer (no repitas ninguna frase ni imagen):' : 'El texto de la semana pasada (no repitas ninguna frase):'),
    retry: {
      intro: 'Tu primer borrador fue rechazado. Vuelve a escribir todo el texto y respeta lo siguiente:',
      repeated: 'Estas frases ya aparecen en otro texto. No las uses, tampoco ligeramente cambiadas; exprésalo con otra idea:',
      banned: 'Estas palabras no deben aparecer:',
      formal: 'Tutea siempre, nunca uses «usted».',
    },
    answer: 'Responde solo con este objeto JSON:',
    chars: 'caracteres',
    sections: (k) => ({
      overview: k === 'daily' ? '3–4 frases: la energía del día para ti, con la Luna, su signo y su casa' : '4–6 frases: el arco de la semana, con el recorrido de la Luna y los días clave',
      love: '2–3 frases sobre el amor y las relaciones',
      career: '2–3 frases sobre el trabajo y los proyectos',
      money: '2 frases sobre cómo manejas el dinero y los recursos',
      wellbeing: '2 frases sobre el ánimo, el ritmo y el equilibrio',
      tip: k === 'daily' ? 'una idea breve y concreta para el día (1 frase)' : 'una idea breve y concreta para la semana (1 frase)',
    }),
  },
  tr: {
    system:
      'Sen 4mytarot.com için burç yorumları yazıyorsun: sıcak, açık ve gerçekçi, ezoterik klişeler olmadan. Okura "sen" diye hitap ediyorsun. Senin için astroloji bir kehanet değil, kendini düşünmek için bir aynadır. Yalnızca geçerli JSON ile yanıt verirsin.',
    task: (k, s, w) => (k === 'daily' ? `${s} burcu için ${w} tarihli günlük yorumu yaz.` : `${s} burcu için ${w} haftasının yorumunu yaz.`),
    element: (s, e) => `${s} bir ${{ fire: 'ateş', earth: 'toprak', air: 'hava', water: 'su' }[e]} burcudur. Burcun mizacını hissettir; metin yalnızca ${s} burcuna uysun.`,
    factsHeader: 'Hesaplanmış gökyüzü (Orta Avrupa saati). Yalnızca bu bilgileri kullan; başka gök olayı, tarih ya da saat uydurma:',
    rules: (k) => [
      'Bilgileri sade bir dille ve yukarıda verildiği gibi evleriyle birlikte an, örneğin "Ay 7. evinde, ortaklık ve yakın ilişkiler alanında". Genel bakış Ay\'ı, burcunu ve evini anar.',
      k === 'weekly' ? 'Gün anıyorsan yalnızca yukarıda listelenenleri, haftanın günüyle birlikte an.' : 'Saat yalnızca yukarıda yazıyorsa an.',
      'Kehanet değil, düşünmeye davet: "-ebilir", "davet ediyor", "belki". Kesinlik yok, söz yok, korkutma yok.',
      'Sağlık, hastalık, beslenme ya da terapi hakkında hiçbir şey yazma. "wellbeing" ruh hali, ritim, mola ve sana iyi gelenlerle ilgilidir.',
      '"money" kaynakları, öncelikleri ve değeri nasıl yönettiğinle ilgilidir: yatırım, alışveriş, kredi ya da finans tavsiyesi yok.',
      'Hukuki konular ya da hamilelik hakkında hiçbir şey yazma.',
      '"Siz" diye hitap yok; markdown, emoji ve metin içinde başlık yok.',
    ],
    previousHeader: (k) => (k === 'daily' ? 'Dünkü metin (hiçbir cümlesini ya da imgesini tekrar kullanma):' : 'Geçen haftanın metni (hiçbir cümlesini tekrar kullanma):'),
    retry: {
      intro: 'İlk taslağın reddedildi. Metnin tamamını yeniden yaz ve şunlara uy:',
      repeated: 'Bu cümleler başka bir metinde zaten geçiyor. Onları kullanma, biraz değiştirerek de kullanma; düşünceyi başka bir şekilde anlat:',
      banned: 'Bu kelimeler metinde geçmemeli:',
      formal: 'Baştan sona “sen” diye hitap et, asla “siz” kullanma.',
    },
    answer: 'Yalnızca şu JSON nesnesiyle yanıt ver:',
    chars: 'karakter',
    sections: (k) => ({
      overview: k === 'daily' ? "3–4 cümle: günün senin için enerjisi; Ay, burcu ve evi ile" : "4–6 cümle: haftanın akışı; Ay'ın yolculuğu ve önemli günlerle",
      love: 'aşk ve ilişkiler üzerine 2–3 cümle',
      career: 'iş ve planlar üzerine 2–3 cümle',
      money: 'para ve kaynakları nasıl yönettiğin üzerine 2 cümle',
      wellbeing: 'ruh hali, ritim ve denge üzerine 2 cümle',
      tip: k === 'daily' ? 'gün için kısa ve somut bir öneri (1 cümle)' : 'hafta için kısa ve somut bir öneri (1 cümle)',
    }),
  },
}

/** What was wrong with a rejected draft, for the second try (./job.ts). */
export interface RetryFeedback {
  /** Sentences that already stand in the previous text or in another sign's text. */
  repeated: string[]
  /** Words on the editorial red list that the draft used. */
  banned: string[]
  /** The draft used the polite form of address. */
  formal: boolean
}

export interface PromptInput {
  kind: HoroscopeKind
  locale: Locale
  facts: HoroscopeFacts
  previous?: HoroscopeSections | null
  retry?: RetryFeedback | null
}

function retryLines(lang: PromptLang, retry: RetryFeedback | null | undefined): string[] {
  if (!retry || (!retry.repeated.length && !retry.banned.length && !retry.formal)) return []
  return [
    '',
    lang.retry.intro,
    ...(retry.repeated.length ? [`- ${lang.retry.repeated}`, ...retry.repeated.slice(0, 8).map((sentence) => `  "${sentence}"`)] : []),
    ...(retry.banned.length ? [`- ${lang.retry.banned} ${retry.banned.join(', ')}`] : []),
    ...(retry.formal ? [`- ${lang.retry.formal}`] : []),
  ]
}

/** The chat request for one sign × language × period. */
export function buildHoroscopePrompt({ kind, locale, facts, previous, retry }: PromptInput): AiRequest {
  const lang = L[locale]
  const sign = facts.forSign.sign
  const signName = WESTERN_SIGN_NAMES[locale][sign]
  const when = kind === 'daily' ? longDate(locale, facts.sky.period, true) : weekRange(locale, facts.sky.period, addDays(facts.sky.period, 6))
  const lengths = SECTION_LENGTHS[kind]
  const skeleton = Object.fromEntries(
    SECTION_KEYS.map((k) => [k, `${lang.sections(kind)[k]} (${Math.round(lengths[k][0] * 1.3)}–${Math.round(lengths[k][1] * 0.75)} ${lang.chars})`]),
  )
  const user = [
    lang.task(kind, signName, when),
    lang.element(signName, ELEMENT[sign]),
    '',
    lang.factsHeader,
    ...factLines(locale, facts).map((line) => `- ${line}`),
    '',
    ...lang.rules(kind).map((rule) => `- ${rule}`),
    ...(previous ? ['', lang.previousHeader(kind), `"${previous.overview}"`] : []),
    ...retryLines(lang, retry),
    '',
    lang.answer,
    JSON.stringify(skeleton, null, 2),
  ].join('\n')
  return {
    system: lang.system,
    user,
    json: true,
    temperature: 0.85,
    maxTokens: 4096,
    timeoutMs: 90_000,
  }
}
