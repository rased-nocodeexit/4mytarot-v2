'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { Locale } from '@/routes/locales'

type Messages = Record<string, string | readonly string[]>
type Vars = Record<string, string | number>

interface I18nValue {
  locale: Locale
  messages: Messages
}

const I18nContext = createContext<I18nValue | null>(null)

/**
 * Client-side translations. A server component picks the keys a client subtree needs
 * (pickMessages) and passes them here; nested providers merge their messages.
 */
export function I18nProvider({ locale, messages, children }: I18nValue & { children: ReactNode }) {
  const parent = useContext(I18nContext)
  const value = useMemo(
    () => ({ locale, messages: parent ? { ...parent.messages, ...messages } : messages }),
    [locale, messages, parent],
  )
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

function interpolate(text: string, vars?: Vars) {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match))
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>')
  const { locale, messages } = ctx
  return useMemo(
    () => ({
      locale,
      /** Variant 0 for list values, or the variant chosen by `index` (e.g. a random pick after mount). */
      t: (key: string, vars?: Vars, index = 0) => {
        const value = messages[key]
        if (value === undefined) return key
        if (Array.isArray(value)) return interpolate(value[index % value.length] ?? key, vars)
        return interpolate(value as string, vars)
      },
      raw: (key: string) => messages[key],
    }),
    [locale, messages],
  )
}
