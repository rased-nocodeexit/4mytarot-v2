'use client'

import { useCallback } from 'react'
import { useI18n } from '@/i18n/client'

/** Translates zod / AdminError field codes (adminv2.commerce.err.<code>, else the code). */
export function useFieldError() {
  const { t } = useI18n()
  return useCallback(
    (codes: string[] | string | undefined | null) => {
      const code = Array.isArray(codes) ? codes[0] : codes
      if (!code) return undefined
      const key = `adminv2.commerce.err.${code}`
      const text = t(key)
      return text === key ? code : text
    },
    [t],
  )
}
