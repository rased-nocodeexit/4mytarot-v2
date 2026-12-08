/**
 * Server-rendered layout diagram of a spread: numbered card slots in the order
 * they are laid out and read (the tool's own SpreadDiagram is a tiny client-only thumbnail
 * without numbers). Pure CSS, decorative (the positions are listed as text next to it).
 */
import { cn } from '@/ui/cn'
import type { Spread } from '@/routes/calendar'
import { DIAGRAMS } from './logic'

export function SpreadDiagram({ id, size = 'lg', className }: { id: Spread; size?: 'sm' | 'lg'; className?: string }) {
  const { width, height, card, slots } = DIAGRAMS[id]
  const pctX = (v: number) => `${(v / width) * 100}%`
  const pctY = (v: number) => `${(v / height) * 100}%`
  return (
    <div
      aria-hidden
      className={cn('relative isolate overflow-hidden rounded-3xl bg-surface-sunken ring-1 ring-line', size === 'lg' ? 'p-5 sm:p-8' : 'p-3', className)}
    >
      <div className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <div className="relative w-full" style={{ aspectRatio: `${width} / ${height}`, containerType: 'inline-size' }}>
        {slots.map((slot, i) => (
          <span
            key={i}
            className={cn(
              'absolute block aspect-[2/3] -translate-x-1/2 -translate-y-1/2 rounded-[10%] shadow-[var(--shadow-card)]',
              slot.crossing
                ? 'z-10 bg-accent-soft ring-1 ring-accent/50 backdrop-blur-sm'
                : slot.optional
                  ? 'border border-dashed border-accent/60 bg-accent-soft/50'
                  : 'bg-surface-raised ring-1 ring-line',
            )}
            style={{ left: pctX(slot.x), top: pctY(slot.y), width: pctX(card), rotate: slot.crossing ? '90deg' : undefined }}
          />
        ))}
        {slots.map((slot, i) => (
          <span
            key={`n${i}`}
            className="absolute z-20 grid aspect-square -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-surface font-serif leading-none text-accent ring-1 ring-accent/40"
            style={{
              left: pctX(slot.x + (slot.labelDx ?? 0)),
              top: pctY(slot.y + (slot.labelDy ?? 0)),
              // Badge and numeral scale with the box (container query units), within readable limits.
              width: `clamp(${size === 'lg' ? '1.5rem' : '1.1rem'}, ${card * 0.55}cqw, 2.5rem)`,
              fontSize: `clamp(${size === 'lg' ? '0.8rem' : '0.65rem'}, ${card * 0.32}cqw, 1.4rem)`,
            }}
          >
            {i + 1}
          </span>
        ))}
      </div>
    </div>
  )
}
