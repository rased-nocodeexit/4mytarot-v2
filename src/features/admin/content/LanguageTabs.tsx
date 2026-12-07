'use client'

import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useI18n } from '@/i18n/client'
import { LOCALES, LOCALE_NAMES, type Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { LANGUAGE_CONFIG } from '@core/i18n/types'
import { TONE_DOT } from '../ui/tones'

/**
 * v1 language tabs (flag + code) as a WAI-ARIA tablist: arrow keys / Home / End switch,
 * only the active panel is mounted (as with v1's Radix tabs). A dot marks languages that
 * already have content.
 */
export function LanguageTabs({
  value,
  onChange,
  filled,
  children,
}: {
  value: Locale
  onChange: (lang: Locale) => void
  filled?: (lang: Locale) => boolean
  children: ReactNode
}) {
  const { t } = useI18n()
  const id = useId()
  const listRef = useRef<HTMLDivElement>(null)

  const onKeyDown = (e: KeyboardEvent) => {
    const i = LOCALES.indexOf(value)
    const next =
      e.key === 'ArrowRight' ? (i + 1) % LOCALES.length : e.key === 'ArrowLeft' ? (i - 1 + LOCALES.length) % LOCALES.length : e.key === 'Home' ? 0 : e.key === 'End' ? LOCALES.length - 1 : -1
    if (next < 0) return
    e.preventDefault()
    onChange(LOCALES[next])
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
  }

  return (
    <div className="flex flex-col gap-5">
      <div
        ref={listRef}
        role="tablist"
        aria-label={t('adminv2.content.language')}
        onKeyDown={onKeyDown}
        className="relative inline-flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-md bg-surface-sunken p-1 ring-1 ring-line [scrollbar-width:none]"
      >
        {LOCALES.map((lang) => {
          const active = lang === value
          const has = filled?.(lang)
          return (
            <button
              key={lang}
              type="button"
              role="tab"
              id={`${id}-tab-${lang}`}
              aria-selected={active}
              aria-controls={`${id}-panel`}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(lang)}
              title={LOCALE_NAMES[lang].native}
              className={cn(
                'relative inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-3.5 text-[0.8125rem] font-semibold transition duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:h-9',
                active ? 'bg-surface-raised text-ink shadow-[var(--shadow-card)] ring-1 ring-line' : 'text-ink-muted hover:text-ink',
              )}
            >
              <span aria-hidden>{LANGUAGE_CONFIG[lang].flag}</span>
              <span>{lang.toUpperCase()}</span>
              {filled ? (
                <span
                  className={cn('size-1.5 rounded-full', has ? TONE_DOT.success : 'bg-ink/20')}
                  aria-label={has ? t('adminv2.content.blog.hasTranslation') : undefined}
                  aria-hidden={has ? undefined : true}
                  role={has ? 'img' : undefined}
                />
              ) : null}
            </button>
          )
        })}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${value}`} className="flex flex-col gap-4">
        {children}
      </div>
    </div>
  )
}
