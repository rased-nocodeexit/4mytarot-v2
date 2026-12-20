import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import type { FullMoonEvent, MoonYear } from '@/api/cosmosTypes';
import { useMoonYear } from '@/features/astro/hooks';
import { MoonDisc } from '@/features/astro/MoonDisc';
import { NextFullMoon } from '@/features/astro/NextFullMoon';
import { moonYearPdfHtml } from '@/features/astro/pdf';
import { PdfActions } from '@/features/share/PdfActions';
import { haptics } from '@/lib/haptics';
import { dayDate, MOON_YEAR_MAX, MOON_YEAR_MIN, retrogradesNow, zurichDate, zurichTime } from '@/lib/cosmos';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { SectionHeader } from '@/ui/SectionHeader';
import { SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { HIT, MAX_WIDTH, radius, space, WIDE_WIDTH } from '@/ui/theme';

type Tab = 'next' | 'year' | 'retro';

/**
 * Full moon, moon year and retrograde planets (the website's full-moon, moon-calendar year and
 * retrograde pages): countdown to the next full moon, supermoons, blue moons, eclipses seen from
 * Zurich, new moons and the retrograde periods of the year, with "retrograde now". Times are
 * Zurich times, as on the website. Deep links: /moon/year?year=2027&tab=retrogrades.
 */
export default function MoonYearScreen() {
  const params = useLocalSearchParams<{ year?: string; tab?: string }>();
  const { t } = useSettings();
  const { tablet } = useLayout();
  const current = new Date().getFullYear();
  const asked = Number(params.year);
  const [year, setYear] = useState(
    Number.isInteger(asked) && asked >= MOON_YEAR_MIN && asked <= MOON_YEAR_MAX ? asked : Math.min(Math.max(current, MOON_YEAR_MIN), MOON_YEAR_MAX),
  );
  const [tab, setTab] = useState<Tab>(params.tab === 'retrogrades' || params.tab === 'retro' ? 'retro' : params.tab === 'year' ? 'year' : 'next');
  const state = useMoonYear(year);
  const data = state.data && state.data.year === year ? state.data : null;

  return (
    <Screen
      underHeader
      wide={tablet}
      onRefresh={state.reload}
      header={
        <View
          style={{ paddingHorizontal: space.xl - 4, paddingTop: space.md, gap: space.md, width: '100%', maxWidth: tablet ? WIDE_WIDTH : MAX_WIDTH, alignSelf: 'center' }}
        >
          <Segmented
            label={t('cosmos.moonYear.tabs')}
            value={tab}
            onChange={setTab}
            options={[
              { value: 'next', label: t('cosmos.moonYear.next') },
              { value: 'year', label: t('cosmos.moonYear.year') },
              { value: 'retro', label: t('cosmos.moonYear.retro') },
            ]}
          />
          {tab !== 'next' ? <YearSwitch year={year} onChange={setYear} /> : null}
        </View>
      }
    >
      <Stack.Screen
        options={{
          title: data
            ? tab === 'retro'
              ? data.copy.retrogrades.hubTitle
              : tab === 'year'
                ? data.copy.year.title
                : data.copy.fullMoon.title
            : t('cosmos.rows.moonYear'),
        }}
      />
      <RemoteView state={{ ...state, data }} skeleton={<SkeletonList count={4} />}>
        {(d) => (tab === 'next' ? <NextTab data={d} /> : tab === 'year' ? <YearTab data={d} /> : <RetroTab data={d} />)}
      </RemoteView>
    </Screen>
  );
}

function YearSwitch({ year, onChange }: { year: number; onChange: (y: number) => void }) {
  const { t } = useSettings();
  const styles = useStyles();
  return (
    <View style={styles.switch}>
      <StepButton icon="chevron-back" label={t('cosmos.moonYear.prevYear')} disabled={year <= MOON_YEAR_MIN} onPress={() => onChange(year - 1)} />
      <AppText variant="heading" center style={styles.flex} accessibilityLiveRegion="polite">
        {year}
      </AppText>
      <StepButton icon="chevron-forward" label={t('cosmos.moonYear.nextYear')} disabled={year >= MOON_YEAR_MAX} onPress={() => onChange(year + 1)} />
    </View>
  );
}

function StepButton({ icon, label, disabled, onPress }: { icon: 'chevron-back' | 'chevron-forward'; label: string; disabled: boolean; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [styles.step, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <Icon name={icon} size={20} />
    </Pressable>
  );
}

/** One full moon as a row: date, Zurich time, sign, distance and its particularities. */
function FullMoonRow({ moon, copy, index }: { moon: FullMoonEvent; copy: MoonYear['copy']['fullMoon']; index: number }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const km = new Intl.NumberFormat(lang).format(moon.distanceKm);
  const date = dayDate(moon.date, lang, { weekday: 'short', day: 'numeric', month: 'long' });
  const time = `${zurichTime(moon.time, lang)} ${moon.zone}`;
  const extras = [moon.supermoon ? copy.supermoon : null, moon.blueMoon ? copy.blueMoon : null, moon.lunarEclipse?.name ?? null].filter(Boolean) as string[];
  return (
    <Appear index={index}>
      <View
        style={[styles.row, (moon.supermoon || moon.lunarEclipse) && styles.rowSpecial]}
        accessible
        accessibilityLabel={[
          `${date}, ${time}`,
          t('cosmos.moonYear.fullMoonIn', { sign: moon.signName }),
          moon.distanceKm ? t('cosmos.moonYear.distance', { km }) : null,
          ...extras,
        ]
          .filter(Boolean)
          .join(', ')}
      >
        <View style={styles.dateBox}>
          <AppText variant="caption">{moon.monthName}</AppText>
          <AppText variant="heading">{Number(moon.date.slice(8, 10))}</AppText>
        </View>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">
            {date} · {time}
          </AppText>
          <AppText variant="small" muted>
            {t('cosmos.moonYear.fullMoonIn', { sign: moon.signName })}
            {moon.distanceKm ? ` · ${t('cosmos.moonYear.distance', { km })}` : ''}
          </AppText>
          {extras.length ? (
            <View style={styles.badges}>
              {moon.supermoon ? <Badge label={copy.supermoon} tone="premium" icon="sparkles" /> : null}
              {moon.blueMoon ? <Badge label={copy.blueMoon} /> : null}
              {moon.lunarEclipse ? <Badge label={moon.lunarEclipse.name} tone="neutral" icon="contrast-outline" /> : null}
            </View>
          ) : null}
        </View>
      </View>
    </Appear>
  );
}

function NextTab({ data }: { data: MoonYear }) {
  const c = data.copy.fullMoon;
  const styles = useStyles();
  const { t } = useSettings();
  return (
    <>
      <NextFullMoon data={data} />
      <SectionHeader title={c.listTitle} text={c.listCaption} />
      <View style={styles.list}>
        {data.next.map((m, i) => (
          <FullMoonRow key={m.time} moon={m} copy={c} index={i} />
        ))}
      </View>
      <Panel>
        <AppText variant="heading">{c.whatTitle}</AppText>
        {c.whatText.map((p, i) => (
          <AppText key={i}>{p}</AppText>
        ))}
      </Panel>
      <Panel tone="sunken">
        <AppText variant="bodyStrong">{c.supermoon}</AppText>
        <AppText variant="small">{c.supermoonDefinition}</AppText>
      </Panel>
      <Panel tone="sunken">
        <AppText variant="bodyStrong">{c.zoneTitle}</AppText>
        <AppText variant="small">{c.zoneText}</AppText>
      </Panel>
      <Button kind="secondary" icon="calendar-outline" label={t('cosmos.moonYear.calendar')} onPress={() => router.push('/moon')} />
    </>
  );
}

function YearTab({ data }: { data: MoonYear }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const c = data.copy.year;
  const when = (iso: string) => `${zurichDate(iso, lang, { day: 'numeric', month: 'long' })}, ${zurichTime(iso, lang)}`;
  return (
    <>
      <AppText muted>{c.intro}</AppText>
      <SectionHeader title={c.fullTitle} text={c.fullIntro} />
      <View style={styles.list}>
        {data.fullMoons.map((m, i) => (
          <FullMoonRow key={m.time} moon={m} copy={data.copy.fullMoon} index={i} />
        ))}
      </View>

      <SectionHeader title={c.newTitle} text={c.newIntro} />
      <Panel dense>
        {data.newMoons.map((m, i) => (
          <View
            key={m.time}
            style={[styles.newMoon, i > 0 && styles.divider]}
            accessible
            accessibilityLabel={`${when(m.time)}, ${t('cosmos.moonYear.newMoonIn', { sign: m.signName })}`}
          >
            <MoonDisc elongation={0} size={22} />
            <AppText variant="smallStrong" style={styles.newDate}>
              {when(m.time)}
            </AppText>
            <AppText variant="small" muted style={styles.flex}>
              {m.signName}
            </AppText>
          </View>
        ))}
      </Panel>

      <SectionHeader title={c.eclipsesTitle} text={c.eclipsesIntro} />
      {data.lunarEclipses.length === 0 && data.solarEclipses.length === 0 ? <AppText muted>{t('cosmos.moonYear.noEclipses')}</AppText> : null}
      {data.lunarEclipses.length ? (
        <View style={styles.list}>
          <AppText variant="eyebrow">{c.lunarTitle}</AppText>
          {data.lunarEclipses.map((e) => (
            <Panel key={e.peak} tone={e.visibility === 'none' ? 'raised' : 'feature'}>
              <View style={styles.eclipseHead}>
                <Icon name="contrast-outline" size={20} />
                <AppText variant="bodyStrong" style={styles.flex}>
                  {e.name}
                </AppText>
              </View>
              <AppText variant="small">{when(e.peak)}</AppText>
              <AppText variant="caption">
                {t('cosmos.moonYear.span', { start: zurichTime(e.start, lang), end: zurichTime(e.end, lang) })}
                {e.umbralPercent ? ` · ${t('cosmos.moonYear.umbral', { percent: e.umbralPercent })}` : ''}
              </AppText>
              <AppText variant="small" muted>
                {e.visibilityText}
              </AppText>
            </Panel>
          ))}
          {data.lunarEclipses.some((e) => e.kind === 'penumbral') ? <AppText variant="caption">{c.penumbralNote}</AppText> : null}
        </View>
      ) : null}
      {data.solarEclipses.length ? (
        <View style={styles.list}>
          <AppText variant="eyebrow">{c.solarTitle}</AppText>
          {data.solarEclipses.map((e) => (
            <Panel key={e.peak} tone={e.local ? 'feature' : 'raised'}>
              <View style={styles.eclipseHead}>
                <Icon name="sunny-outline" size={20} />
                <AppText variant="bodyStrong" style={styles.flex}>
                  {e.name}
                </AppText>
              </View>
              <AppText variant="small">{when(e.peak)}</AppText>
              <AppText variant="small" muted>
                {e.local
                  ? t('cosmos.moonYear.solarLocal', { percent: Math.round(e.local.obscurationPercent), time: zurichTime(e.local.peak, lang) })
                  : t('cosmos.moonYear.notVisible')}
              </AppText>
            </Panel>
          ))}
          <AppText variant="caption">{c.solarSafety}</AppText>
        </View>
      ) : null}

      <Panel tone="sunken">
        <AppText variant="bodyStrong">{c.methodTitle}</AppText>
        <AppText variant="small">{c.methodText}</AppText>
      </Panel>
      <PdfActions title={`${c.title} ${data.year}`} html={() => moonYearPdfHtml(data, { lang, t })} />
      <AppText variant="caption">{data.copy.timeNote}</AppText>
    </>
  );
}

function RetroTab({ data }: { data: MoonYear }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { colors } = useTheme();
  const c = data.copy.retrogrades;
  const now = retrogradesNow(data.retrogrades);
  const date = (iso: string) => zurichDate(iso, lang, { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <>
      <AppText muted>{c.intro}</AppText>
      <Panel tone="feature" elevated>
        <AppText variant="eyebrow">{c.nowTitle}</AppText>
        {now.length ? (
          now.map((r) => (
            <View key={`${r.planet}-${r.start.time}`} style={styles.nowRow}>
              <View style={styles.retroDot}>
                <Icon name="refresh" size={14} color={colors.accentInk} />
              </View>
              <AppText variant="bodyStrong" style={styles.flex}>
                {r.planetName}
              </AppText>
              <AppText variant="small" muted>
                {t('cosmos.moonYear.until', { date: date(r.end.time) })}
              </AppText>
            </View>
          ))
        ) : (
          <AppText>{c.nowNone}</AppText>
        )}
      </Panel>

      <SectionHeader title={c.title} />
      {data.retrogrades.length === 0 ? <AppText muted>{c.none}</AppText> : null}
      <View style={styles.list}>
        {data.retrogrades.map((r, i) => {
          const active = now.includes(r);
          return (
            <Appear key={`${r.planet}-${r.start.time}`} index={i}>
              <Panel tone={active ? 'accent' : 'raised'}>
                <View style={styles.eclipseHead}>
                  <AppText variant="heading" style={styles.flex}>
                    {r.planetName}
                  </AppText>
                  {active ? <Badge label={c.nowTitle} tone="premium" /> : null}
                </View>
                <View style={styles.stations}>
                  <Station label={c.th.retrograde ?? c.stationRetrograde} date={date(r.start.time)} where={stationText(r.start)} />
                  <Icon name="arrow-forward" size={16} color={colors.inkMuted} />
                  <Station label={c.th.direct ?? c.stationDirect} date={date(r.end.time)} where={stationText(r.end)} />
                </View>
                {r.note ? (
                  <AppText variant="small" muted>
                    {r.note}
                  </AppText>
                ) : null}
              </Panel>
            </Appear>
          );
        })}
      </View>

      <Panel>
        <AppText variant="heading">{c.whatTitle}</AppText>
        {c.whatText.map((p, i) => (
          <AppText key={i}>{p}</AppText>
        ))}
      </Panel>
      {c.faq.length ? (
        <>
          <SectionHeader title={c.faqTitle} />
          {c.faq.map((f, i) => (
            <Panel key={i} tone="sunken">
              <AppText variant="bodyStrong">{f.question}</AppText>
              <AppText variant="small">{f.answer}</AppText>
            </Panel>
          ))}
        </>
      ) : null}
      <AppText variant="caption">{data.copy.timeNote}</AppText>
    </>
  );
}

/** "5° 41′ Zwillinge": degree and minute of the station in its sign. */
const stationText = (s: { degree: number; minute: number; signName: string }) => `${s.degree}° ${String(s.minute).padStart(2, '0')}′ ${s.signName}`;

function Station({ label, date, where }: { label: string; date: string; where: string }) {
  const styles = useStyles();
  return (
    <View style={styles.station} accessible accessibilityLabel={`${label}: ${date}, ${where}`}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant="smallStrong">{date}</AppText>
      <AppText variant="caption">{where}</AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1 },
  switch: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  step: {
    width: HIT,
    height: HIT,
    borderRadius: HIT / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
  },
  disabled: { opacity: 0.35 },
  pressed: { opacity: 0.7 },
  list: { gap: space.sm },
  row: {
    flexDirection: 'row',
    gap: space.md,
    alignItems: 'center',
    padding: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
  },
  rowSpecial: { borderColor: c.lineStrong, backgroundColor: c.accentSoft },
  dateBox: { width: 64, alignItems: 'center', paddingVertical: space.xs, borderRadius: radius.control, backgroundColor: c.surfaceSunken },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, marginTop: space.xs },
  newMoon: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT - 4, paddingVertical: space.xs },
  newDate: { minWidth: 140 },
  divider: { borderTopWidth: 1, borderTopColor: c.line },
  eclipseHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  nowRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT - 8 },
  retroDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  stations: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  station: { flex: 1, minWidth: 120, gap: 2, padding: space.sm, borderRadius: radius.control, backgroundColor: c.surfaceSunken },
}));
