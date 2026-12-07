'use client'

import { reloadIfStaleDeployment } from '@/ui/staleDeployment'
import { useRouter } from 'next/navigation'
import { useCallback, useState, useTransition } from 'react'
import { useI18n } from '@/i18n/client'
import type { ActionResult } from '../types'
import { toast } from './toast'

/** Translated message for an action error code (adminv2.error.<code>, else the code). */
export function useErrorMessage() {
  const { t } = useI18n()
  return useCallback(
    (code: string) => {
      const key = `adminv2.error.${code}`
      const text = t(key)
      return text === key ? code : text
    },
    [t],
  )
}

/**
 * Runs an admin server action with pending state, toasts and a router refresh.
 *
 *   const { run, pending } = useAdminAction(saveThing, { success: t('adminv2.toast.saved') })
 *   const result = await run(input)   // ActionResult; errors were already toasted
 */
export function useAdminAction<I, R>(
  action: (input: I) => Promise<ActionResult<R>>,
  options: { success?: string | ((data: R) => string); refresh?: boolean; onSuccess?: (data: R) => void } = {},
) {
  const router = useRouter()
  const errorMessage = useErrorMessage()
  const { t } = useI18n()
  const [pending, setPending] = useState(false)
  const [, startTransition] = useTransition()
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]> | undefined>()

  const run = useCallback(
    async (input: I): Promise<ActionResult<R>> => {
      setPending(true)
      setFieldErrors(undefined)
      let result: ActionResult<R>
      try {
        result = await action(input)
      } catch (error) {
        // Admin page from before a deployment: reload it (src/ui/staleDeployment.ts).
        reloadIfStaleDeployment(error)
        result = { ok: false, error: 'network' }
      }
      setPending(false)
      if (result.ok) {
        const msg = typeof options.success === 'function' ? options.success(result.data) : options.success
        if (msg) toast.success(msg)
        options.onSuccess?.(result.data)
        if (options.refresh !== false) startTransition(() => router.refresh())
      } else {
        setFieldErrors(result.fieldErrors)
        if (result.error === 'unauthorized') {
          router.push('/admin/login/')
        } else if (result.error === 'mfa_required') {
          router.push('/admin/mfa/')
        }
        toast.error(t('admin.common.error'), errorMessage(result.error))
      }
      return result
    },
    // options is usually an inline object; the latest one is read at call time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [action, router, errorMessage, t, options.success, options.refresh, options.onSuccess],
  )

  return { run, pending, fieldErrors }
}
