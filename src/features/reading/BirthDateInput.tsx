'use client'

import { useHydrated } from './client-utils'
import { field } from './ui'

/** Native date input (mobile pickers, keyboard, screen readers); value YYYY-MM-DD like v1's picker. */
export function BirthDateInput({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) {
  const hydrated = useHydrated()
  // Today is the upper bound; known only in the browser, so it is set after hydration.
  const max = hydrated ? new Date().toISOString().slice(0, 10) : undefined
  return <input id={id} type="date" value={value} min="1920-01-01" max={max} onChange={(e) => onChange(e.target.value)} className={field} />
}
