import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { View } from 'react-native';

import { Blocks } from '@/features/blocks/Blocks';
import { useSignEssay, useSigns } from '@/features/astro/hooks';
import { SignGlyph } from '@/features/astro/SignGlyph';
import { isSign, SIGNS, type Sign } from '@/lib/astro';
import { useBirth } from '@/state/birth';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { HeaderTitleAnchor } from '@/ui/LargeTitle';
import { Appear } from '@/ui/motion';
import { NavRow } from '@/ui/NavRow';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { EmptyState, SkeletonCard } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

const PROFILE_KEYS = ['personality', 'strengths', 'challenges', 'love', 'career'] as const;

/**
 * A western sign (deep link fourmytarot://sign/<sign>): profile from the signs bundle (kept a
 * week), compatibility, the sign as a moon sign, and the long essay (native blocks, kept for
 * offline reading).
 */
export default function SignScreen() {
  const params = useLocalSearchParams<{ sign: string }>();
  const sign: Sign = isSign(params.sign) ? params.sign : 'aries';
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const { sign: mySign } = useBirth();
  const signs = useSigns();
  const essay = useSignEssay(sign);
  const info = signs.data?.western.find((s) => s.key === sign) ?? null;
  const moonSign = signs.data?.moonSigns?.signs.find((s) => s.key === sign) ?? null;
  const labels = signs.data?.labels ?? {};
  const name = info?.name ?? t(`signNames.${sign}`);
  const doc = essay.data && essay.data.sign === sign && essay.data.lang === lang ? essay.data : null;
  const md = (s: string) => {
    const [m, d] = s.split('-').map(Number);
    return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, m - 1, d)));
  };
  const index = SIGNS.indexOf(sign);
  const prev = SIGNS[(index + 11) % 12];
  const next = SIGNS[(index + 1) % 12];
  const open = (s: Sign) => router.setParams({ sign: s });

  const profile = info ? (
    <View style={styles.stack}>
      {PROFILE_KEYS.map((k, i) =>
        info.profile[k] ? (
          <Appear key={k} index={i}>
            <Panel>
              <AppText variant="eyebrow" accessibilityRole="header">
                {labels[k] ?? t('signs.profile')}
              </AppText>
              <AppText>{info.profile[k]}</AppText>
            </Panel>
          </Appear>
        ) : null,
      )}
      <Panel>
        <AppText variant="eyebrow" accessibilityRole="header">
          {t('cosmos.sign.compatibility', { sign: name })}
        </AppText>
        {info.profile.compatibility ? <AppText>{info.profile.compatibility}</AppText> : null}
        {(['best', 'good', 'challenging'] as const).map((level) =>
          info.compatibility[level].length ? (
            <View key={level} style={styles.level}>
              <AppText variant="smallStrong">{labels[level] ?? t(`signs.${level}`)}</AppText>
              <View style={styles.chips}>
                {info.compatibility[level].map((s) => (
                  <Chip key={s} small label={t(`signNames.${s}`)} selected={false} onPress={() => open(s)} />
                ))}
              </View>
            </View>
          ) : null,
        )}
        <Button kind="secondary" small icon="heart-circle-outline" label={t('cosmos.rows.compat')} onPress={() => router.push('/compat' as Href)} />
      </Panel>
      {moonSign ? (
        <Panel tone="sunken">
          <AppText variant="eyebrow" accessibilityRole="header">
            {t('cosmos.sign.moonSign')}
          </AppText>
          <AppText>{moonSign.emotional}</AppText>
          {moonSign.keywords.length ? (
            <View style={styles.chips}>
              {moonSign.keywords.map((k) => (
                <Badge key={k} label={k} tone="neutral" />
              ))}
            </View>
          ) : null}
          <Button kind="ghost" small trailingIcon="arrow-forward" label={t('cosmos.rows.moonSigns')} onPress={() => router.push('/moon-signs' as Href)} />
        </Panel>
      ) : null}
    </View>
  ) : signs.status === 'loading' ? (
    <SkeletonCard lines={4} />
  ) : null;

  const essayView = doc ? (
    <View style={styles.stack}>
      <SectionHeader eyebrow={t('cosmos.sign.essay')} title={doc.title ?? name} />
      <Blocks blocks={doc.blocks} />
    </View>
  ) : essay.status === 'loading' || essay.refreshing ? (
    <SkeletonCard lines={6} />
  ) : (
    <EmptyState
      icon="cloud-offline-outline"
      title={t('cosmos.sign.essay')}
      text={t('cosmos.sign.essayOffline')}
      action={t('ui.retry')}
      onAction={essay.reload}
    />
  );

  return (
    <Screen
      underHeader
      wide={tablet}
      onRefresh={() => {
        signs.reload();
        essay.reload();
      }}
    >
      <Stack.Screen options={{ title: name }} />
      <Panel tone="feature" elevated>
        <View style={styles.hero}>
          <SignGlyph sign={sign} size={76} solid />
          <View style={styles.flex}>
            {mySign === sign ? <Badge label={t('horoscope.yourSign')} tone="premium" /> : null}
            <HeaderTitleAnchor title={name}>
              <AppText variant="display">{name}</AppText>
            </HeaderTitleAnchor>
            {info ? <AppText muted>{t('signs.dates', { from: md(info.dates.from), to: md(info.dates.to) })}</AppText> : null}
          </View>
        </View>
        {info ? (
          <>
            <AppText italic style={styles.summary}>
              {info.summary}
            </AppText>
            <View style={styles.facts}>
              <Fact label={labels.element ?? t('signs.element')} value={info.element.name} />
              <Fact label={labels.modality ?? t('signs.modality')} value={info.modality.name} />
              <Fact label={labels.ruler ?? t('signs.ruler')} value={`${info.ruler.symbol ?? ''} ${info.ruler.name}`.trim()} />
            </View>
          </>
        ) : null}
        <Button icon="star-outline" label={t('signs.horoscopeButton', { sign: name })} onPress={() => router.push(`/horoscope/${sign}`)} />
      </Panel>

      {tablet ? (
        <View style={styles.columns}>
          <View style={styles.flex}>{profile}</View>
          <View style={styles.flex}>{essayView}</View>
        </View>
      ) : (
        <>
          {profile}
          {essayView}
        </>
      )}

      <View style={styles.stack}>
        <NavRow icon="chevron-back" title={t('cosmos.sign.openSign', { sign: t(`signNames.${prev}`) })} onPress={() => open(prev)} />
        <NavRow icon="chevron-forward" title={t('cosmos.sign.openSign', { sign: t(`signNames.${next}`) })} onPress={() => open(next)} />
        <NavRow icon="planet-outline" title={t('cosmos.sign.allSigns')} onPress={() => router.navigate('/signs')} />
      </View>
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.fact} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  flex: { flex: 1, gap: space.xs },
  summary: { fontSize: 18, lineHeight: 27 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  fact: { gap: 2, minWidth: 90, flexGrow: 1, padding: space.md, borderRadius: 12, backgroundColor: c.surfaceSunken, borderWidth: 1, borderColor: c.line },
  stack: { gap: space.md },
  columns: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' },
  level: { gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
}));
