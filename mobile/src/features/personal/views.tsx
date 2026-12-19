import { router, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import type {
  AnnualReadingRow,
  DailyHoroscopeRow,
  FusionRow,
  LifeAreaRow,
  MonthlyMessageRow,
  MonthlyOutlookRow,
  MorningImpulseRow,
  PersonalRows,
  PersonalSummaryRow,
  PersonalType,
  WeeklyEnergyRow,
  WeeklyHoroscopeRow,
  WeeklyImpulseRow,
} from '@/api/personalTypes';
import type { StringKey } from '@/i18n/types';
import { haptics } from '@/lib/haptics';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Icon, type IconName } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { ScoreRing } from '@/ui/Score';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

import { AnnualEnergyChart } from './AnnualEnergyChart';
import { EnergyCalendar, EnergyCurve } from './charts';
import { keyDateLabel } from './hub';

/** An eyebrow label and its text. */
export function Section({ label, text, icon, children }: { label: string; text?: string | null; icon?: IconName; children?: ReactNode }) {
  const styles = useStyles();
  if (!text && !children) return null;
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        {icon ? <Icon name={icon} size={15} /> : null}
        <AppText variant="eyebrow">{label}</AppText>
      </View>
      {text ? <AppText>{text}</AppText> : null}
      {children}
    </View>
  );
}

/** A card of a personal text (image, name, upright/reversed); opens the lexicon entry. */
export function CardTile({ cardId, reversed, caption, width = 92 }: { cardId: number; reversed: boolean; caption?: string; width?: number }) {
  const { card } = useContent();
  const { t } = useSettings();
  const styles = useStyles();
  const info = card(cardId);
  if (!info) return null;
  const label = `${caption ? `${caption}: ` : ''}${info.name}${reversed ? `, ${t('common.reversed')}` : ''}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        haptics.tap();
        router.push(`/card/${cardId}` as Href);
      }}
      style={({ pressed }) => [styles.cardTile, { width: width + space.md }, pressed && styles.pressed]}
    >
      <CardImage cardKey={info.key} width={width} reversed={reversed} />
      {caption ? (
        <AppText variant="caption" center numberOfLines={2}>
          {caption}
        </AppText>
      ) : null}
      <AppText variant="smallStrong" center numberOfLines={2}>
        {info.name}
      </AppText>
      {reversed ? <Badge label={t('common.reversed')} tone="neutral" /> : null}
    </Pressable>
  );
}

const w = (key: string) => `forYou.web.${key}` as StringKey;

/** The full text of one personal type. */
export function PersonalView<T extends PersonalType>({ type, row }: { type: T; row: PersonalRows[T] }) {
  switch (type) {
    case 'daily-horoscope':
      return <HoroscopeView row={row as DailyHoroscopeRow} prefix="dailyHoroscope" />;
    case 'weekly-horoscope':
      return <HoroscopeView row={row as WeeklyHoroscopeRow} prefix="weeklyHoroscope" />;
    case 'life-area-horoscope':
      return <LifeAreaView row={row as LifeAreaRow} />;
    case 'morning-impulse':
      return <MorningView row={row as MorningImpulseRow} />;
    case 'daily-tarot-astro-fusion':
      return <FusionView row={row as FusionRow} />;
    case 'weekly-energy':
      return <WeeklyEnergyView row={row as WeeklyEnergyRow} />;
    case 'weekly-impulse':
      return <WeeklyImpulseView row={row as WeeklyImpulseRow} />;
    case 'monthly-message':
      return <MonthlyMessageView row={row as MonthlyMessageRow} />;
    case 'monthly-outlook':
      return <MonthlyOutlookView row={row as MonthlyOutlookRow} />;
    case 'annual-reading':
      return <AnnualView row={row as AnnualReadingRow} />;
    case 'personal-summary':
      return <SummaryView row={row as PersonalSummaryRow} />;
    default:
      return null;
  }
}

function HoroscopeView({ row, prefix }: { row: DailyHoroscopeRow | WeeklyHoroscopeRow; prefix: 'dailyHoroscope' | 'weeklyHoroscope' }) {
  const { t } = useSettings();
  const styles = useStyles();
  const weekly = 'luckyDays' in row ? row : null;
  return (
    <>
      <Appear index={0}>
        <Panel tone="feature">
          <Section label={t(w(`${prefix}.themeLabel`))} icon="sparkles">
            <AppText variant="subheading">{row.theme}</AppText>
          </Section>
        </Panel>
      </Appear>
      <Appear index={1}>
        <Panel>
          <Section label={t(w(`${prefix}.opportunities`))} text={row.opportunities} icon="trending-up-outline" />
          <View style={styles.rule} />
          <Section label={t(w(`${prefix}.challenges`))} text={row.challenges} icon="eye-outline" />
        </Panel>
      </Appear>
      {weekly ? (
        <Appear index={2}>
          <Panel>
            <Section label={t(w('weeklyHoroscope.luckyDays'))} icon="star-outline">
              <Pills items={weekly.luckyDays} />
            </Section>
            <Section label={t(w('weeklyHoroscope.focusAreas'))} icon="locate-outline">
              <Pills items={weekly.focusAreas} />
            </Section>
          </Panel>
        </Appear>
      ) : null}
      <Appear index={3}>
        <Panel tone="accent">
          <Section label={t(w(`${prefix}.advice`))} icon="leaf-outline">
            <AppText italic style={styles.quote}>
              {row.advice}
            </AppText>
          </Section>
        </Panel>
      </Appear>
    </>
  );
}

function LifeAreaView({ row }: { row: LifeAreaRow }) {
  const { t } = useSettings();
  const styles = useStyles();
  return (
    <>
      <Appear index={0}>
        <Panel tone="feature">
          <AppText variant="subheading">{row.theme}</AppText>
          <Section label={t(w('lifeAreaHoroscope.currentEnergy'))} text={row.currentEnergy} icon="pulse-outline" />
        </Panel>
      </Appear>
      <Appear index={1}>
        <Panel>
          <Section label={t(w('dailyHoroscope.opportunities'))} text={row.opportunities} icon="trending-up-outline" />
          <View style={styles.rule} />
          <Section label={t(w('dailyHoroscope.challenges'))} text={row.challenges} icon="eye-outline" />
        </Panel>
      </Appear>
      <Appear index={2}>
        <Panel tone="accent">
          <Section label={t(w('dailyHoroscope.advice'))} icon="leaf-outline">
            <AppText italic style={styles.quote}>
              {row.advice}
            </AppText>
          </Section>
        </Panel>
      </Appear>
    </>
  );
}

function MorningView({ row }: { row: MorningImpulseRow }) {
  const { t } = useSettings();
  const styles = useStyles();
  return (
    <>
      <Appear index={0}>
        <Panel tone="feature" style={styles.center}>
          <AppText variant="eyebrow" center>
            {t(w('morningImpulse.focusWord'))}
          </AppText>
          <AppText variant="hero" center accent>
            {row.focusWord}
          </AppText>
        </Panel>
      </Appear>
      <Appear index={1}>
        <Panel>
          <Section label={t(w('morningImpulse.messageLabel'))} text={row.message} icon="sunny-outline" />
        </Panel>
      </Appear>
      <Appear index={2}>
        <Panel tone="accent">
          <Section label={t(w('morningImpulse.affirmation'))} icon="heart-outline">
            <AppText italic style={styles.quote}>
              {row.affirmation}
            </AppText>
          </Section>
        </Panel>
      </Appear>
    </>
  );
}

function FusionView({ row }: { row: FusionRow }) {
  const { t } = useSettings();
  const styles = useStyles();
  const harmony = ['identical', 'supportive', 'neutral', 'challenging'].includes(row.elementHarmony) ? row.elementHarmony : 'neutral';
  const phase = row.moonPhase && /^[a-z_]+$/.test(row.moonPhase) ? t(w(`moonPhase.${row.moonPhase}`)) : null;
  return (
    <>
      <Appear index={0}>
        <Panel tone="feature">
          <View style={styles.fusionHead}>
            <CardTile cardId={row.cardId} reversed={row.cardReversed} caption={t(w('dailyFusion.cardOfTheDay'))} width={104} />
            <View style={styles.fusionScore}>
              <ScoreRing value={row.energyScore} size={104} label={t('forYou.energyScore', { score: row.energyScore })} caption={t(w('dailyFusion.astroEnergy'))} />
              {phase ? <Badge label={phase} tone="neutral" icon="moon-outline" /> : null}
            </View>
          </View>
        </Panel>
      </Appear>
      <Appear index={1}>
        <Panel>
          <Section label={t(w('dailyFusion.fusionNarrative'))} text={row.fusionNarrative} icon="planet-outline" />
        </Panel>
      </Appear>
      <Appear index={2}>
        <Panel tone="sunken">
          <Section label={t(w('dailyFusion.elementHarmony'))} icon="flame-outline">
            <AppText variant="subheading">{t(w(`dailyFusion.harmony.${harmony}`))}</AppText>
            <AppText variant="small" muted>
              {t(w(`dailyFusion.harmonyDescription.${harmony}`))}
            </AppText>
          </Section>
        </Panel>
      </Appear>
      <Appear index={3}>
        <Panel tone="accent">
          <Section label={t(w('dailyFusion.todayAdvice'))} icon="leaf-outline">
            <AppText italic style={styles.quote}>
              {row.advice}
            </AppText>
          </Section>
        </Panel>
      </Appear>
    </>
  );
}

function WeeklyEnergyView({ row }: { row: WeeklyEnergyRow }) {
  const { t } = useSettings();
  const styles = useStyles();
  const scores = row.dailyScores ?? [];
  const values = scores.map((s) => s.score);
  const avg = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
  return (
    <>
      <Appear index={0}>
        <Panel tone="feature">
          <Section label={t(w('weeklyEnergy.energyCurve'))} icon="pulse-outline">
            {scores.length ? (
              <EnergyCurve scores={scores} a11y={(s) => t('forYou.dayScoreA11y', { day: s.day, score: s.score, label: s.label })} />
            ) : null}
          </Section>
          {values.length ? (
            <View style={styles.stats}>
              <Stat label={t(w('weeklyEnergy.highest'))} value={Math.max(...values)} />
              <Stat label={t(w('weeklyEnergy.average'))} value={avg} />
              <Stat label={t(w('weeklyEnergy.lowest'))} value={Math.min(...values)} />
            </View>
          ) : null}
        </Panel>
      </Appear>
      <Appear index={1}>
        <Panel>
          <Section label={t(w('weeklyEnergy.overview'))} text={row.overview} icon="telescope-outline" />
        </Panel>
      </Appear>
      <Appear index={2}>
        <View style={styles.twoCol}>
          <Panel style={styles.col}>
            <Section label={t(w('weeklyEnergy.actionDays'))} icon="flash-outline">
              <Bullets items={row.actionDays} />
            </Section>
          </Panel>
          <Panel style={styles.col}>
            <Section label={t(w('weeklyEnergy.restDays'))} icon="cafe-outline">
              <Bullets items={row.restDays} />
            </Section>
          </Panel>
        </View>
      </Appear>
      <Appear index={3}>
        <Panel tone="accent">
          <Section label={t(w('weeklyEnergy.focusArea'))} text={row.focusArea} icon="locate-outline" />
        </Panel>
      </Appear>
      {row.focusCardId !== null && row.focusCardId !== undefined ? (
        <Appear index={4}>
          <Panel>
            <View style={styles.cardRow}>
              <CardTile cardId={row.focusCardId} reversed={!!row.focusCardReversed} />
              <View style={styles.flex}>
                <Section label={t(w('weeklyEnergy.weeklyLeitmotiv'))} text={row.focusCardMessage} />
              </View>
            </View>
          </Panel>
        </Appear>
      ) : null}
    </>
  );
}

function WeeklyImpulseView({ row }: { row: WeeklyImpulseRow }) {
  const { t } = useSettings();
  const styles = useStyles();
  const theme = row.theme && ['general', 'love', 'career', 'spirituality'].includes(row.theme) ? t(w(`weeklyImpulse.theme.${row.theme}`)) : null;
  return (
    <>
      <Appear index={0}>
        <Panel tone="feature">
          <View style={styles.cardRow}>
            <CardTile cardId={row.cardId} reversed={row.cardReversed} width={104} />
            <View style={styles.flex}>
              <AppText variant="eyebrow">{t(w('weeklyImpulse.yourCard'))}</AppText>
              <AppText variant="small" muted>
                {t(w('weeklyImpulse.cardForWeek'))}
              </AppText>
              {theme ? <Badge label={`${t(w('weeklyImpulse.themeLabel'))}: ${theme}`} /> : null}
            </View>
          </View>
        </Panel>
      </Appear>
      <Appear index={1}>
        <Panel>
          <Section label={t(w('weeklyImpulse.yourMessage'))} text={row.message} icon="sparkles-outline" />
        </Panel>
      </Appear>
      <Appear index={2}>
        <Panel tone="accent">
          <Section label={t(w('weeklyImpulse.weeklyAdvice'))} icon="leaf-outline">
            <AppText italic style={styles.quote}>
              {row.advice}
            </AppText>
          </Section>
        </Panel>
      </Appear>
    </>
  );
}

function MonthlyMessageView({ row }: { row: MonthlyMessageRow }) {
  const { t } = useSettings();
  const styles = useStyles();
  return (
    <>
      <Appear index={0}>
        <Panel tone="feature">
          <View style={styles.pair}>
            <CardTile cardId={row.focusCardId} reversed={row.focusCardReversed} caption={t(w('monthlyMessage.focusCard'))} width={96} />
            <CardTile cardId={row.challengeCardId} reversed={row.challengeCardReversed} caption={t(w('monthlyMessage.challengeCard'))} width={96} />
          </View>
        </Panel>
      </Appear>
      <Appear index={1}>
        <Panel>
          <Section label={t(w('monthlyMessage.yourMessage'))} text={row.message} icon="mail-open-outline" />
        </Panel>
      </Appear>
      <Appear index={2}>
        <Panel tone="accent">
          <Section label={t(w('monthlyMessage.focusAdvice'))} text={row.focusAdvice} icon="locate-outline" />
          <View style={styles.rule} />
          <Section label={t(w('monthlyMessage.challengeAdvice'))} text={row.challengeAdvice} icon="git-compare-outline" />
        </Panel>
      </Appear>
    </>
  );
}

function MonthlyOutlookView({ row }: { row: MonthlyOutlookRow }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  return (
    <>
      <Appear index={0}>
        <Panel>
          <Section label={t(w('monthlyOutlook.overviewLabel'))} text={row.overview} icon="telescope-outline" />
        </Panel>
      </Appear>
      {row.dailyEnergies?.length ? (
        <Appear index={1}>
          <Panel tone="feature">
            <Section label={t(w('monthlyOutlook.energyCalendar'))} icon="grid-outline">
              <EnergyCalendar
                days={row.dailyEnergies}
                monthStart={row.monthStart}
                calmLabel={t(w('monthlyHeatmap.calm'))}
                powerfulLabel={t(w('monthlyHeatmap.powerful'))}
                a11y={(d) => `${t('forYou.heatmapA11y', { date: d.date, score: d.score })}${d.label ? `, ${d.label}` : ''}`}
              />
            </Section>
          </Panel>
        </Appear>
      ) : null}
      {row.keyDates?.length ? (
        <Appear index={2}>
          <Panel>
            <Section label={t(w('monthlyOutlook.keyDates'))} icon="calendar-outline">
              <View style={styles.dates}>
                {row.keyDates.map((d, i) => (
                  <View key={i} style={styles.dateRow}>
                    <View style={styles.datePill}>
                      <AppText variant="smallStrong" accent>
                        {keyDateLabel(d.date, row.monthStart, lang)}
                      </AppText>
                    </View>
                    <AppText variant="small" style={styles.flex}>
                      {d.description}
                    </AppText>
                  </View>
                ))}
              </View>
            </Section>
          </Panel>
        </Appear>
      ) : null}
      <Appear index={3}>
        <Panel>
          <Section label={t(w('monthlyOutlook.opportunities'))} text={row.opportunities} icon="trending-up-outline" />
          <View style={styles.rule} />
          <Section label={t(w('monthlyOutlook.challenges'))} text={row.challenges} icon="eye-outline" />
        </Panel>
      </Appear>
      <Appear index={4}>
        <Panel tone="accent">
          <Section label={t(w('monthlyOutlook.advice'))} icon="leaf-outline">
            <AppText italic style={styles.quote}>
              {row.advice}
            </AppText>
          </Section>
        </Panel>
      </Appear>
    </>
  );
}

function AnnualView({ row }: { row: AnnualReadingRow }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const now = new Date();
  const current = now.getFullYear() === row.year ? now.getMonth() + 1 : null;
  const [open, setOpen] = useState<number | null>(current);
  const monthName = (m: number) => new Intl.DateTimeFormat(lang, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(row.year, m - 1, 15)));
  const message = (m: number) => row.messages?.find((x) => x.month === m)?.impulse ?? null;
  const cardW = tablet ? 84 : 64;
  return (
    <>
      <Appear index={0}>
        <Panel tone="feature">
          <Section label={t(w('annualReading.overallTheme'))} icon="infinite-outline">
            <AppText variant="subheading">{row.overallTheme}</AppText>
          </Section>
        </Panel>
      </Appear>
      <Appear index={1}>
        <Panel>
          <Section label={t(w('annualReading.cardOverview'))} icon="albums-outline">
            <View style={styles.months}>
              {[...(row.cards ?? [])]
                .sort((a, b) => a.month - b.month)
                .map((c) => (
                  <MonthCard key={c.month} month={c.month} label={monthName(c.month)} cardId={c.cardId} reversed={c.reversed} width={cardW} active={open === c.month} current={current === c.month} onPress={() => setOpen(c.month)} />
                ))}
            </View>
          </Section>
          {open && message(open) ? (
            <View style={styles.monthMessage} accessibilityLiveRegion="polite">
              <AppText variant="eyebrow">
                {monthName(open)}
                {current === open ? ` · ${t(w('annualReading.currentMonth'))}` : ''}
              </AppText>
              <AppText>{message(open)}</AppText>
            </View>
          ) : null}
        </Panel>
      </Appear>
      {row.cards?.length ? (
        <Appear index={2}>
          <Panel>
            <AnnualEnergyChart cards={row.cards} year={row.year} selected={open} onSelect={setOpen} />
          </Panel>
        </Appear>
      ) : null}
      <Appear index={3}>
        <Panel tone="accent">
          <Section label={t(w('annualReading.overallAdvice'))} icon="leaf-outline">
            <AppText italic style={styles.quote}>
              {row.overallAdvice}
            </AppText>
          </Section>
        </Panel>
      </Appear>
    </>
  );
}

function MonthCard({
  month,
  label,
  cardId,
  reversed,
  width,
  active,
  current,
  onPress,
}: {
  month: number;
  label: string;
  cardId: number;
  reversed: boolean;
  width: number;
  active: boolean;
  current: boolean;
  onPress: () => void;
}) {
  const { card } = useContent();
  const { t } = useSettings();
  const styles = useStyles();
  const info = card(cardId);
  if (!info) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={t('forYou.monthA11y', { month: label, card: `${info.name}${reversed ? `, ${t('common.reversed')}` : ''}` })}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [styles.month, { width: width + 8 }, active && styles.monthActive, pressed && styles.pressed]}
    >
      <AppText variant="caption" center numberOfLines={1} style={current ? styles.currentMonth : undefined} maxFontSizeMultiplier={1.3}>
        {label.slice(0, 3)}
      </AppText>
      <CardImage cardKey={info.key} width={width} reversed={reversed} />
      <AppText variant="caption" center numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {String(month).padStart(2, '0')}
      </AppText>
    </Pressable>
  );
}

function SummaryView({ row }: { row: PersonalSummaryRow }) {
  const { t } = useSettings();
  const styles = useStyles();
  const paragraphs = (row.narrative ?? '').split(/\n{2,}/).filter((p) => p.trim());
  return (
    <>
      <Appear index={0}>
        <Panel tone="feature">
          <Section label={t(w('dashboard.personalSummary.synthesisTitle'))} icon="git-merge-outline">
            {paragraphs.map((p, i) => (
              <AppText key={i}>{p.trim()}</AppText>
            ))}
          </Section>
        </Panel>
      </Appear>
      {row.focusPoints?.length ? (
        <Appear index={1}>
          <Panel>
            <Section label={t(w('dashboard.personalSummary.focusPoints'))} icon="locate-outline">
              <Bullets items={row.focusPoints} numbered />
            </Section>
          </Panel>
        </Appear>
      ) : null}
      {row.reflectionQuestion ? (
        <Appear index={2}>
          <Panel tone="accent">
            <AppText variant="subheading" italic style={styles.question}>
              {row.reflectionQuestion}
            </AppText>
          </Panel>
        </Appear>
      ) : null}
    </>
  );
}

export function Bullets({ items, numbered }: { items: readonly string[]; numbered?: boolean }) {
  const styles = useStyles();
  return (
    <View style={styles.bullets} accessibilityRole="list">
      {items.map((item, i) => (
        <View key={i} style={styles.bullet}>
          <AppText style={styles.marker} importantForAccessibility="no">
            {numbered ? `${i + 1}.` : '✦'}
          </AppText>
          <AppText style={styles.flex}>{item}</AppText>
        </View>
      ))}
    </View>
  );
}

function Pills({ items }: { items: readonly string[] }) {
  const styles = useStyles();
  return (
    <View style={styles.pills}>
      {items.map((item, i) => (
        <Badge key={i} label={item} />
      ))}
      {!items.length ? <View style={styles.flex} /> : null}
    </View>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  const styles = useStyles();
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="number">{value}</AppText>
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  section: { gap: space.sm },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  rule: { height: 1, backgroundColor: c.line },
  quote: { fontSize: 17, lineHeight: 26 },
  question: { textAlign: 'center' },
  center: { alignItems: 'center', paddingVertical: space.xl },
  cardTile: { alignItems: 'center', gap: space.xs },
  pressed: { opacity: 0.8 },
  fusionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', gap: space.lg, flexWrap: 'wrap' },
  fusionScore: { alignItems: 'center', gap: space.sm },
  stats: { flexDirection: 'row', gap: space.sm },
  stat: { flex: 1, alignItems: 'center', paddingVertical: space.md, borderRadius: radius.control, backgroundColor: c.surfaceSunken, gap: 2 },
  twoCol: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  col: { flexGrow: 1, flexBasis: 260 },
  cardRow: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' },
  pair: { flexDirection: 'row', justifyContent: 'space-evenly', gap: space.lg },
  flex: { flex: 1 },
  dates: { gap: space.md },
  dateRow: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  datePill: { paddingHorizontal: space.sm + 2, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong },
  months: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' },
  month: { alignItems: 'center', gap: 4, paddingVertical: space.xs, borderRadius: radius.sm, borderWidth: 1, borderColor: 'transparent' },
  monthActive: { borderColor: c.accent, backgroundColor: c.accentSoft },
  currentMonth: { color: c.accent },
  monthMessage: { gap: space.xs, padding: space.md, borderRadius: radius.control, backgroundColor: c.surfaceSunken },
  bullets: { gap: space.sm },
  bullet: { flexDirection: 'row', gap: space.sm },
  marker: { color: c.accent, minWidth: 18 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
}));
