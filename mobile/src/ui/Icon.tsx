import { Ionicons } from '@expo/vector-icons';
import type { ColorValue } from 'react-native';

import { useTheme } from './ThemeProvider';

export type IconName = keyof typeof Ionicons.glyphMap;

/** An Ionicons glyph, decorative by default (hidden from screen readers), accent colour unless given. */
export function Icon({ name, size = 22, color, label }: { name: IconName; size?: number; color?: ColorValue; label?: string }) {
  const { colors } = useTheme();
  return (
    <Ionicons
      name={name}
      size={size}
      color={(color ?? colors.accent) as string}
      accessibilityLabel={label}
      accessibilityElementsHidden={!label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
    />
  );
}
