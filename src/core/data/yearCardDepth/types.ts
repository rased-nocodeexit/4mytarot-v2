/** Per-card depth of the year card list (see ./index.ts): love, work and the card's pitfall. */
export interface YearCardDepthTexts {
  labels: {
    /** The disclosure under each card ("Liebe, Beruf und Stolperstein"). */
    summary: string
    love: string
    work: string
    challenge: string
  }
  /** One entry per Major Arcana card (index = card id 0–21), each one or two sentences. */
  cards: { love: string; work: string; challenge: string }[]
}
