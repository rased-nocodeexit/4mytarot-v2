/** Texts of one language for the year card result and the method section (see ./index.ts). */
export interface YearCardReflectionTexts {
  /** Headings in the calculator result. */
  labels: {
    /** Above the calculation path ("14 + 3 + 2027 = 2044 → … → Rad des Schicksals (X)"). */
    path: string
    /** Above the card's reflection questions. */
    questions: string
    /** Above the card's practical example. */
    example: string
  }
  /** The page section on how we calculate and why other calculators can differ. */
  method: {
    title: string
    /** Our method, paragraph by paragraph (no placeholders). */
    ours: string[]
    differTitle: string
    /**
     * Why other calculators can give another card. The first item uses {ourSteps} {ourCard}
     * {digitSteps} {digitCard}: the worked example 14 March 2027 (methodExample in ./index.ts).
     */
    differ: { title: string; text: string }[]
    /** Closing sentence: no method is "right", keep to one. */
    note: string
  }
  /** One entry per Major Arcana card (index = card id 0–21). */
  cards: {
    /** Two or three questions to carry through a year under this card. */
    questions: string[]
    /** One concrete way to work with the card through the year. */
    example: string
  }[]
}
