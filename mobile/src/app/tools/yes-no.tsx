import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { useTools } from '@/content/tools';
import { ToolCard } from '@/features/tools/ToolCard';
import { drawUpright } from '@/lib/tools';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

/** Yes or No Tarot: one upright card for a yes/no question. Offline (tools bundle). */
export default function YesNoScreen() {
  const t = useT();
  const tools = useTools();
  const { width } = useWindowDimensions();
  const [question, setQuestion] = useState('');
  const [cardId, setCardId] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const yn = tools.yesNo;
  const entry = cardId !== null ? yn.cards[cardId] : null;
  const cardWidth = Math.min(Math.round(width * 0.46), 200);

  const draw = () => {
    setCardId(drawUpright(1)[0]);
    setRevealed(false);
  };

  return (
    <Screen underHeader>
      <AppText muted>{t('tools.yesNoIntro')}</AppText>
      {cardId === null ? (
        <>
          <Field label={t('tools.question')} placeholder={yn.copy.questionPlaceholder} value={question} onChangeText={setQuestion} maxLength={300} multiline />
          <Button label={yn.copy.draw} onPress={draw} />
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
            <Panel tone="accent">
              <AppText variant="eyebrow" accessibilityRole="header">
                {yn.labels.heading}
              </AppText>
              <AppText variant="title" accessibilityLabel={t('tools.answer', { answer: yn.labels[entry.answer] })}>
                {yn.labels[entry.answer]}
              </AppText>
              <AppText>{entry.text}</AppText>
              <Button kind="ghost" label={t('tools.openLexicon')} onPress={() => router.push(`/card/${entry.id}`)} />
            </Panel>
          )}
          <Button kind="secondary" label={yn.copy.again} onPress={() => { setCardId(null); setQuestion(''); }} />
        </>
      )}
      <Panel>
        <AppText variant="eyebrow">{yn.copy.reversedTitle}</AppText>
        <AppText variant="small">{yn.copy.reversedText}</AppText>
      </Panel>
      <Panel>
        <AppText variant="eyebrow">{yn.copy.limitsTitle}</AppText>
        <AppText variant="small">{yn.copy.limitsText}</AppText>
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', gap: space.md, paddingVertical: space.md },
});
