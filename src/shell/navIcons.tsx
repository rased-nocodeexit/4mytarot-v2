import {
  BookOpen,
  Cake,
  Calendar,
  Compass,
  Crown,
  Gift,
  Globe2,
  Handshake,
  Hash,
  Heart,
  HelpCircle,
  Images,
  Info,
  Layers,
  LayoutGrid,
  Link2,
  Mail,
  Moon,
  Orbit,
  Scale,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  Tag,
  ToggleRight,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/ui/cn'
import type { NavIcon, NavLink } from './navigation'

const ICONS: Record<NavIcon, LucideIcon> = {
  reading: Sparkles,
  gift: Gift,
  sun: Sun,
  yesno: ToggleRight,
  calendar: Calendar,
  snow: Snowflake,
  book: BookOpen,
  layers: Layers,
  grid: LayoutGrid,
  link: Link2,
  image: Images,
  compass: Compass,
  globe: Globe2,
  help: HelpCircle,
  star: Star,
  moon: Moon,
  user: UserRound,
  yinyang: Orbit,
  scale: Scale,
  tag: Tag,
  crown: Crown,
  info: Info,
  mail: Mail,
  handshake: Handshake,
  heart: Heart,
  cake: Cake,
  hash: Hash,
}

/** Small rounded tile with the link's icon or zodiac glyph (decorative). */
export function NavGlyph({ item, className, dark = false }: { item: NavLink; className?: string; dark?: boolean }) {
  const Icon = item.icon ? ICONS[item.icon] : null
  if (!Icon && !item.glyph) return null
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-xl ring-1 transition',
        dark
          ? 'bg-white/[0.06] text-uv-200 ring-white/10 group-hover/link:bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] group-hover/link:text-white group-hover/link:ring-uv-400/50'
          : 'bg-surface-sunken text-accent ring-line group-hover/link:bg-accent group-hover/link:text-accent-ink group-hover/link:ring-accent',
        className,
      )}
    >
      {Icon ? <Icon className="size-[1.05rem]" strokeWidth={1.8} /> : <span className="font-serif text-lg leading-none">{item.glyph}</span>}
    </span>
  )
}
