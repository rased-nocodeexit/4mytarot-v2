import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { yesNoHeading } from './cardMeaningSections'

const LANGS = ['de', 'en', 'es', 'fr', 'it', 'tr'] as const

/**
 * The lexicon entry shows the yes/no panel ("The Star: yes or no?") above the card's deep dive
 * (content/cards/<lang>/*.md). A deep-dive h2 with the same wording printed the heading twice
 * (SEO audit 2026-12-14); the deep dive names its section differently ("… in yes-or-no questions").
 */
describe('card deep dives', () => {
  for (const lang of LANGS) {
    it(`${lang}: no h2 repeats the yes/no panel heading`, () => {
      const dir = path.join(process.cwd(), 'content/cards', lang)
      const suffix = yesNoHeading(lang, '\u0000').split('\u0000')[1]
      const offenders = fs
        .readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        .flatMap((f) => fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter((l) => l.startsWith('## ') && l.trimEnd().endsWith(suffix)).map((l) => `${f}: ${l}`))
      expect(offenders).toEqual([])
    })
  }
})
