import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { SIGN_GLYPHS } from '@/lib/astro';
import { useBirth } from '@/state/birth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Panel } from '@/ui/Panel';
import { AppText } from '@/ui/Text';
import { colors, HIT, space } from '@/ui/theme';

import { useTodayMoon } from './hooks';
import { HoroscopeTeaser } from './HoroscopeTeaser';
import { MoonDisc } from './MoonDisc';

/**
 * The daily card's link to the sky: today's Moon (phase and sign; computed on the device when
 * offline) and the teaser of the user's sign horoscope, or a prompt to add the date of birth.
 */
export function TodayAstro() {
  const t = useT();
  const { sign } = useBirth();
  const moon = useTodayMoon();
  const line = t('explore.moonLine', { phase: moon.phaseName ?? t(`phaseNames.${moon.phase}`), sign: moon.signName ?? t(`signNames.${moon.sign}`), percent: moon.illumination });
  return (
    <Panel>
      <Pressable accessibilityRole="button" accessibilityLabel={`${t('todayAstro.moonTitle')}: ${line}`} onPress={() => router.push('/moon')} style={({ pressed }) => [styles.moon, pressed && styles.pressed]}>
        <MoonDisc elongation={moon.elongation} size={36} />
        <View style={styles.flex}>
          <AppText variant="eyebrow">{t('todayAstro.moonTitle')}</AppText>
          <AppText variant="small">{line}</AppText>
        </View>
      </Pressable>
      <View style={styles.rule} />
      {sign ? (
        <>
          <AppText variant="eyebrow">
            {SIGN_GLYPHS[sign]} {t('todayAstro.horoscopeTeaser', { sign: t(`signNames.${sign}`) })}
          </AppText>
          <HoroscopeTeaser sign={sign} />
        </>
      ) : (
        <>
          <AppText variant="small">{t('todayAstro.addSign')}</AppText>
          <Button kind="ghost" label={t('explore.addBirthButton')} onPress={() => router.push('/profile/birth')} />
        </>
      )}
    </Panel>
  );
}

const styles = StyleSheet.create({
  moon: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT },
  flex: { flex: 1, gap: 2 },
  rule: { height: 1, backgroundColor: colors.line },
  pressed: { opacity: 0.8 },
});
