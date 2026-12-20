import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useTools } from '@/content/tools';
import { Faq } from '@/features/lifePath/Faq';
import { YesNoTable } from '@/features/tools/PageExtras';
import { ToolCard } from '@/features/tools/ToolCard';
import { haptics } from '@/lib/haptics';
import { drawUpright } from '@/lib/tools';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** Yes or No Tarot: one upright card for a yes/no question. Offline (tools bundle). */
export default function YesNoScreen() {
  const t = useT();
  const tools = useTools();
  const styles = useStyles();
  const { width } = useLayout();
  const [question, setQuestion] = useState('');
  const [cardId, setCardId] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const yn = tools.yesNo;
  const entry = cardId !== null ? yn.cards[cardId] : null;
  const cardWidth = Math.min(Math.round(width * 0.46), 200);

  const draw = () => {
    haptics.light();
    setCardId(drawUpright(1)[0]);
    setRevealed(false);
  };

  return (
    <Screen underHeader>
      <AppText muted>{t('tools.yesNoIntro')}</AppText>
      {cardId === null ? (
        <>
          <Panel tone="feature">
            <Field
              label={t('tools.question')}
              placeholder={yn.copy.questionPlaceholder}
              value={question}
              onChangeText={setQuestion}
              maxLength={300}
              multiline
              counter
            />
            <Button icon="sparkles" label={yn.copy.draw} onPress={draw} />
          </Panel>
        </>
      ) : (
        <>
          {question.trim() ? (
            <Panel tone="accent">
              <AppText variant="eyebrow">{t('tools.question')}</AppText>
              <AppText>{question.trim()}</AppText>
            </Panel>
          ) : null}
          <View style={styles.stage}>
            <ToolCard cardId={cardId} revealed={revealed} onReveal={() => setRevealed(true)} width={cardWidth} caption={yn.copy.yourCard} />
            {!revealed && (
              <AppText muted center>
                {t('today.tapToReveal')}
              </AppText>
            )}
          </View>
          {revealed && entry && (
            <Appear>
              <Panel tone="feature" elevated>
                <AppText variant="eyebrow" accessibilityRole="header">
                  {yn.labels.heading}
                </AppText>
                <View style={styles.answer}>
                  <Icon name={entry.answer === 'yes' ? 'checkmark-circle' : entry.answer === 'no' ? 'close-circle' : 'help-circle'} size={34} />
                  <AppText variant="display" accessibilityLabel={t('tools.answer', { answer: yn.labels[entry.answer] })}>
                    {yn.labels[entry.answer]}
                  </AppText>
                </View>
                <AppText>{entry.text}</AppText>
                <Button kind="ghost" small trailingIcon="arrow-forward" label={t('tools.openLexicon')} onPress={() => router.push(`/card/${entry.id}`)} />
              </Panel>
            </Appear>
          )}
          <Button
            kind="secondary"
            icon="refresh"
            label={yn.copy.again}
            onPress={() => {
              setCardId(null);
              setQuestion('');
            }}
          />
        </>
      )}
      <Panel tone="sunken">
        <AppText variant="eyebrow">{yn.copy.reversedTitle}</AppText>
        <AppText variant="small">{yn.copy.reversedText}</AppText>
      </Panel>
      <Panel tone="sunken">
        <AppText variant="eyebrow">{yn.copy.limitsTitle}</AppText>
        <AppText variant="small">{yn.copy.limitsText}</AppText>
      </Panel>
      <YesNoTable tools={tools} />
      {yn.faq ? <Faq title={yn.faq.title} items={yn.faq.items} /> : null}
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  stage: { alignItems: 'center', gap: space.md, paddingVertical: space.md },
  answer: { flexDirection: 'row', alignItems: 'center', gap: space.md },
}));
