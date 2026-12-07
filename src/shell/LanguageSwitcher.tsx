'use client'

import * as Popover from '@radix-ui/react-popover'
import { Globe } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { LOCALES, LOCALE_NAMES, type Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'

/**
 * Switches to the same page in another language. The server answers which translations
 * exist (/api/alternates/), so DB pages with per-language slugs land on the right URL
 * and a page without a translation falls back to that language's home.
 */
export function LanguageSwitcher({ locale, label, className }: { locale: Locale; label: string; className?: string }) {
  const pathname = usePathname()
  const [targets, setTargets] = useState<Partial<Record<Locale, string>> | null>(null)

  async function load() {
    if (targets) return
    try {
      const res = await fetch(`/api/alternates/?path=${encodeURIComponent(pathname)}`)
      setTargets(res.ok ? ((await res.json()) as Partial<Record<Locale, string>>) : {})
    } catch {
      setTargets({})
    }
  }

  return (
    <Popover.Root onOpenChange={(open) => open && load()}>
      <Popover.Trigger
        className={cn('flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold uppercase text-ink/80 transition hover:bg-ink/[0.05] hover:text-ink', className)}
        aria-label={label}
      >
        <Globe className="size-4" aria-hidden />
        {locale}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} className="z-50 w-52 rounded-3xl bg-surface-raised p-2 shadow-[var(--shadow-float)] ring-1 ring-line">
          <ul>
            {LOCALES.map((l) => (
              <li key={l}>
                <a
                  href={targets?.[l] ?? `/${l}/`}
                  hrefLang={l}
                  lang={l}
                  aria-current={l === locale ? 'true' : undefined}
                  className="flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-medium text-ink no-underline transition hover:bg-accent-soft aria-[current]:bg-accent-soft aria-[current]:text-accent"
                >
                  {LOCALE_NAMES[l].native}
                  <span className="text-xs uppercase text-ink-muted">{l}</span>
                </a>
              </li>
            ))}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
