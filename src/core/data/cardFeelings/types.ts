/** What a card can say about feelings in a relationship: two or three sentences per position. */
export interface CardFeelings {
  upright: string
  reversed: string
}

export interface CardFeelingsTexts {
  /** Shown under the texts: the card reflects, it does not read another person's mind. */
  note: string
  /** By card id; only the cards without a feelings section in content/cards/<lang>/<card>.md. */
  cards: Readonly<Record<number, CardFeelings>>
}
