import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTodayMoon } from '@/features/astro/hooks';
import { HoroscopeTeaser } from '@/features/astro/HoroscopeTeaser';
import { MoonDisc } from '@/features/astro/MoonDisc';
import { SIGN_GLYPHS } from '@/lib/astro';
import { useBirth } from '@/state/birth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { NavRow } from '@/ui/NavRow';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { colors, HIT, space } from '@/ui/theme';

/**
 * Explore: astrology (my sign, horoscopes, Moon, signs, ascendant), the card tools, the
 * lexicon and personal insights. Everything offline-first; online-only parts say so.
 */
export default function Explore() {
  const t = useT();
  const { sign } = useBirth();
  const moon = useTodayMoon();
  const phaseName = moon.phaseName ?? t(`phaseNames.${moon.phase}`);
  const moonSign = moon.signName ?? t(`signNames.${moon.sign}`);

  return (
    <Screen>
      <View style={styles.head}>
        <AppText variant="display">{t('explore.title')}</AppText>
        <AppText muted>{t('explore.intro')}</AppText>
      </View>

      <Panel tone="accent">
        <AppText variant="eyebrow" accessibilityRole="header">
          {t('explore.mySign')}
        </AppText>
        {sign ? (
          <>
            <View style={styles.signRow}>
              <AppText style={styles.glyph} importantForAccessibility="no">
                {SIGN_GLYPHS[sign]}
              </AppText>
              <AppText variant="title">{t(`signNames.${sign}`)}</AppText>
            </View>
            <HoroscopeTeaser sign={sign} />
          </>
        ) : (
          <>
            <AppText variant="small">{t('explore.addBirth')}</AppText>
            <Button kind="secondary" label={t('explore.addBirthButton')} onPress={() => router.push('/profile/birth')} />
          </>
        )}
      </Panel>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('explore.moonToday')}: ${t('explore.moonLine', { phase: phaseName, sign: moonSign, percent: moon.illumination })}`}
        onPress={() => router.push('/moon')}
        style={({ pressed }) => [styles.moon, pressed && styles.pressed]}
      >
        <MoonDisc elongation={moon.elongation} size={44} />
        <View style={styles.moonText}>
          <AppText variant="eyebrow">{t('explore.moonToday')}</AppText>
          <AppText variant="bodyStrong">{t('explore.moonLine', { phase: phaseName, sign: moonSign, percent: moon.illumination })}</AppText>
        </View>
      </Pressable>

      <AppText variant="eyebrow" accessibilityRole="header">
        {t('explore.astrology')}
      </AppText>
      <NavRow icon="star-outline" title={t('explore.horoscopes')} text={t('explore.horoscopesText')} onPress={() => router.push(`/horoscope/${sign ?? 'aries'}`)} />
      <NavRow icon="moon-outline" title={t('explore.moonCalendar')} text={t('explore.moonCalendarText')} onPress={() => router.push('/moon')} />
      <NavRow icon="planet-outline" title={t('explore.signs')} text={t('explore.signsText')} onPress={() => router.push('/signs')} />
      <NavRow icon="arrow-up-circle-outline" title={t('explore.ascendant')} text={t('explore.ascendantText')} onPress={() => router.push('/ascendant')} />

      <AppText variant="eyebrow" accessibilityRole="header">
        {t('explore.tools')}
      </AppText>
      <NavRow icon="help-circle-outline" title={t('explore.yesNo')} text={t('explore.yesNoText')} onPress={() => router.push('/tools/yes-no')} />
      <NavRow icon="heart-outline" title={t('explore.love')} text={t('explore.loveText')} onPress={() => router.push('/tools/love')} />
      <NavRow icon="sparkles-outline" title={t('explore.birthCard')} text={t('explore.birthCardText')} onPress={() => router.push('/tools/birth-card')} />
      <NavRow icon="calendar-outline" title={t('explore.yearCard')} text={t('explore.yearCardText')} onPress={() => router.push('/tools/year-card')} />

      <AppText variant="eyebrow" accessibilityRole="header">
        {t('explore.learn')}
      </AppText>
      <NavRow icon="library-outline" title={t('explore.lexicon')} text={t('explore.lexiconText')} onPress={() => router.push('/lexicon')} />

      <AppText variant="eyebrow" accessibilityRole="header">
        {t('explore.you')}
      </AppText>
      <NavRow icon="stats-chart-outline" title={t('explore.insights')} text={t('explore.insightsText')} onPress={() => router.push('/insights')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.sm },
  signRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  glyph: { fontSize: 34, lineHeight: 40, color: colors.accent },
  moon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: HIT + 12,
    padding: space.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  moonText: { flex: 1, gap: 2 },
  pressed: { opacity: 0.8 },
});
