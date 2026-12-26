/** Personal year arithmetic, without the texts (the calculator on the page is a client component). */

/** "14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10 → 1 + 0 = 1" */
export function personalYearCalc(day: number, month: number, year: number): { calc: string; result: number } {
  let n = day + month + year
  const steps = [`${day} + ${month} + ${year} = ${n}`]
  while (n > 9) {
    const digits = String(n).split('').map(Number)
    n = digits.reduce((a, b) => a + b, 0)
    steps.push(`${digits.join(' + ')} = ${n}`)
  }
  return { calc: steps.join(' → '), result: n }
}
