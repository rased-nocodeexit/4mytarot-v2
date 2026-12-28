/** How the year of each year card can unfold (see ./index.ts): picture detail, chance and course. */
export interface YearCardUnfoldTexts {
  /** Short headings of the three texts. */
  labels: {
    /** Link that opens a card's texts on the page: these ones and those of yearCardDepth and yearCardReflection. */
    summary: string
    chance: string
    course: string
    symbol: string
  }
  /**
   * One entry per Major Arcana card (index = card id 0–21, 8 = Strength, 11 = Justice):
   * `symbol` = a detail of the Rider-Waite-Smith picture and what it means for a year,
   * `chance` = what comes easier than in other years, `course` = beginning, middle and end.
   */
  cards: { symbol: string; chance: string; course: string }[]
}
