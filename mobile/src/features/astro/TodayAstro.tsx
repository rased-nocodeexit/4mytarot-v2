import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { useBirth } from '@/state/birth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Panel } from '@/ui/Panel';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, space } from '@/ui/theme';

import { useTodayMoon } from './hooks';
import { HoroscopeTeaser } from './HoroscopeTeaser';
import { MoonDisc } from './MoonDisc';
import { SignGlyph } from './SignGlyph';

/**
 * The daily card's link to the sky: today's Moon (phase and sign; computed on the device when
 * offline) and the teaser of the user's sign horoscope, or a prompt to add the date of birth.
 */
export function TodayAstro() {
  const t = useT();
  const styles = useStyles();
  const { colors } = useTheme();
  const { sign } = useBirth();
  const moon = useTodayMoon();
  const line = t('explore.moonLine', {
    phase: moon.phaseName ?? t(`phaseNames.${moon.phase}`),
    sign: moon.signName ?? t(`signNames.${moon.sign}`),
    percent: moon.illumination,
  });
  return (
    <Panel>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('todayAstro.moonTitle')}: ${line}`}
        onPress={() => {
          haptics.tap();
          router.push('/moon');
        }}
        style={({ pressed }) => [styles.moon, pressed && styles.pressed]}
      >
        <MoonDisc elongation={moon.elongation} size={40} glow />
        <View style={styles.flex}>
          <AppText variant="eyebrow">{t('todayAstro.moonTitle')}</AppText>
          <AppText variant="small">{line}</AppText>
        </View>
        <Icon name="chevron-forward" size={18} color={colors.inkMuted} />
      </Pressable>
      <View style={styles.rule} />
      {sign ? (
        <>
          <View style={styles.signRow}>
            <SignGlyph sign={sign} size={36} />
            <AppText variant="eyebrow" style={styles.flex}>
              {t('todayAstro.horoscopeTeaser', { sign: t(`signNames.${sign}`) })}
            </AppText>
          </View>
          <HoroscopeTeaser sign={sign} />
        </>
      ) : (
        <>
          <AppText variant="small">{t('todayAstro.addSign')}</AppText>
          <Button kind="secondary" small icon="calendar-outline" label={t('explore.addBirthButton')} onPress={() => router.push('/profile/birth')} />
        </>
      )}
    </Panel>
  );
}

const useStyles = makeStyles((c) => ({
  moon: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT },
  signRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1, gap: 2 },
  rule: { height: 1, backgroundColor: c.line },
  pressed: { opacity: 0.8 },
}));
