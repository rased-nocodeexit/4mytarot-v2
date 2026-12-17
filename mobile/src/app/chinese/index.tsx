import { router, Stack, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import type { ChineseYearText, SignsBundle } from '@/api/astroTypes';
import { useChineseBundle } from '@/features/compat/hooks';
import { chineseNames, formatDay } from '@/features/chinese/format';
import { emptyPerson, type PersonDraft } from '@/features/compat/PersonFields';
import { bornBeforeNewYear, CHINESE_EMOJI, chineseYearOf, isChineseSign, visibleYearText, zurichDay, type ChineseYearRow } from '@/lib/chinese';
import { isoFromParts } from '@/lib/compat';
import { haptics } from '@/lib/haptics';
import { useBirth } from '@/state/birth';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Animate, Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { PageTitle, SectionHeader } from '@/ui/SectionHeader';
import { SkeletonCard } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { fonts, HIT, radius, space } from '@/ui/theme';

/** Chinese horoscope: the year's texts (Nov–Oct), the animal of a date of birth, the twelve animals, the year table. */
export default function ChineseHub() {
  const { t } = useSettings();
  const bundle = useChineseBundle();
  return (
    <Screen underHeader wide onRefresh={bundle.reload} refreshing={bundle.refreshing && bundle.data !== null}>
      <Stack.Screen options={{ title: t('compat.chinese.title') }} />
      <RemoteView state={bundle} skeleton={<SkeletonCard lines={8} media />}>
        {(data) => <Hub data={data} />}
      </RemoteView>
    </Screen>
  );
}

function Hub({ data }: { data: SignsBundle }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet, largeText } = useLayout();
  const yearText = visibleYearText(data.chineseYearTexts, zurichDay());
  const names = useMemo(() => chineseNames(data), [data]);
  const columns = tablet ? 6 : largeText ? 2 : 3;

  return (
    <>
      <PageTitle title={yearText?.hubH1 ?? t('compat.chinese.title')} lead={yearText?.hubIntro ?? t('compat.chinese.lead')} />
      {yearText ? (
        <Appear>
          <YearBanner text={yearText} sign={(data.chineseYears ?? []).find((y) => y.year === yearText.year)?.sign ?? null} />
        </Appear>
      ) : null}

      <View style={[styles.columns, tablet && styles.columnsWide]}>
        <Appear index={1} style={tablet ? styles.flex : undefined}>
          <Calculator data={data} names={names} note={yearText?.calculatorNote} />
        </Appear>
        <View style={[styles.flex, styles.section]}>
          <SectionHeader title={t('compat.chinese.animalsTitle')} />
          <View style={styles.grid}>
            {(data.chinese ?? []).map((s, i) => (
              <Appear key={s.key} index={i} style={{ width: `${100 / columns}%` }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${s.name}, ${s.element.name}, ${s.yinYang.name}`}
                  onPress={() => {
                    haptics.tap();
                    router.push(`/chinese/${s.key}` as Href);
                  }}
                  style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
                >
                  <AppText style={styles.tileEmoji} importantForAccessibility="no">
                    {isChineseSign(s.key) ? CHINESE_EMOJI[s.key] : s.emoji}
                  </AppText>
                  <AppText variant="bodyStrong" center numberOfLines={1}>
                    {s.name}
                  </AppText>
                  <AppText variant="caption" center numberOfLines={1}>
                    {s.element.name} · {s.yinYang.name}
                  </AppText>
                </Pressable>
              </Appear>
            ))}
          </View>
          <Button kind="secondary" icon="heart-half-outline" label={t('compat.chinese.compare')} onPress={() => router.push('/compat/chinese')} />
        </View>
      </View>

      <YearTable rows={data.chineseYears ?? []} text={yearText} names={names} lang={lang} />
    </>
  );
}

function YearBanner({ text, sign }: { text: ChineseYearText; sign: string | null }) {
  const { t } = useSettings();
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  return (
    <Panel tone="feature" elevated>
      <View style={styles.bannerHead}>
        <AppText style={styles.bannerEmoji} importantForAccessibility="no">
          {isChineseSign(sign) ? CHINESE_EMOJI[sign] : '✦'}
        </AppText>
        <View style={styles.flex}>
          <AppText variant="heading">{text.bannerTitle}</AppText>
        </View>
      </View>
      <AppText>{text.bannerText}</AppText>
      <View style={styles.facts}>
        {text.newYearFacts.map((f) => (
          <View key={f.label} style={styles.fact}>
            <AppText variant="caption" style={styles.factLabel}>
              {f.label}
            </AppText>
            <AppText variant="smallStrong" style={styles.flex}>
              {f.value}
            </AppText>
          </View>
        ))}
      </View>
      <Animate>
        {open ? (
          <View style={styles.section}>
            <AppText variant="subheading">{text.newYearTitle}</AppText>
            {text.newYear.map((p, i) => (
              <AppText key={i}>{p}</AppText>
            ))}
          </View>
        ) : null}
      </Animate>
      <Button kind="ghost" small compact icon={open ? 'chevron-up' : 'chevron-down'} label={open ? t('ui.showLess') : text.newYearTitle} onPress={() => setOpen((o) => !o)} />
    </Panel>
  );
}

function Calculator({ data, names, note }: { data: SignsBundle; names: ReturnType<typeof chineseNames>; note?: string }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { birth } = useBirth();
  const [draft, setDraft] = useState<PersonDraft>(() => {
    const m = birth.date ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(birth.date) : null;
    return m ? { ...emptyPerson, day: String(Number(m[3])), month: String(Number(m[2])), year: m[1] } : emptyPerson;
  });
  const [result, setResult] = useState<{ iso: string; row: ChineseYearRow | null } | null>(null);
  const [error, setError] = useState(false);
  const digits = (v: string, max: number) => v.replace(/\D/g, '').slice(0, max);

  const calculate = () => {
    const iso = isoFromParts(draft.day, draft.month, draft.year);
    if (!iso) {
      setError(true);
      haptics.warning();
      return;
    }
    setError(false);
    haptics.success();
    setResult({ iso, row: chineseYearOf(iso, data.chineseYears ?? []) });
  };

  const row = result?.row ?? null;
  const animal = row ? (data.chinese ?? []).find((s) => s.key === row.sign) : null;

  return (
    <Panel>
      <AppText variant="heading">{t('compat.chinese.calcTitle')}</AppText>
      <AppText variant="small" muted>
        {t('compat.chinese.calcText')}
      </AppText>
      <View style={styles.dateRow}>
        <View style={styles.flex}>
          <Field label={t('compat.day')} value={draft.day} onChangeText={(v) => setDraft((d) => ({ ...d, day: digits(v, 2) }))} keyboardType="number-pad" maxLength={2} placeholder="DD" />
        </View>
        <View style={styles.flex}>
          <Field label={t('compat.month')} value={draft.month} onChangeText={(v) => setDraft((d) => ({ ...d, month: digits(v, 2) }))} keyboardType="number-pad" maxLength={2} placeholder="MM" />
        </View>
        <View style={styles.wide}>
          <Field label={t('compat.year')} value={draft.year} onChangeText={(v) => setDraft((d) => ({ ...d, year: digits(v, 4) }))} keyboardType="number-pad" maxLength={4} placeholder="YYYY" />
        </View>
      </View>
      {error ? (
        <AppText variant="small" style={styles.error} accessibilityLiveRegion="polite">
          {t('compat.dateInvalid')}
        </AppText>
      ) : null}
      <Button label={t('compat.chinese.calcButton')} icon="sparkles" onPress={calculate} disabled={!draft.day || !draft.month || draft.year.length < 4} />
      <Animate>
        {result ? (
          row && animal ? (
            <Appear>
              <Panel tone="accent" accessibilityLabel={`${t('compat.chinese.yourAnimal')}: ${animal.name}`}>
                <View style={styles.resultHead}>
                  <AppText style={styles.resultEmoji} importantForAccessibility="no">
                    {isChineseSign(row.sign) ? CHINESE_EMOJI[row.sign] : animal.emoji}
                  </AppText>
                  <View style={styles.flex}>
                    <AppText variant="eyebrow">{t('compat.chinese.yourAnimal')}</AppText>
                    <AppText variant="title">{animal.name}</AppText>
                  </View>
                </View>
                <View style={styles.badges}>
                  <Badge label={names.elements[row.element] ?? row.element} tone="free" />
                  <Badge label={names.yinYang[row.yinYang] ?? row.yinYang} tone="neutral" />
                </View>
                <AppText variant="small">{t('compat.chinese.yearSpan', { start: formatDay(row.start, lang), end: formatDay(row.end, lang) })}</AppText>
                {bornBeforeNewYear(result.iso, row) ? <AppText variant="small" accent>{t('compat.chinese.beforeNewYear', { year: Number(result.iso.slice(0, 4)) })}</AppText> : null}
                <Button kind="secondary" small label={t('compat.chinese.openAnimal', { animal: animal.name })} trailingIcon="arrow-forward" onPress={() => router.push(`/chinese/${row.sign}` as Href)} />
              </Panel>
            </Appear>
          ) : (
            <AppText variant="small" muted>
              {t('compat.chinese.outsideTable')}
            </AppText>
          )
        ) : note ? (
          <AppText variant="caption">{note}</AppText>
        ) : null}
      </Animate>
    </Panel>
  );
}

function YearTable({ rows, text, names, lang }: { rows: ChineseYearRow[]; text: ChineseYearText | null; names: ReturnType<typeof chineseNames>; lang: string }) {
  const { t } = useSettings();
  const styles = useStyles();
  const [all, setAll] = useState(false);
  const thisYear = new Date().getFullYear();
  const shown = all ? rows : rows.filter((r) => Math.abs(r.year - thisYear) <= 4);
  if (!rows.length) return null;
  return (
    <View style={styles.section}>
      <SectionHeader title={text?.tableTitle ?? t('compat.chinese.allYears')} text={text?.tableIntro} />
      <Panel dense>
        <Animate>
          {shown.map((r, i) => (
            <Pressable
              key={r.year}
              accessibilityRole="button"
              accessibilityLabel={`${r.year}: ${names.animals[r.sign] ?? r.sign}, ${names.elements[r.element] ?? r.element}. ${formatDay(r.start, lang)} – ${formatDay(r.end, lang)}`}
              onPress={() => router.push(`/chinese/${r.sign}` as Href)}
              style={({ pressed }) => [styles.yearRow, i > 0 && styles.yearDivider, r.year === thisYear && styles.yearCurrent, pressed && styles.pressed]}
            >
              <AppText style={styles.yearNum}>{r.year}</AppText>
              <AppText style={styles.yearEmoji} importantForAccessibility="no">
                {isChineseSign(r.sign) ? CHINESE_EMOJI[r.sign] : ''}
              </AppText>
              <View style={styles.flex}>
                <AppText variant="smallStrong">
                  {names.animals[r.sign] ?? r.sign} · {names.elements[r.element] ?? r.element}
                </AppText>
                <AppText variant="caption">
                  {formatDay(r.start, lang)} – {formatDay(r.end, lang)}
                </AppText>
              </View>
            </Pressable>
          ))}
        </Animate>
      </Panel>
      <Button kind="ghost" small compact icon={all ? 'chevron-up' : 'chevron-down'} label={all ? t('compat.chinese.fewerYears') : t('compat.chinese.allYears')} onPress={() => setAll((a) => !a)} />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1 },
  wide: { flex: 1.4 },
  section: { gap: space.md },
  columns: { gap: space.xl },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  bannerHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  bannerEmoji: { fontSize: 40, lineHeight: 48 },
  facts: { gap: space.xs, borderTopWidth: 1, borderTopColor: c.line, paddingTop: space.md },
  fact: { flexDirection: 'row', gap: space.md, alignItems: 'baseline' },
  factLabel: { width: 110 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -space.xs },
  tile: {
    margin: space.xs,
    paddingVertical: space.md,
    paddingHorizontal: space.xs,
    alignItems: 'center',
    gap: 2,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
    minHeight: HIT + 40,
  },
  tileEmoji: { fontSize: 32, lineHeight: 40 },
  pressed: { opacity: 0.75 },
  dateRow: { flexDirection: 'row', gap: space.sm },
  error: { color: c.danger },
  resultHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  resultEmoji: { fontSize: 52, lineHeight: 60 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  yearRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT + 8, paddingVertical: space.sm, paddingHorizontal: space.xs, borderRadius: radius.sm },
  yearDivider: { borderTopWidth: 1, borderTopColor: c.line },
  yearCurrent: { backgroundColor: c.accentSoft },
  yearNum: { fontFamily: fonts.display, fontSize: 20, lineHeight: 24, width: 54, fontVariant: ['tabular-nums'] },
  yearEmoji: { fontSize: 22, lineHeight: 28 },
}));
