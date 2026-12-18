import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { isPeriod, PERIODS, type Period } from '@/api/astroTypes';
import { useHoroscope } from '@/features/astro/hooks';
import { SignGlyph } from '@/features/astro/SignGlyph';
import { SignPicker } from '@/features/astro/SignPicker';
import { isSign, type Sign } from '@/lib/astro';
import { horoscopeYears } from '@/lib/cosmos';
import { useAuth } from '@/state/auth';
import { useBirth } from '@/state/birth';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Chip } from '@/ui/Chip';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { NavRow } from '@/ui/NavRow';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { StaleNote } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { EmptyState, ErrorState, SkeletonList } from '@/ui/states';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/**
 * Horoscope of one sign (deep link fourmytarot://horoscope/<sign>?period=&year=): today,
 * tomorrow, week, month and year (with a year picker), the day's Moon and tarot card. Online;
 * the last copy of each period is kept and shown offline with its time.
 */
export default function HoroscopeScreen() {
  const params = useLocalSearchParams<{ sign: string; period?: string; year?: string }>();
  const { t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const { status } = useAuth();
  const { card } = useContent();
  const { sign: mySign } = useBirth();
  const [sign, setSign] = useState<Sign>(isSign(params.sign) ? params.sign : (mySign ?? 'aries'));
  const [period, setPeriod] = useState<Period>(isPeriod(params.period) ? params.period : params.year ? 'year' : 'day');
  const current = new Date().getFullYear();
  const askedYear = Number(params.year);
  // null = the website's choice (this year when written, else the next one).
  const [year, setYear] = useState<number | null>(Number.isInteger(askedYear) && askedYear > 2000 ? askedYear : null);
  const h = useHoroscope(sign, period, period === 'year' ? year : null);
  const data = h.data && h.data.sign === sign && h.data.period === period ? h.data : null;
  const shownYear = period === 'year' && data ? Number(data.from.slice(0, 4)) : null;
  // The year the website shows by default (remembered for the 'not written yet' state).
  const [defaultYear, setDefaultYear] = useState<number | null>(null);
  if (year === null && shownYear && shownYear !== defaultYear) setDefaultYear(shownYear);
  const missingYear = period === 'year' && year !== null && h.status === 'error' && h.error === 'not_found';
  const tarot = data?.card ? card(data.card.id) : undefined;

  const body = data ? (
    <>
      {data.source === 'pending' ? <Notice text={data.note ?? t('horoscope.pending')} /> : data.note ? <Notice text={data.note} /> : null}
      {data.sections.map((s, i) => (
        <Appear key={s.key} index={i}>
          <Panel tone={i === 0 ? 'feature' : 'raised'}>
            <AppText variant="eyebrow" accessibilityRole="header">
              {s.title}
            </AppText>
            {s.paragraphs.map((p, j) => (
              <AppText key={j} style={i === 0 && j === 0 ? styles.lead : undefined}>
                {p}
              </AppText>
            ))}
          </Panel>
        </Appear>
      ))}
    </>
  ) : null;

  const side = data ? (
    <>
      {data.card ? (
        <Panel
          tone="accent"
          onPress={() => router.push(`/card/${data.card!.id}`)}
          accessibilityLabel={`${data.card.title}: ${data.card.name}`}
          accessibilityHint={t('horoscope.openCard')}
        >
          <View style={styles.cardRow}>
            {tarot ? <CardImage cardKey={tarot.key} width={76} /> : null}
            <View style={styles.flex}>
              <AppText variant="eyebrow" accessibilityRole="header">
                {data.card.title}
              </AppText>
              <AppText variant="heading">{data.card.name}</AppText>
            </View>
            <Icon name="chevron-forward" size={18} />
          </View>
          <AppText>{data.card.text}</AppText>
          {data.card.advice ? <AppText italic>{data.card.advice}</AppText> : null}
        </Panel>
      ) : null}

      {data.moon ? (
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
            <View key={`${r.sign}-${r.from}`} style={styles.run}>
              <Badge label={r.signName} tone="neutral" />
              <AppText variant="small" muted>
                {r.phaseLabel}
              </AppText>
            </View>
          ))}
        </Panel>
      ) : null}

      {data.keyDays && data.keyDays.items.length > 0 ? (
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
      ) : null}

      {data.keyPeriods && data.keyPeriods.items.length > 0 ? (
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
      ) : null}

      {data.sky ? (
        <Panel tone="sunken">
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
      ) : null}

      {data.method && data.method.length > 0 ? (
        <View style={styles.item}>
          <AppText variant="eyebrow">{t('horoscope.method')}</AppText>
          {data.method.map((m, i) => (
            <AppText key={i} variant="caption">
              {m}
            </AppText>
          ))}
        </View>
      ) : null}
    </>
  ) : null;

  return (
    <Screen underHeader wide={tablet} onRefresh={h.reload}>
      <Stack.Screen options={{ title: t(`signNames.${sign}`) }} />
      <SignPicker
        value={sign}
        onChange={(s) => {
          setSign(s);
          router.setParams({ sign: s });
        }}
      />
      <Segmented
        label={t('horoscope.title')}
        value={period}
        onChange={setPeriod}
        options={PERIODS.map((p) => ({ value: p, label: t(`horoscope.periods.${p}`) }))}
      />
      {period === 'year' ? (
        <View style={styles.years} accessibilityLabel={t('cosmos.horoscope.year')}>
          {horoscopeYears(current).map((y) => (
            <Chip key={y} small label={String(y)} selected={(year ?? shownYear) === y} onPress={() => setYear(y)} />
          ))}
        </View>
      ) : null}

      <View style={styles.head}>
        <SignGlyph sign={sign} size={56} solid={mySign === sign} />
        <View style={styles.flex}>
          {mySign === sign ? <AppText variant="eyebrow">{t('horoscope.yourSign')}</AppText> : null}
          <AppText variant="title">{data?.title ?? t(`signNames.${sign}`)}</AppText>
        </View>
      </View>

      {h.error && h.cachedAt ? <StaleNote at={h.cachedAt} onRetry={h.reload} /> : null}
      {h.status === 'loading' && !data ? <SkeletonList count={3} lines={4} /> : null}
      {missingYear ? (
        <EmptyState
          icon="calendar-outline"
          title={t('cosmos.horoscope.yearMissingTitle', { year: year! })}
          text={t('cosmos.horoscope.yearMissingText')}
          action={defaultYear ? t('cosmos.horoscope.showYear', { year: defaultYear }) : t('horoscope.readMore')}
          onAction={() => setYear(null)}
        />
      ) : h.status === 'error' ? (
        <ErrorState code={h.error} onRetry={h.reload} />
      ) : null}

      {tablet && data ? (
        <View style={styles.columns}>
          <View style={[styles.flex, styles.stack]}>{body}</View>
          <View style={[styles.flex, styles.stack]}>{side}</View>
        </View>
      ) : (
        <>
          {body}
          {side}
        </>
      )}

      <NavRow
        icon="planet-outline"
        title={t('cosmos.horoscope.signProfile', { sign: t(`signNames.${sign}`) })}
        onPress={() => router.push(`/sign/${sign}` as Href)}
      />
      {status !== 'signedIn' ? (
        <NavRow
          icon="mail-outline"
          title={t('cosmos.horoscope.newsletter')}
          text={t('cosmos.rows.newsletterText')}
          onPress={() => router.push('/newsletter' as Href)}
        />
      ) : null}
      <AppText variant="caption" center>
        {t('disclaimer.text')}
      </AppText>
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1, gap: 2 },
  stack: { gap: space.lg },
  columns: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' },
  years: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  lead: { fontSize: 17, lineHeight: 27 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  run: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  item: { gap: space.xs },
  strong: { borderLeftWidth: 2, borderLeftColor: c.accent, paddingLeft: space.md },
}));
