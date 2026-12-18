import { Pressable } from 'react-native';

import { haptics } from '@/lib/haptics';

import { Icon, type IconName } from './Icon';
import { AppText } from './Text';
import { makeStyles, useTheme } from './ThemeProvider';
import { fonts, HIT, radius, space } from './theme';

/** Selectable pill: filters, topics, moods. */
export function Chip({
  label,
  selected,
  onPress,
  accessibilityLabel,
  icon,
  small,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  icon?: IconName;
  small?: boolean;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      hitSlop={4}
      style={({ pressed }) => [styles.chip, small && styles.small, selected && styles.selected, pressed && styles.pressed]}
    >
      {icon ? <Icon name={icon} size={15} color={selected ? colors.accentInk : colors.accent} /> : null}
      <AppText style={[styles.label, small && styles.labelSmall, selected && styles.labelSelected]}>{label}</AppText>
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  chip: {
    minHeight: HIT - 4,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs + 2,
  },
  small: { minHeight: 34, paddingHorizontal: space.md, paddingVertical: space.xs },
  selected: { backgroundColor: c.accent, borderColor: c.accent },
  pressed: { opacity: 0.8 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 18, color: c.ink },
  labelSmall: { fontSize: 13 },
  labelSelected: { color: c.accentInk },
}));
