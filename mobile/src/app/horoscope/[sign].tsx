import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { isPeriod, PERIODS, type Period } from '@/api/astroTypes';
import { dateTimeOf } from '@/features/astro/format';
import { useHoroscope } from '@/features/astro/hooks';
import { SignPicker } from '@/features/astro/SignPicker';
import { isSign, SIGN_GLYPHS, type Sign } from '@/lib/astro';
import { useBirth } from '@/state/birth';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { colors, space } from '@/ui/theme';

/**
 * Horoscope of one sign (deep link fourmytarot://horoscope/<sign>): today, tomorrow, week,
 * month, year, with the day's Moon and tarot card. Online; the last copy of each period is
 * kept and shown offline with its time.
 */
export default function HoroscopeScreen() {
  const params = useLocalSearchParams<{ sign: string; period?: string }>();
  const { lang, t } = useSettings();
  const { sign: mySign } = useBirth();
  const [sign, setSign] = useState<Sign>(isSign(params.sign) ? params.sign : (mySign ?? 'aries'));
  const [period, setPeriod] = useState<Period>(isPeriod(params.period) ? params.period : 'day');
  const h = useHoroscope(sign, period);
  const data = h.data && h.data.sign === sign && h.data.period === period ? h.data : null;

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: t(`signNames.${sign}`) }} />
      <SignPicker
        value={sign}
        onChange={(s) => {
          setSign(s);
          router.setParams({ sign: s });
        }}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bar} contentContainerStyle={styles.chips}>
        {PERIODS.map((p) => (
          <Chip key={p} label={t(`horoscope.periods.${p}`)} selected={p === period} onPress={() => setPeriod(p)} />
        ))}
      </ScrollView>

      <View style={styles.head}>
        <AppText style={styles.glyph} importantForAccessibility="no">
          {SIGN_GLYPHS[sign]}
        </AppText>
        <View style={styles.headText}>
          {mySign === sign && <AppText variant="eyebrow">{t('horoscope.yourSign')}</AppText>}
          <AppText variant="heading">{data?.title ?? t(`signNames.${sign}`)}</AppText>
        </View>
      </View>

      {h.error && h.cachedAt && <Notice text={t('horoscope.offline', { time: dateTimeOf(new Date(h.cachedAt).toISOString(), lang) })} />}
      {h.status === 'loading' && !data && <AppText muted>{t('common.loading')}</AppText>}
      {h.status === 'error' && (
        <>
          <Notice tone="error" text={t('horoscope.unavailable')} />
          <Button kind="secondary" label={t('common.retry')} onPress={h.reload} />
        </>
      )}

      {data && (
        <>
          {data.source === 'pending' ? <Notice text={data.note ?? t('horoscope.pending')} /> : data.note ? <Notice text={data.note} /> : null}

          {data.sections.map((s) => (
            <Panel key={s.key}>
              <AppText variant="eyebrow" accessibilityRole="header">
                {s.title}
              </AppText>
              {s.paragraphs.map((p, i) => (
                <AppText key={i}>{p}</AppText>
              ))}
            </Panel>
          ))}

          {data.card && (
            <Panel tone="accent">
              <AppText variant="eyebrow" accessibilityRole="header">
                {data.card.title}
              </AppText>
              <AppText variant="heading">{data.card.name}</AppText>
              <AppText>{data.card.text}</AppText>
              {data.card.advice ? <AppText style={styles.italic}>{data.card.advice}</AppText> : null}
              <Button kind="secondary" label={t('horoscope.openCard')} onPress={() => router.push(`/card/${data.card!.id}`)} />
            </Panel>
          )}

          {data.moon && (
            <Panel>
              <AppText variant="eyebrow" accessibilityRole="header">
                {data.moon.title}
              </AppText>
              {data.moon.lines?.map((l, i) => (
                <AppText key={i} variant="small">
                  {l}
                </AppText>
              ))}
              {data.moon.phaseMeaning ? <AppText variant="small">{data.moon.phaseMeaning}</AppText> : null}
              {data.moon.runs?.map((r) => (
                <AppText key={`${r.sign}-${r.from}`} variant="small">
                  {r.signName} · {r.phaseLabel}
                </AppText>
              ))}
            </Panel>
          )}

          {data.keyDays && data.keyDays.items.length > 0 && (
            <Panel>
              <AppText variant="eyebrow" accessibilityRole="header">
                {data.keyDays.title}
              </AppText>
              {data.keyDays.intro ? <AppText variant="small">{data.keyDays.intro}</AppText> : null}
              {data.keyDays.items.map((d) => (
                <View key={`${d.date}-${d.title}`} style={styles.item}>
                  <AppText variant="bodyStrong">{d.title}</AppText>
                  <AppText variant="small">{d.text}</AppText>
                </View>
              ))}
            </Panel>
          )}

          {data.keyPeriods && data.keyPeriods.items.length > 0 && (
            <Panel>
              <AppText variant="eyebrow" accessibilityRole="header">
                {data.keyPeriods.title}
              </AppText>
              {data.keyPeriods.intro ? <AppText variant="small">{data.keyPeriods.intro}</AppText> : null}
              {data.keyPeriods.items.map((p) => (
                <View key={`${p.start}-${p.what}`} style={[styles.item, p.strong && styles.strong]}>
                  <AppText variant="bodyStrong">{p.when}</AppText>
                  <AppText variant="small">{p.what}</AppText>
                  <AppText variant="small" muted>
                    {p.forYou}
                  </AppText>
                </View>
              ))}
            </Panel>
          )}

          {data.sky && (
            <Panel>
              <AppText variant="eyebrow" accessibilityRole="header">
                {data.sky.title}
              </AppText>
              {data.sky.lines.map((l, i) => (
                <AppText key={i} variant="small">
                  {l}
                </AppText>
              ))}
              {data.sky.note ? <AppText variant="caption">{data.sky.note}</AppText> : null}
            </Panel>
          )}

          {data.method && data.method.length > 0 && (
            <View style={styles.item}>
              <AppText variant="eyebrow">{t('horoscope.method')}</AppText>
              {data.method.map((m, i) => (
                <AppText key={i} variant="caption">
                  {m}
                </AppText>
              ))}
            </View>
          )}
        </>
      )}

      <AppText variant="caption" center>
        {t('disclaimer.text')}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { marginHorizontal: -space.xl, flexGrow: 0 },
  chips: { gap: space.sm, paddingHorizontal: space.xl },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  headText: { flex: 1, gap: 2 },
  glyph: { fontSize: 40, lineHeight: 46, color: colors.accent },
  item: { gap: space.xs },
  strong: { borderLeftWidth: 2, borderLeftColor: colors.accent, paddingLeft: space.md },
  italic: { fontStyle: 'italic' },
});
