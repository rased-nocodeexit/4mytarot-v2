import { useState } from 'react';
import { View } from 'react-native';

import { useTools } from '@/content/tools';
import { DateFields, numbersOf, partsOf, type DateParts, emptyDate } from '@/features/DateFields';
import { Faq } from '@/features/lifePath/Faq';
import { MajorCard } from '@/features/tools/MajorCard';
import { BirthCardTable, BirthCardTexts } from '@/features/tools/PageExtras';
import { birthCards, birthCardSteps, type BirthCards } from '@/lib/tarotNumbers';
import { useBirth } from '@/state/birth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** Tarot Birth Card: personality and soul card from the date of birth. Offline. */
export default function BirthCardScreen() {
  const { birth } = useBirth();
  // Re-initialised when the birth data arrives (the account's profile loads after the screen).
  return <BirthCardScreenForm key={[birth.date, birth.time, birth.place].join('|')} />;
}

function BirthCardScreenForm() {
  const t = useT();
  const styles = useStyles();
  const tools = useTools();
  const { birth } = useBirth();
  const copy = tools.birthCard.copy;
  const [date, setDate] = useState<DateParts>(() => partsOf(birth.date));
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ cards: BirthCards; steps: string } | null>(null);
  const text = (id: number) => tools.birthCard.cards[id]?.text ?? '';

  const calculate = (parts: DateParts) => {
    const { day, month, year } = numbersOf(parts);
    const cards = year >= tools.birthCard.yearMin && year <= new Date().getFullYear() ? birthCards(day, month, year) : null;
    setError(cards ? null : t('tools.invalidDate'));
    setResult(cards ? { cards, steps: birthCardSteps(day, month, year) } : null);
  };

  return (
    <Screen underHeader>
      <AppText muted>{t('tools.birthIntro')}</AppText>
      {!result ? (
        <>
          <DateFields label={t('birth.date')} value={date} onChange={setDate} labels={copy.form} error={error} />
          <Button icon="sparkles" label={copy.form.submit} onPress={() => calculate(date)} />
        </>
      ) : (
        <>
          <AppText variant="eyebrow" accessibilityRole="header">
            {copy.result.overline}
          </AppText>
          <Appear style={styles.results}>
            {result.cards.personality === result.cards.soul ? (
              <MajorCard tone="feature" label={copy.result.both} cardId={result.cards.personality} text={text(result.cards.personality)} />
            ) : (
              <>
                <MajorCard tone="feature" label={copy.result.personality} cardId={result.cards.personality} text={text(result.cards.personality)} />
                {result.cards.middle !== null && <MajorCard label={copy.result.middle} cardId={result.cards.middle} text={text(result.cards.middle)} />}
                <MajorCard label={copy.result.soul} cardId={result.cards.soul} text={text(result.cards.soul)} />
              </>
            )}
          </Appear>
          <Panel>
            <AppText variant="eyebrow">{copy.result.calc}</AppText>
            <AppText>{result.steps}</AppText>
          </Panel>
          <Button
            kind="secondary"
            icon="refresh"
            label={copy.result.again}
            onPress={() => {
              setResult(null);
              setDate(emptyDate);
            }}
          />
        </>
      )}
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
      <BirthCardTable tools={tools} />
      <BirthCardTexts tools={tools} />
      {tools.birthCard.faq ? <Faq title={tools.birthCard.faq.title} items={tools.birthCard.faq.items} /> : null}
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  results: { gap: space.lg },
  how: { gap: space.sm },
}));
