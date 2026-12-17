import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from './Text';
import { colors, HIT, radius, space } from './theme';

type IconName = keyof typeof Ionicons.glyphMap;

/** A row that opens a screen: icon (or glyph), title, one line of explanation, chevron. */
export function NavRow({ icon, glyph, title, text, onPress, right }: { icon?: IconName; glyph?: string; title: string; text?: string; onPress: () => void; right?: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={text ? `${title}. ${text}` : title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.icon} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {glyph ? <AppText style={styles.glyph}>{glyph}</AppText> : icon ? <Ionicons name={icon} size={22} color={colors.accent} /> : null}
      </View>
      <View style={styles.body}>
        <AppText variant="bodyStrong">{title}</AppText>
        {text ? (
          <AppText variant="small" muted>
            {text}
          </AppText>
        ) : null}
      </View>
      {right}
      <Ionicons name="chevron-forward" size={18} color={colors.inkMuted} importantForAccessibility="no" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: HIT + 12,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  pressed: { opacity: 0.8 },
  icon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  glyph: { fontSize: 20, lineHeight: 24, color: colors.accent },
  body: { flex: 1, gap: 2 },
});
