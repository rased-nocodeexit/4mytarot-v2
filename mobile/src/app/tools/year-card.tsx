import { useState } from 'react';
import { View } from 'react-native';

import { useTools } from '@/content/tools';
import { DateFields, numbersOf, partsOf, type DateParts } from '@/features/DateFields';
import { Faq } from '@/features/lifePath/Faq';
import { MajorCard } from '@/features/tools/MajorCard';
import { YearCardThemes } from '@/features/tools/PageExtras';
import { yearCardFaq } from '@/features/tools/pageText';
import { defaultYearCardYear, universalYearCard, yearCard, yearCardPath } from '@/lib/tarotNumbers';
import { useBirth } from '@/state/birth';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Appear } from '@/ui/motion';
import { Chip } from '@/ui/Chip';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { fonts, space } from '@/ui/theme';

const fill = (s: string, values: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));

/**
 * Tarot Year Card: birthday + a year → the card of that year with the calculation path, its
 * questions and a practical example, and the year's own card; the method section as on the
 * website. Offline.
 */
export default function YearCardScreen() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const tools = useTools();
  const { card } = useContent();
  const { birth } = useBirth();
  const copy = tools.yearCard.copy;
  const reflection = tools.yearCard.reflection;
  const thisYear = new Date().getFullYear();
  const [date, setDate] = useState<DateParts>(() => ({ ...partsOf(birth.date), year: '' }));
  const [year, setYear] = useState(defaultYearCardYear(new Date()));
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ id: number; steps: string; year: number } | null>(null);
  const universal = universalYearCard(result?.year ?? year);

  const calculate = () => {
    const { day, month } = numbersOf(date);
    const id = yearCard(day, month, year);
    setError(id === null ? t('tools.invalidDate') : null);
    setResult(id === null ? null : { id, steps: yearCardPath(day, month, year, card(id)?.name ?? tools.names[id] ?? ''), year });
  };

  return (
    <Screen underHeader>
      <AppText muted>{t('tools.yearIntro')}</AppText>
      {!result ? (
        <>
          <DateFields label={t('birth.date')} value={date} onChange={setDate} labels={copy.form} withYear={false} error={error} />
          <View style={styles.block}>
            <AppText variant="small" style={styles.label}>
              {t('tools.yearLabel')}
            </AppText>
            <View style={styles.chips}>
              {[thisYear - 1, thisYear, thisYear + 1, thisYear + 2].map((y) => (
                <Chip key={y} small label={String(y)} selected={y === year} onPress={() => setYear(y)} />
              ))}
            </View>
          </View>
          <Button icon="sparkles" label={copy.form.submit} onPress={calculate} />
        </>
      ) : (
        <>
          <Appear>
            <MajorCard tone="feature" label={fill(copy.result, { year: result.year })} cardId={result.id} text={tools.yearCard.cards[result.id]?.theme ?? ''} />
          </Appear>
          <Panel>
            <AppText variant="eyebrow">{reflection?.labels.path ?? tools.birthCard.copy.result.calc}</AppText>
            <AppText>{result.steps}</AppText>
          </Panel>
          {reflection?.cards[result.id] ? (
            <>
              <Panel>
                <AppText variant="eyebrow" accessibilityRole="header">
                  {reflection.labels.questions}
                </AppText>
                <View style={styles.how}>
                  {reflection.cards[result.id].questions.map((q, i) => (
                    <AppText key={q}>
                      {i + 1}. {q}
                    </AppText>
                  ))}
                </View>
              </Panel>
              <Panel tone="accent">
                <AppText variant="eyebrow" accessibilityRole="header">
                  {reflection.labels.example}
                </AppText>
                <AppText>{reflection.cards[result.id].example}</AppText>
              </Panel>
            </>
          ) : null}
          <Button kind="secondary" icon="refresh" label={copy.again} onPress={() => setResult(null)} />
        </>
      )}
      <Panel>
        <AppText variant="eyebrow" accessibilityRole="header">
          {fill(copy.universalTitle, { year: result?.year ?? year, card: card(universal)?.name ?? '' })}
        </AppText>
        <AppText variant="small">{fill(copy.universalText, { year: result?.year ?? year, card: card(universal)?.name ?? '' })}</AppText>
      </Panel>
      <Panel tone="sunken">
        <AppText variant="eyebrow">{t('tools.howTitle')}</AppText>
        <View style={styles.how}>
          {copy.how.map((h, i) => (
            <AppText key={i} variant="small">
              {i + 1}. {h}
            </AppText>
          ))}
        </View>
      </Panel>
      {reflection ? (
        <Panel tone="sunken">
          <AppText variant="eyebrow" accessibilityRole="header">
            {reflection.method.title}
          </AppText>
          <View style={styles.how}>
            {reflection.method.ours.map((p) => (
              <AppText key={p} variant="small">
                {p}
              </AppText>
            ))}
            <AppText variant="bodyStrong" accessibilityRole="header">
              {reflection.method.differTitle}
            </AppText>
            {reflection.method.differ.map((d) => (
              <View key={d.title}>
                <AppText variant="small" style={styles.label}>
                  {d.title}
                </AppText>
                <AppText variant="small">{d.text}</AppText>
              </View>
            ))}
            <AppText variant="small">{reflection.method.note}</AppText>
          </View>
        </Panel>
      ) : null}
      <YearCardThemes tools={tools} year={result?.year ?? year} />
      {tools.yearCard.faq ? <Faq title={tools.yearCard.faq.title} items={yearCardFaq(tools, result?.year ?? year, lang)} /> : null}
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  block: { gap: space.sm },
  label: { fontFamily: fonts.bodyMedium },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  how: { gap: space.sm },
}));
