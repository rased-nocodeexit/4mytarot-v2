/**
 * Conventional yes / no / maybe reading of each card (upright), as used in one-card
 * "Ja/Nein" tarot. Index = card id (0-21 major, then Ace…10, Page, Knight, Queen, King
 * of wands, cups, swords, pentacles). Shared by the lexicon pages, the yes/no tool and
 * scripts/prerender-db-pages.ts.
 */
import type { Language } from '../i18n/types'

export type YesNo = 'yes' | 'no' | 'maybe'

const Y: YesNo = 'yes'
const N: YesNo = 'no'
const M: YesNo = 'maybe'

// prettier-ignore
export const TAROT_YES_NO: YesNo[] = [
  // Major: Fool, Magician, High Priestess, Empress, Emperor, Hierophant, Lovers, Chariot,
  // Strength, Hermit, Wheel, Justice, Hanged Man, Death, Temperance, Devil, Tower, Star,
  // Moon, Sun, Judgement, World
  Y, Y, M, Y, Y, M, Y, Y, Y, M, Y, M, M, N, Y, N, N, Y, N, Y, Y, Y,
  // Wands: Ace … 10, Page, Knight, Queen, King
  Y, Y, Y, Y, N, Y, M, Y, M, N, Y, Y, Y, Y,
  // Cups
  Y, Y, Y, M, N, Y, M, N, Y, Y, Y, Y, Y, Y,
  // Swords
  Y, M, N, M, N, M, N, N, N, N, M, M, M, M,
  // Pentacles
  Y, M, Y, M, N, Y, M, Y, Y, Y, Y, Y, Y, Y,
]

export const YES_NO_LABELS: Record<Language, Record<YesNo, string> & { heading: string }> = {
  de: { yes: 'Ja', no: 'Nein', maybe: 'Vielleicht', heading: 'Ja oder Nein?' },
  en: { yes: 'Yes', no: 'No', maybe: 'Maybe', heading: 'Yes or no?' },
  es: { yes: 'Sí', no: 'No', maybe: 'Quizás', heading: '¿Sí o no?' },
  it: { yes: 'Sì', no: 'No', maybe: 'Forse', heading: 'Sì o no?' },
  fr: { yes: 'Oui', no: 'Non', maybe: 'Peut-être', heading: 'Oui ou non ?' },
  tr: { yes: 'Evet', no: 'Hayır', maybe: 'Belki', heading: 'Evet mi hayır mı?' },
}

/** One sentence explaining the card's answer, phrased as a reflection rather than a prophecy. */
export function yesNoExplanation(language: Language, card: string, answer: YesNo): string {
  const t = {
    de: {
      yes: `${card} steht bei einer Ja/Nein-Frage für ein Ja: Die Energie der Karte unterstützt dein Vorhaben.`,
      no: `${card} steht bei einer Ja/Nein-Frage eher für ein Nein: Prüfe, was dich gerade bremst oder warnt.`,
      maybe: `${card} gibt bei einer Ja/Nein-Frage kein klares Signal: Die Antwort hängt von deinem nächsten Schritt ab.`,
    },
    en: {
      yes: `In a yes/no question, ${card} stands for yes: the card's energy supports what you have in mind.`,
      no: `In a yes/no question, ${card} leans towards no: look at what is holding you back or warning you.`,
      maybe: `In a yes/no question, ${card} gives no clear signal: the answer depends on your next step.`,
    },
    es: {
      yes: `En una pregunta de sí o no, ${card} significa sí: la energía de la carta apoya tu propósito.`,
      no: `En una pregunta de sí o no, ${card} tiende al no: observa qué te frena o te advierte.`,
      maybe: `En una pregunta de sí o no, ${card} no da una señal clara: la respuesta depende de tu próximo paso.`,
    },
    it: {
      yes: `In una domanda sì o no, ${card} indica sì: l'energia della carta sostiene il tuo intento.`,
      no: `In una domanda sì o no, ${card} tende al no: osserva cosa ti frena o ti mette in guardia.`,
      maybe: `In una domanda sì o no, ${card} non dà un segnale chiaro: la risposta dipende dal tuo prossimo passo.`,
    },
    fr: {
      yes: `Pour une question oui/non, ${card} signifie oui : l'énergie de la carte soutient ton projet.`,
      no: `Pour une question oui/non, ${card} penche vers le non : regarde ce qui te freine ou te met en garde.`,
      maybe: `Pour une question oui/non, ${card} ne donne pas de signal clair : la réponse dépend de ta prochaine étape.`,
    },
    tr: {
      yes: `Evet/hayır sorusunda ${card} evet anlamına gelir: kartın enerjisi niyetini destekler.`,
      no: `Evet/hayır sorusunda ${card} hayıra yakındır: seni neyin durdurduğuna ya da uyardığına bak.`,
      maybe: `Evet/hayır sorusunda ${card} net bir işaret vermez: cevap bir sonraki adımına bağlıdır.`,
    },
  }
  return t[language][answer]
}
