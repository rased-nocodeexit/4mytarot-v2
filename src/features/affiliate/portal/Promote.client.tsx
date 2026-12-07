'use client'

import * as Tabs from '@radix-ui/react-tabs'
import { ChevronDown, Code2, Share2 } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { CopyField } from './Copy.client'
import { inputClass, labelClass } from '@/features/member/ui'
import { cn } from '@/ui/cn'

/** Website / social tabs of the share kit; both panels stay in the DOM (forceMount). */
export function ShareTabs({
  websiteLabel,
  socialLabel,
  website,
  social,
}: {
  websiteLabel: string
  socialLabel: string
  website: ReactNode
  social: ReactNode
}) {
  const tab =
    'inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-ink-muted transition hover:text-ink focus-visible:outline-2 data-[state=active]:bg-surface-raised data-[state=active]:text-ink data-[state=active]:shadow-[var(--shadow-card)] data-[state=active]:ring-1 data-[state=active]:ring-line'
  return (
    <Tabs.Root defaultValue="website">
      <Tabs.List className="mb-5 inline-flex gap-1 rounded-full bg-surface-sunken p-1 ring-1 ring-line" aria-label={`${websiteLabel} / ${socialLabel}`}>
        <Tabs.Trigger value="website" className={tab}>
          <Code2 className="size-4" aria-hidden />
          {websiteLabel}
        </Tabs.Trigger>
        <Tabs.Trigger value="social" className={tab}>
          <Share2 className="size-4" aria-hidden />
          {socialLabel}
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="website" forceMount className="space-y-4 data-[state=inactive]:hidden">
        {website}
      </Tabs.Content>
      <Tabs.Content value="social" forceMount className="space-y-4 data-[state=inactive]:hidden">
        {social}
      </Tabs.Content>
    </Tabs.Root>
  )
}

/** v1 link builder: landing page × language → tracking link with ?code=. */
export function LinkBuilder({
  targets,
  languages,
  links,
  defaultTarget,
  defaultLanguage,
  labels,
}: {
  targets: { key: string; label: string }[]
  languages: string[]
  /** `${target}:${language}` → absolute URL */
  links: Record<string, string>
  defaultTarget: string
  defaultLanguage: string
  labels: { target: string; language: string; result: string; copy: string; copied: string }
}) {
  const [target, setTarget] = useState(defaultTarget)
  const [language, setLanguage] = useState(defaultLanguage)
  const id = useId()
  const select = cn(inputClass, 'cursor-pointer appearance-none pr-11')
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={`${id}-t`} className={labelClass}>
            {labels.target}
          </label>
          <div className="relative">
            <select id={`${id}-t`} value={target} onChange={(e) => setTarget(e.target.value)} className={select}>
              {targets.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${id}-l`} className={labelClass}>
            {labels.language}
          </label>
          <div className="relative">
            <select id={`${id}-l`} value={language} onChange={(e) => setLanguage(e.target.value)} className={select}>
              {languages.map((l) => (
                <option key={l} value={l}>
                  {l.toUpperCase()}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          </div>
        </div>
      </div>
      <CopyField label={labels.result} value={links[`${target}:${language}`] ?? ''} icon="link" copyLabel={labels.copy} copiedLabel={labels.copied} />
    </div>
  )
}
