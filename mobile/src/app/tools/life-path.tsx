import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import type { LifePathBundle } from '@/api/astroTypes';
import { useTools } from '@/content/tools';
import { DateFields, numbersOf, partsOf, type DateParts } from '@/features/DateFields';
import { Faq } from '@/features/lifePath/Faq';
import { haptics } from '@/lib/haptics';
import { lifePath, rootNumber, type LifePathResult } from '@/lib/lifePath';
import { useBirth } from '@/state/birth';
import { useT } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { PageTitle, SectionHeader } from '@/ui/SectionHeader';
import { EmptyState } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { fonts, radius, space } from '@/ui/theme';

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

/** Life path number (numerology): the website's calculator, its texts for 1–9, 11, 22, 33 and the guide. Offline. */
export default function LifePathScreen() {
  const t = useT();
  const tools = useTools();
  const bundle = tools.lifePath;
  if (!bundle) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('profile.lifePath.title') }} />
        <EmptyState icon="calculator-outline" title={t('profile.lifePath.title')} text={t('errors.not_found')} />
      </Screen>
    );
  }
  return <LifePathBody bundle={bundle} />;
}

function LifePathBody({ bundle }: { bundle: LifePathBundle }) {
  const t = useT();
  const styles = useStyles();
  const { birth } = useBirth();
  const copy = bundle.copy;
  const [date, setDate] = useState<DateParts>(() => partsOf(birth.date));
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LifePathResult | null>(null);
  const [opened, setOpened] = useState<number | null>(null);
  const textOf = (n: number) => bundle.texts.find((x) => x.number === n);
  const title = (n: number) => `${fill(bundle.numberName, { n })}${bundle.colon}${textOf(n)?.name ?? ''}`;

  const calculate = () => {
    const { day, month, year } = numbersOf(date);
    const res = lifePath(day, month, year, new Date(), bundle.yearMin);
    setError(res ? null : t('profile.lifePath.invalid'));
    setResult(res);
    if (res) {
      haptics.success();
      setOpened(res.number);
    } else haptics.error();
  };

  const part = (label: string, steps: (number | string)[]) => (
    <View style={styles.calcRow}>
      <AppText variant="small" muted style={styles.calcLabel}>
        {label}
      </AppText>
      <AppText variant="smallStrong" style={styles.calcSteps}>
        {steps.join(' → ')}
      </AppText>
    </View>
  );

  const details = (n: number) => {
    const text = textOf(n);
    if (!text) return null;
    const rows: [string, string][] = [
      [copy.labels.essence, text.essence],
      [copy.labels.strengths, text.strengths],
      [copy.labels.shadows, text.shadows],
      [copy.labels.love, text.love],
      [copy.labels.work, text.work],
    ];
    return (
      <View style={styles.details}>
        <View style={styles.keywords}>
          {text.keywords.map((k) => (
            <Badge key={k} label={k} />
          ))}
        </View>
        {rows.map(([label, body]) => (
          <View key={label} style={styles.textBlock}>
            <AppText variant="eyebrow">{label}</AppText>
            <AppText>{body}</AppText>
          </View>
        ))}
        <Panel tone="sunken">
          <AppText variant="eyebrow">{copy.labels.question}</AppText>
          <AppText variant="subheading" italic>
            {text.question}
          </AppText>
        </Panel>
      </View>
    );
  };

  return (
    <Screen underHeader wide>
      <Stack.Screen options={{ title: t('profile.lifePath.title') }} />
      <PageTitle title={copy.h1} lead={copy.lead} />

      <Panel>
        <DateFields label={t('profile.lifePath.fromBirth')} value={date} onChange={setDate} labels={copy.form} error={error} />
        <Button label={copy.form.submit} icon="sparkles-outline" onPress={calculate} />
      </Panel>

      {result ? (
        <Appear>
          <Panel tone="feature" style={styles.result}>
            <AppText variant="eyebrow" center>
              {copy.result.overline}
            </AppText>
            <View style={styles.numberRing} accessible accessibilityLabel={`${t('profile.lifePath.yourNumber')}: ${result.number}`}>
              <AppText style={styles.number} maxFontSizeMultiplier={1.2}>
                {result.number}
              </AppText>
            </View>
            <AppText variant="title" center>
              {textOf(result.number)?.name ?? ''}
            </AppText>
            {result.master ? <Badge label={fill(copy.result.master, { root: rootNumber(result.number) })} tone="premium" icon="star" /> : null}

            <View style={styles.calc}>
              <AppText variant="eyebrow">{copy.result.calc}</AppText>
              {part(copy.result.day, result.day.steps)}
              {part(copy.result.month, result.month.steps)}
              {part(copy.result.year, result.year.steps)}
              {part(copy.result.sum, [`${result.day.reduced} + ${result.month.reduced} + ${result.year.reduced}`, ...result.sumSteps])}
              {[result.day, result.month, result.year].some((p) => [11, 22, 33].includes(p.reduced)) ? (
                <AppText variant="caption">{copy.result.masterKept}</AppText>
              ) : null}
            </View>
            {details(result.number)}
            {result.master ? (
              <Button kind="secondary" label={fill(copy.result.readRoot, { root: rootNumber(result.number) })} onPress={() => setOpened(rootNumber(result.number))} />
            ) : null}
            <Button kind="secondary" icon="person-outline" label={copy.result.birthCard} onPress={() => router.push('/tools/birth-card')} />
            <Button
              kind="ghost"
              label={copy.result.again}
              onPress={() => setResult(null)}
            />
          </Panel>
        </Appear>
      ) : null}

      <SectionHeader title={copy.overviewTitle} text={copy.numbersIntro} />
      <View style={styles.grid}>
        {bundle.numbers.map((n) => {
          const selected = opened === n;
          return (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityState={{ expanded: selected }}
              accessibilityLabel={title(n)}
              onPress={() => {
                haptics.select();
                setOpened(selected ? null : n);
              }}
              style={({ pressed }) => [styles.tile, selected && styles.tileSelected, bundle.masterNumbers.includes(n) && styles.tileMaster, pressed && styles.pressed]}
            >
              <AppText style={[styles.tileNumber, selected && styles.tileNumberSelected]} maxFontSizeMultiplier={1.3}>
                {n}
              </AppText>
              <AppText variant="caption" center numberOfLines={3} style={selected ? styles.tileTextSelected : undefined}>
                {textOf(n)?.name ?? ''}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {opened !== null && opened !== result?.number ? (
        <Appear>
          <Panel>
            <AppText variant="heading">{title(opened)}</AppText>
            {details(opened)}
          </Panel>
        </Appear>
      ) : null}

      <Panel>
        <AppText variant="heading">{copy.howTitle}</AppText>
        {copy.how.map((step, i) => (
          <View key={i} style={styles.step}>
            <View style={styles.stepNo}>
              <AppText variant="smallStrong" accent>
                {i + 1}
              </AppText>
            </View>
            <AppText style={styles.flex}>{step}</AppText>
          </View>
        ))}
        <AppText variant="small" muted italic>
          {copy.example}
        </AppText>
      </Panel>

      <Panel tone="sunken">
        <AppText variant="subheading">{copy.mastersTitle}</AppText>
        <AppText variant="small">{copy.mastersIntro}</AppText>
      </Panel>

      {[copy.difference, copy.limits].map((section) => (
        <Panel key={section.title}>
          <AppText variant="subheading">{section.title}</AppText>
          {section.paragraphs.map((p, i) => (
            <AppText key={i} variant="small">
              {p}
            </AppText>
          ))}
        </Panel>
      ))}

      <Panel tone="feature">
        <AppText variant="subheading">{copy.tarot.title}</AppText>
        <AppText variant="small">{copy.tarot.text}</AppText>
        <View style={styles.links}>
          <Button kind="secondary" small label={copy.tarot.birthCard} onPress={() => router.push('/tools/birth-card')} style={styles.link} />
          <Button kind="secondary" small label={copy.tarot.yearCard} onPress={() => router.push('/tools/year-card')} style={styles.link} />
        </View>
      </Panel>

      <Faq title={copy.faqTitle} items={copy.faq} />
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  result: { alignItems: 'stretch', gap: space.lg },
  numberRing: {
    alignSelf: 'center',
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 2,
    borderColor: c.accent,
    backgroundColor: c.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: { fontFamily: fonts.display, fontSize: 64, lineHeight: 72, color: c.accent, fontVariant: ['tabular-nums'] },
  calc: { gap: space.xs, padding: space.md, borderRadius: radius.control, backgroundColor: c.surfaceSunken },
  calcRow: { flexDirection: 'row', gap: space.md },
  calcLabel: { width: 90 },
  calcSteps: { flex: 1, fontVariant: ['tabular-nums'] },
  details: { gap: space.md },
  keywords: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  textBlock: { gap: space.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tile: {
    flexGrow: 1,
    flexBasis: '30%',
    minHeight: 96,
    padding: space.sm,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tileMaster: { borderColor: c.lineStrong },
  tileSelected: { backgroundColor: c.accent, borderColor: c.accent },
  tileNumber: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: c.accent },
  tileNumberSelected: { color: c.accentInk },
  tileTextSelected: { color: c.accentInk },
  pressed: { opacity: 0.8 },
  step: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  stepNo: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  link: { flexGrow: 1, flexBasis: 180 },
}));
