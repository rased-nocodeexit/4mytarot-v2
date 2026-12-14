/** One icon per reading-tool layout (layout step, ready screen, spreads library). */
import { Briefcase, CloudMoon, Compass, Contrast, Flame, Flower2, Heart, Magnet, Moon, Orbit, Sparkles, Star, TreeDeciduous, type LucideIcon } from 'lucide-react'
import type { LayoutType } from './logic'

export const LAYOUT_ICON: Record<LayoutType, LucideIcon> = {
  basic: Sparkles,
  loveCross: Heart,
  celticCross: Moon,
  celticCross10: Star,
  decisionMirror: Compass,
  fourElements: Flame,
  dreamInterpretation: CloudMoon,
  // The magnet glyph is a horseshoe.
  horseshoe: Magnet,
  chakra: Flower2,
  shadowWork: Contrast,
  careerGuidance: Briefcase,
  treeOfLife: TreeDeciduous,
  astroHouses: Orbit,
}
