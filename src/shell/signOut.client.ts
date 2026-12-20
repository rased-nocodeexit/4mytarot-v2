'use client'

import { useCallback } from 'react'
import { useI18n } from '@/i18n/client'
import { confirmDialog } from '@/ui/dialog'

/** Posts the sign-out form (POST /api/auth/signout, the same request as the plain form). */
function submitSignOut() {
  const form = document.createElement('form')
  form.method = 'post'
  form.action = '/api/auth/signout'
  form.hidden = true
  document.body.appendChild(form)
  form.submit()
}

/**
 * Sign-out with the site's confirm dialog ("Abmelden?" — readings and the journal stay).
 * The forms keep working without JavaScript; with it, their submit asks first.
 */
export function useSignOut(label: string) {
  const { t } = useI18n()
  return useCallback(async () => {
    const ok = await confirmDialog({
      icon: 'logout',
      title: t('dialog.signOut.title'),
      description: t('dialog.signOut.text'),
      confirmLabel: label,
    })
    if (ok) submitSignOut()
  }, [label, t])
}

/** onSubmit for a sign-out <form>: prevents the plain post and asks first. */
export function useSignOutSubmit(label: string) {
  const signOut = useSignOut(label)
  return useCallback(
    (event: { preventDefault: () => void }) => {
      event.preventDefault()
      void signOut()
    },
    [signOut],
  )
}
