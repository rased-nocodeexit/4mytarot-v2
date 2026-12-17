import { StyleSheet, View } from 'react-native';

import { AppText } from './Text';
import { colors, fonts, radius, space } from './theme';

export function Badge({ label, tone = 'free' }: { label: string; tone?: 'free' | 'premium' | 'neutral' }) {
  return (
    <View style={[styles.badge, tone === 'premium' && styles.premium, tone === 'neutral' && styles.neutral]}>
      <AppText style={[styles.label, tone === 'premium' && styles.premiumLabel]}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: space.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  premium: { backgroundColor: colors.accent, borderColor: colors.accent },
  neutral: { borderColor: colors.line, backgroundColor: colors.surfaceSunken },
  label: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16, color: colors.accent, letterSpacing: 0.4 },
  premiumLabel: { color: colors.accentInk },
});
