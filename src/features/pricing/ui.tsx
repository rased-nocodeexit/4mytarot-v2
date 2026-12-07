/**
 * Small Lumen pieces of the prices and premium pages. CSS/SVG only: no image request.
 */
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/ui/cn'

/**
 * A tarot card back in the Lumen style (ultraviolet gradient, hairline frame, the four-point
 * star glyph) with an optional icon badge in the middle. Decorative: always aria-hidden.
 */
export function LumenCardBack({
  icon: Icon,
  iconClassName,
  className,
}: {
  icon?: LucideIcon
  iconClassName?: string
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'relative block aspect-[2/3] overflow-hidden rounded-2xl bg-[linear-gradient(150deg,var(--color-uv-500),var(--color-uv-800)_70%,var(--color-ink-900))] shadow-[var(--shadow-float)] ring-1 ring-ink/10',
        className,
      )}
    >
      <span className="absolute inset-[7%] rounded-xl ring-1 ring-white/25" />
      <span className="absolute inset-0 bg-[radial-gradient(60%_45%_at_30%_15%,hsl(14_100%_75%/0.35),transparent_70%)]" />
      <svg viewBox="0 0 32 32" className="absolute left-1/2 top-[14%] w-[18%] -translate-x-1/2 text-white/70">
        <path d="M16 3c.8 6.6 3.4 9.2 10 10-6.6.8-9.2 3.4-10 10-.8-6.6-3.4-9.2-10-10 6.6-.8 9.2-3.4 10-10Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 32 32" className="absolute bottom-[14%] left-1/2 w-[18%] -translate-x-1/2 rotate-180 text-white/70">
        <path d="M16 3c.8 6.6 3.4 9.2 10 10-6.6.8-9.2 3.4-10 10-.8-6.6-3.4-9.2-10-10 6.6-.8 9.2-3.4 10-10Z" fill="currentColor" />
      </svg>
      {Icon ? (
        <span className="absolute inset-0 grid place-items-center">
          <span className={cn('grid size-[46%] max-h-14 max-w-14 place-items-center rounded-full bg-white/95 shadow-lg', iconClassName)}>
            <Icon className="size-1/2" strokeWidth={2} />
          </span>
        </span>
      ) : null}
    </span>
  )
}
