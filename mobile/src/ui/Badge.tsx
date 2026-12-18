import { View } from 'react-native';

import { Icon, type IconName } from './Icon';
import { AppText } from './Text';
import { makeStyles, useTheme } from './ThemeProvider';
import { fonts, radius, space } from './theme';

export type BadgeTone = 'free' | 'premium' | 'neutral' | 'new' | 'success' | 'danger';

export function Badge({ label, tone = 'free', icon }: { label: string; tone?: BadgeTone; icon?: IconName }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const solid = tone === 'premium' || tone === 'new';
  const color = solid ? colors.accentInk : tone === 'success' ? colors.success : tone === 'danger' ? colors.danger : tone === 'neutral' ? colors.inkMuted : colors.accent;
  return (
    <View
      style={[
        styles.badge,
        solid && styles.solid,
        tone === 'neutral' && styles.neutral,
        tone === 'success' && styles.success,
        tone === 'danger' && styles.danger,
      ]}
    >
      {icon ? <Icon name={icon} size={12} color={color} /> : null}
      <AppText style={[styles.label, { color }]} maxFontSizeMultiplier={1.6}>
        {label}
      </AppText>
    </View>
  );
}

/** A small gold dot (new content), with a screen-reader label. */
export function Dot({ label }: { label: string }) {
  const styles = useStyles();
  return <View accessible accessibilityLabel={label} style={styles.dot} />;
}

const useStyles = makeStyles((c) => ({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: space.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: c.lineStrong,
  },
  solid: { backgroundColor: c.accent, borderColor: c.accent },
  neutral: { borderColor: c.line, backgroundColor: c.surfaceSunken },
  success: { borderColor: c.successLine, backgroundColor: c.successSoft },
  danger: { borderColor: c.dangerLine, backgroundColor: c.dangerSoft },
  label: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: c.accent },
}));
