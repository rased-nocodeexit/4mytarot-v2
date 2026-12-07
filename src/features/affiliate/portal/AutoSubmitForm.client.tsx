'use client'

import type { ReactNode } from 'react'

/** GET filter form that applies a changed <select> immediately (v1 filtered live); works without JS via its submit button. */
export function AutoSubmitForm({ children, className, label }: { children: ReactNode; className?: string; label: string }) {
  return (
    <form
      method="get"
      role="search"
      aria-label={label}
      className={className}
      onChange={(e) => {
        if (e.target instanceof HTMLSelectElement) e.currentTarget.requestSubmit()
      }}
    >
      {children}
    </form>
  )
}
