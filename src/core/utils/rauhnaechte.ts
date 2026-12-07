/**
 * Rauhnächte card ritual: twelve nights, counted here from 24/25 December to 4/5 January. The
 * count differs by region and tradition, which the page says. Pure module.
 */

export const NIGHT_COUNT = 12
const DECK_SIZE = 78

/**
 * The turn of the year a date belongs to, named by its December: 2026 for 2026/27. The old
 * season ends on 6 January, when the last night is over.
 */
export function rauhnachtSeason(today: Date): number {
  const year = today.getFullYear()
  return today.getMonth() === 0 && today.getDate() <= 6 ? year - 1 : year
}

/** "2026/27" */
export function seasonLabel(season: number): string {
  return `${season}/${String((season + 1) % 100).padStart(2, '0')}`
}

/** Label of night 0-11: "24./25. Dezember", "31. Dezember/1. Januar", "1./2. Januar". */
export function nightLabel(night: number): string {
  if (night < 7) return `${24 + night}./${25 + night}. Dezember`
  if (night === 7) return '31. Dezember/1. Januar'
  return `${night - 7}./${night - 6}. Januar`
}

/**
 * A random card that was not drawn for another night yet (all nights share one deck), or null
 * when none is left. `random` returns a number in [0, 1).
 */
export function drawNightCard(drawn: number[], random: () => number = Math.random): number | null {
  const left = Array.from({ length: DECK_SIZE }, (_, id) => id).filter((id) => !drawn.includes(id))
  return left.length ? left[Math.floor(random() * left.length)] : null
}
