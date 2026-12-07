import { useId } from 'react'
import { cn } from './cn'

/**
 * The 4mytarot logo (Noir & Or): a drawn mark and a set wordmark, no image file.
 *
 * Mark: two tarot cards — the front one of solid gold foil with a four-pointed star cut out of
 * it (the "4" of the name as a star), a second one fanned behind it as a foil hairline, and a
 * small spark above the fan.
 * Wordmark: "4mytarot" in the display serif — "4my" italic in gold foil ("for my"), "tarot"
 * upright — and ".com" small.
 *
 * It follows the theme through the design tokens (pale gold on black, deep gold on ivory);
 * `tone="light"` forces the dark-ground colours on dark panels of a light page. The whole
 * logo is one image for assistive technology, named "4mytarot.com". The class sets the
 * height (h-8, h-9 …); the wordmark scales with it.
 */
export function Logo({
  className,
  tone = 'auto',
}: {
  className?: string
  tone?: 'auto' | 'light'
  /** Kept for call-site compatibility: the logo is inline, there is nothing to load. */
  eager?: boolean
  id?: string
}) {
  const foil = `logo-foil-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <span
      role="img"
      aria-label="4mytarot.com"
      data-theme={tone === 'light' ? 'dark' : undefined}
      className={cn('inline-flex h-8 shrink-0 items-center gap-[0.3em] whitespace-nowrap text-[2rem] leading-none', className)}
    >
      <svg aria-hidden viewBox="2 1 42 46" fill="none" className="h-full w-auto shrink-0 overflow-visible">
        <defs>
          <linearGradient id={foil} x1="5" y1="3" x2="34" y2="45" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: 'var(--aura-1)' }} />
            <stop offset="0.45" style={{ stopColor: 'var(--aura-2)' }} />
            <stop offset="1" style={{ stopColor: 'var(--aura-3)' }} />
          </linearGradient>
        </defs>
        {/* The card behind, fanned to the right: a foil hairline. */}
        <rect x="14.5" y="6" width="24" height="36" rx="4.5" transform="rotate(14 26.5 24)" stroke={`url(#${foil})`} strokeWidth="1.5" opacity="0.6" />
        {/* The front card: solid gold foil, with a rim of the page colour that parts it from the one behind. */}
        <g transform="rotate(-6 18 24)">
          <rect x="6" y="6" width="24" height="36" rx="4.5" fill={`url(#${foil})`} stroke="var(--surface)" strokeWidth="1.6" paintOrder="stroke" />
          <rect x="8.9" y="8.9" width="18.2" height="30.2" rx="2.4" stroke="var(--surface)" strokeWidth="0.7" opacity="0.55" />
          {/* Four-pointed star, cut out of the foil */}
          <path d="M18 13Q18 24 25.4 24Q18 24 18 35Q18 24 10.6 24Q18 24 18 13Z" fill="var(--surface)" />
          <circle cx="18" cy="24" r="1.15" fill={`url(#${foil})`} />
        </g>
        {/* A spark above the fan */}
        <path d="M38.6 3.2Q38.6 7.4 41.8 7.4Q38.6 7.4 38.6 11.6Q38.6 7.4 35.4 7.4Q38.6 7.4 38.6 3.2Z" fill={`url(#${foil})`} />
      </svg>
      <span aria-hidden className="flex items-baseline font-serif text-[0.8em] tracking-[-0.01em] text-ink">
        <span className="aura-text !-mr-[0.02em] !pr-[0.06em] italic">4my</span>
        tarot
        <span className="ml-[0.1em] font-sans text-[0.4em] font-medium tracking-[0.06em] text-ink-muted">.com</span>
      </span>
    </span>
  )
}
