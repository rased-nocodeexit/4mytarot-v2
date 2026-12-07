/**
 * Building blocks of the public share pages (src/features/share). Server components on the
 * page kit (src/ui/page.tsx) and the astro visuals (src/features/astro/lumen.tsx).
 */
import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { CHINESE_ZODIAC_SIGNS } from '@core/data/chineseZodiacSigns'
import { getZodiacSign } from '@core/data/zodiacSigns'
import { SignBadge } from '@/features/astro/lumen'
import { CHINESE_TINTS, WESTERN_TINTS, type Tint } from '@/features/astro/zodiac/tints'
import { cn } from '@/ui/cn'

export interface SignVisual {
  tint: Tint
  symbol: string
  emoji?: boolean
}

export function westernVisual(sign: string | null | undefined): SignVisual | null {
  const z = sign ? getZodiacSign(sign) : undefined
  return z ? { tint: WESTERN_TINTS[z.element], symbol: z.symbol } : null
}

export function chineseVisual(sign: string | null | undefined): SignVisual | null {
  const c = sign ? CHINESE_ZODIAC_SIGNS.find((s) => s.key === sign) : undefined
  return c ? { tint: CHINESE_TINTS[c.element], symbol: c.emoji, emoji: true } : null
}

/** Labelled sign chip: orb + small caps label + name. */
export function SignFact({ label, name, visual }: { label: string; name: string; visual: SignVisual | null }) {
  return (
    <span className="inline-flex items-center gap-3 rounded-2xl bg-surface-raised/85 py-2 pl-2 pr-4 shadow-[var(--shadow-card)] ring-1 ring-line backdrop-blur">
      {visual ? <SignBadge tint={visual.tint} symbol={visual.symbol} emoji={visual.emoji} size="sm" /> : null}
      <span className="leading-tight">
        <span className="block text-[0.68rem] font-bold uppercase tracking-[0.16em] text-ink-muted">{label}</span>
        <span className="block font-serif text-[1.05rem] font-[450] text-ink">{name}</span>
      </span>
    </span>
  )
}

/** Long AI text: one comfortable reading column. */
export function ReadingText({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('max-w-3xl whitespace-pre-line text-[1.06rem] leading-[1.85] text-ink/90', className)}>{children}</p>
}

/** The small disclaimer under a shared analysis. */
export function ShareNotice({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 flex items-start gap-3 rounded-2xl bg-surface-sunken px-4 py-3 text-sm leading-relaxed text-ink-muted ring-1 ring-line">
      <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
      {children}
    </p>
  )
}

/** Placeholder while a shared analysis loads (request-time data inside a Suspense boundary). */
export function ShareSkeleton() {
  const bar = 'animate-pulse rounded-full bg-ink/[0.07] motion-reduce:animate-none dark:bg-white/10'
  return (
    <div aria-busy="true" className="py-12 sm:py-16">
      <div className={cn(bar, 'h-7 w-40')} />
      <div className={cn(bar, 'mt-6 h-14 w-full max-w-xl rounded-2xl')} />
      <div className={cn(bar, 'mt-4 h-5 w-full max-w-md')} />
      <div className="mt-10 h-72 animate-pulse rounded-3xl bg-surface-raised ring-1 ring-line motion-reduce:animate-none" />
    </div>
  )
}
