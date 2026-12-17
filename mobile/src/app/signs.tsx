import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useSigns } from '@/features/astro/hooks';
import { isSign, SIGN_GLYPHS, SIGNS, type Sign } from '@/lib/astro';
import { useBirth } from '@/state/birth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { colors, HIT, radius, space } from '@/ui/theme';

const PROFILE_KEYS = ['personality', 'strengths', 'challenges', 'love', 'career', 'compatibility'] as const;

/** The twelve signs: a grid to choose, then the sign's profile (online once, then kept). */
export default function SignsScreen() {
  const t = useT();
  const params = useLocalSearchParams<{ sign?: string }>();
  const { sign: mySign } = useBirth();
  const [sign, setSign] = useState<Sign>(isSign(params.sign) ? params.sign : (mySign ?? 'aries'));
  const signs = useSigns();
  const info = signs.data?.western.find((s) => s.key === sign) ?? null;
  const labels = signs.data?.labels ?? {};
  const md = (s: string) => {
    const [m, d] = s.split('-').map(Number);
    return new Intl.DateTimeFormat(signs.data?.lang ?? 'en', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, m - 1, d)));
  };

  return (
    <Screen underHeader>
      <AppText muted>{t('signs.intro')}</AppText>
      <View style={styles.grid}>
        {SIGNS.map((s) => (
          <Pressable
            key={s}
            accessibilityRole="button"
            accessibilityLabel={t(`signNames.${s}`)}
            accessibilityState={{ selected: s === sign }}
            onPress={() => setSign(s)}
            style={({ pressed }) => [styles.cell, s === sign && styles.selected, pressed && styles.pressed]}
          >
            <AppText style={[styles.glyph, s === sign && styles.selectedText]} importantForAccessibility="no">
              {SIGN_GLYPHS[s]}
            </AppText>
            <AppText variant="caption" center numberOfLines={1} style={s === sign ? styles.selectedText : undefined}>
              {t(`signNames.${s}`)}
            </AppText>
          </Pressable>
        ))}
      </View>

      <Panel tone="accent">
        <AppText variant="title">{info?.name ?? t(`signNames.${sign}`)}</AppText>
        {info && (
          <>
            <AppText muted>{t('signs.dates', { from: md(info.dates.from), to: md(info.dates.to) })}</AppText>
            <AppText style={styles.italic}>{info.summary}</AppText>
            <View style={styles.facts}>
              <Fact label={labels.element ?? t('signs.element')} value={info.element.name} />
              <Fact label={labels.modality ?? t('signs.modality')} value={info.modality.name} />
              <Fact label={labels.ruler ?? t('signs.ruler')} value={`${info.ruler.symbol ?? ''} ${info.ruler.name}`.trim()} />
            </View>
          </>
        )}
        <Button label={t('signs.horoscopeButton', { sign: info?.name ?? t(`signNames.${sign}`) })} onPress={() => router.push(`/horoscope/${sign}`)} />
      </Panel>

      {signs.status === 'loading' && <AppText muted>{t('common.loading')}</AppText>}
      {signs.status === 'error' && (
        <>
          <Notice tone="error" text={t('signs.unavailable')} />
          <Button kind="secondary" label={t('common.retry')} onPress={signs.reload} />
        </>
      )}

      {info &&
        PROFILE_KEYS.map((k) =>
          info.profile[k] ? (
            <Panel key={k}>
              <AppText variant="eyebrow" accessibilityRole="header">
                {labels[k] ?? k}
              </AppText>
              <AppText>{info.profile[k]}</AppText>
              {k === 'compatibility' && (
                <View style={styles.compat}>
                  {(['best', 'good', 'challenging'] as const).map((level) =>
                    info.compatibility[level].length ? (
                      <AppText key={level} variant="small">
                        <AppText variant="small" style={styles.bold}>
                          {labels[level] ?? t(`signs.${level}`)}:{' '}
                        </AppText>
                        {info.compatibility[level].map((s) => t(`signNames.${s}`)).join(', ')}
                      </AppText>
                    ) : null,
                  )}
                </View>
              )}
            </Panel>
          ) : null,
        )}
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  cell: {
    width: '23%',
    flexGrow: 1,
    minHeight: HIT + 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: space.sm,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  selectedText: { color: colors.accentInk },
  pressed: { opacity: 0.8 },
  glyph: { fontSize: 24, lineHeight: 30, color: colors.accent },
  italic: { fontStyle: 'italic' },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg },
  fact: { gap: 2 },
  compat: { gap: space.xs },
  bold: { fontWeight: '600' },
});
