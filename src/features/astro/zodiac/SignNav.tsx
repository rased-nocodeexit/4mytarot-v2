import { cn } from '@/ui/cn'
import { h2Class } from '@/ui/page'
import { SignMedallion } from '../lumen'
import type { Tint } from './tints'

/** v1 "Andere Sternzeichen / Andere Tierzeichen": every other sign as a small raised tile. */
export function SignNav({
  title,
  items,
  as: Heading = 'h2',
  emoji = false,
}: {
  title: string
  items: { key: string; href: string; name: string; symbol: string; tint: Tint }[]
  as?: 'h2' | 'h3'
  /** Chinese animals are emoji, zodiac signs line glyphs. */
  emoji?: boolean
}) {
  return (
    <nav aria-labelledby="other-signs" className="py-10 sm:py-14">
      <Heading id="other-signs" className={cn(Heading === 'h2' ? h2Class : 'text-2xl text-ink', 'mb-8 sm:mb-10')}>
        {title}
      </Heading>
      <ul className="grid grid-cols-3 gap-2.5 min-[480px]:grid-cols-4 sm:gap-3 md:grid-cols-6">
        {items.map((s) => (
          <li key={s.key}>
            <SignMedallion href={s.href} tint={s.tint} symbol={s.symbol} emoji={emoji} name={s.name} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
