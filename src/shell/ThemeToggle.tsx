'use client'

import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Check, Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/ui/cn'

export const THEME_KEY = '4mytarot-theme'

type Choice = 'light' | 'dark' | 'system'

/**
 * Runs before first paint (inlined in <head>): applies the stored theme so there is no
 * flash. Dark is the default (Nocturne); v1 stored the choice under next-themes' key "theme".
 * "system" (v1's third option) follows the device setting.
 */
export const themeInitScript = `try{var t=localStorage.getItem('${THEME_KEY}')||localStorage.getItem('theme');if(t==='system'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t}}catch(e){}`

const systemTheme = () => (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')

/** Applies a theme to the document (and the browser chrome colour). */
function apply(theme: 'light' | 'dark') {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f8f4ea' : '#060605')
}

function store(choice: Choice) {
  try {
    localStorage.setItem(THEME_KEY, choice)
  } catch {}
}

export interface ThemeLabels {
  light: string
  dark: string
  system: string
  lightEnabled: string
  darkEnabled: string
  systemEnabled: string
}

const triggerClass = 'grid size-10 place-items-center rounded-full text-ink/80 transition hover:bg-ink/[0.05] hover:text-ink'

/**
 * Theme switch. With `options` it is v1's menu (light, dark, system) and announces the
 * change like v1's toast did; without, a plain light/dark toggle (admin).
 */
export function ThemeToggle({ label, className, options }: { label: string; className?: string; options?: ThemeLabels }) {
  if (options) return <ThemeMenu label={label} className={className} options={options} />

  function toggle() {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
    apply(next)
    store(next)
  }
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className={cn(triggerClass, className)}>
      <Sun className="hidden size-[1.15rem] dark:block" aria-hidden />
      <Moon className="block size-[1.15rem] dark:hidden" aria-hidden />
    </button>
  )
}

function ThemeMenu({ label, className, options }: { label: string; className?: string; options: ThemeLabels }) {
  /** The stored choice; read after mount (the server does not know it). */
  const [choice, setChoice] = useState<Choice | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let stored: string | null = null
    try {
      stored = localStorage.getItem(THEME_KEY) || localStorage.getItem('theme')
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setChoice(stored === 'light' || stored === 'system' ? stored : 'dark')
  }, [])

  // In "system" mode the page follows the device when its setting changes.
  useEffect(() => {
    if (choice !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: light)')
    const sync = () => apply(systemTheme())
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [choice])

  // The confirmation fades after two seconds (v1 toast duration).
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 2000)
    return () => window.clearTimeout(timer)
  }, [message])

  function choose(next: Choice) {
    if (next === choice) return
    apply(next === 'system' ? systemTheme() : next)
    store(next)
    setChoice(next)
    setMessage(next === 'system' ? options.systemEnabled : next === 'dark' ? options.darkEnabled : options.lightEnabled)
  }

  const items: { id: Choice; icon: LucideIcon; text: string }[] = [
    { id: 'light', icon: Sun, text: options.light },
    { id: 'dark', icon: Moon, text: options.dark },
    { id: 'system', icon: Monitor, text: options.system },
  ]

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger aria-label={label} title={label} className={cn(triggerClass, className)}>
          {choice === 'system' ? (
            <Monitor className="size-[1.15rem]" aria-hidden />
          ) : (
            <>
              <Sun className="hidden size-[1.15rem] dark:block" aria-hidden />
              <Moon className="block size-[1.15rem] dark:hidden" aria-hidden />
            </>
          )}
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="end" sideOffset={8} className="z-50 min-w-44 rounded-3xl bg-surface-raised p-2 shadow-[var(--shadow-float)] ring-1 ring-line">
            <DropdownMenu.RadioGroup value={choice ?? undefined} onValueChange={(value) => choose(value as Choice)}>
              {items.map((item) => (
                <DropdownMenu.RadioItem
                  key={item.id}
                  value={item.id}
                  className="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-ink outline-none data-[highlighted]:bg-accent-soft data-[highlighted]:text-accent"
                >
                  <item.icon className="size-4" aria-hidden />
                  <span className="flex-1">{item.text}</span>
                  <DropdownMenu.ItemIndicator>
                    <Check className="size-4 text-accent" aria-hidden />
                  </DropdownMenu.ItemIndicator>
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {/* Confirmation of the change (v1 showed a toast); also read out by screen readers. */}
      <span
        role="status"
        aria-live="polite"
        className={cn(
          'pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-surface-raised px-4 py-2.5 text-sm font-medium text-ink shadow-[var(--shadow-float)] ring-1 ring-line transition duration-300',
          message ? 'opacity-100' : 'translate-y-2 opacity-0',
        )}
      >
        {message}
      </span>
    </>
  )
}
