/**
 * Test helpers: well-formed generated texts that pass the validator (German and English),
 * built so every sentence names the sign and the period (no duplicates between signs/days),
 * and a mocked AI that reads sign, period and house back out of the prompt.
 */
import type { AiChat, AiRequest } from '@/features/personal/generators/types'
import type { HoroscopeSections } from './copy'

export function germanSections(sign: string, when: string, house: number, moonSign = 'Fischen'): HoroscopeSections {
  return {
    overview: `Für dich als ${sign} steht der Mond am ${when} in den ${moonSign}, in deinem ${house}. Bereich, und das lädt dich ein, genauer hinzuschauen, was dir wirklich wichtig ist. Du kannst dir am ${when} als ${sign} Zeit nehmen, um deine Gedanken in Ruhe zu ordnen. Vielleicht merkst du als ${sign} am ${when}, dass ein kleiner Schritt mehr bewegt als ein großer Plan. Die Tage um den ${when} geben dir als ${sign} auch Raum, zu bemerken, welche kleine Gewohnheit dich am besten trägt.`,
    love: `In der Liebe kann ${sign} am ${when} spüren, wie gut ein offenes Gespräch tut. Vielleicht findest du als ${sign} am ${when} die Worte für etwas, das du schon länger mit dir trägst.`,
    career: `Im Beruf lädt dich der ${when} als ${sign} ein, eine Aufgabe zu Ende zu bringen, bevor du die nächste beginnst. So bleibt dir als ${sign} am ${when} mehr Raum für das, was dir wichtig ist.`,
    money: `Beim Umgang mit deinen Ressourcen kann ${sign} am ${when} prüfen, wofür du deine Energie und dein Geld wirklich einsetzen möchtest.`,
    wellbeing: `Für dein Wohlbefinden tut dir als ${sign} am ${when} ein ruhiger Abend gut, an dem du dir bewusst eine Pause gönnst.`,
    tip: `Schreib dir als ${sign} am ${when} einen Satz auf, der dich durch den Tag trägt.`,
  }
}

export function englishSections(sign: string, when: string, house: number, moonSign = 'Pisces'): HoroscopeSections {
  return {
    overview: `For you as ${sign} on ${when}, the Moon is in ${moonSign}, your ${house}th house, and that invites you to look closely at what really matters to you. On ${when} you can take time as ${sign} to sort your thoughts in peace. Perhaps you notice as ${sign} on ${when} that a small step moves more than a big plan does. The days around ${when} also give you as ${sign} room to notice which small habit carries you best.`,
    love: `In love, ${sign} may feel on ${when} how good an open conversation can be. Perhaps you find as ${sign} on ${when} the words for something you have carried with you for a while.`,
    career: `At work, ${when} invites you as ${sign} to finish one task before you start the next one. That leaves you as ${sign} more room on ${when} for what is important to you.`,
    money: `With your resources, ${sign} can check on ${when} where you really want to put your energy and your attention.`,
    wellbeing: `For your wellbeing, a quiet evening on ${when} may do you good as ${sign}, with a pause you give yourself on purpose.`,
    tip: `On ${when}, write down one sentence as ${sign} that carries you through the day.`,
  }
}

/** Mock AI: answers in the prompt's language with a valid text for the sign / period / house it finds. */
export function mockAi(opts: { answer?: (req: AiRequest, call: number) => string | Error } = {}): AiChat & { calls: AiRequest[] } {
  const calls: AiRequest[] = []
  const fn = (async (req: AiRequest) => {
    calls.push(req)
    const custom = opts.answer?.(req, calls.length)
    if (custom instanceof Error) throw custom
    if (typeof custom === 'string') return { content: custom, model: 'mock-model' }
    const de = req.user.match(/Sternzeichen (\S+) für (.+?)\./)
    const en = req.user.match(/horoscope for (\S+) for (?:the week of )?(.+?)\./)
    const house = Number(req.user.match(/\((\d+)(?:\. Bereich|\w\w house)/)?.[1] ?? 1)
    const sections = de ? germanSections(de[1], de[2], house) : en ? englishSections(en[1], en[2], house) : null
    return { content: JSON.stringify(sections), model: 'mock-model' }
  }) as AiChat & { calls: AiRequest[] }
  fn.calls = calls
  return fn
}
