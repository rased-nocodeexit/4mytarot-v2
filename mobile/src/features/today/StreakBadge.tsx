import { View } from 'react-native';

import { useT } from '@/state/settings';
import { Icon } from '@/ui/Icon';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

/** The daily-card streak (signed in): flame, "3-day streak", best value, today's hint. */
export function StreakBadge({ current, best, drawnToday }: { current: number; best: number; drawnToday: boolean }) {
  const t = useT();
  const styles = useStyles();
  const { colors } = useTheme();
  const label = current === 0 ? t('profile.streak.start') : current === 1 ? t('profile.streak.badgeOne') : t('profile.streak.badgeMany', { count: current });
  const hint = current > 0 && !drawnToday ? t('profile.streak.drawToday') : null;
  return (
    <View style={styles.row} accessible accessibilityLabel={`${t('profile.streak.title')}: ${label}. ${t('profile.streak.best', { count: best })}${hint ? `. ${hint}` : ''}`}>
      <View style={[styles.flame, current > 0 && styles.flameOn]}>
        <Icon name={current > 0 ? 'flame' : 'flame-outline'} size={18} color={current > 0 ? colors.accentInk : colors.accent} />
      </View>
      <View style={styles.text}>
        <AppText variant="smallStrong">{label}</AppText>
        <AppText variant="caption">{hint ?? t('profile.streak.best', { count: best })}</AppText>
      </View>
      {current > 0 && hint ? (
        <AppText variant="caption" style={styles.best}>
          {t('profile.streak.best', { count: best })}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
    paddingLeft: space.sm,
    paddingRight: space.lg,
    borderRadius: radius.pill,
    backgroundColor: c.surfaceRaised,
    borderWidth: 1,
    borderColor: c.line,
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  flame: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: c.accentSoft },
  flameOn: { backgroundColor: c.accent },
  text: { flexShrink: 1 },
  best: { marginLeft: space.xs },
}));
