'use client'

import type { ReactNode } from 'react'
import { useSignOutSubmit } from './signOut.client'

/** The sign-out form for server components: posts without JavaScript, asks first with it. */
export function SignOutForm({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const onSubmit = useSignOutSubmit(label)
  return (
    <form action="/api/auth/signout" method="post" onSubmit={onSubmit} className={className}>
      {children}
    </form>
  )
}
