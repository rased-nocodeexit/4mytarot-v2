import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { useTools } from '@/content/tools';
import { ToolCard } from '@/features/tools/ToolCard';
import { drawUpright, pickVariant } from '@/lib/tools';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Panel } from '@/ui/Panel';
import { MAX_WIDTH, Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

interface Drawn {
  id: number;
  text: string;
}

/** Love Tarot: one card or three (you, the connection, a next step), upright. Offline. */
export default function LoveScreen() {
  const t = useT();
  const tools = useTools();
  const { width } = useWindowDimensions();
  const [cards, setCards] = useState<Drawn[] | null>(null);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const love = tools.love;
  const three = cards?.length === 3;
  const column = Math.min(width, MAX_WIDTH) - space.xl * 2;
  const cardWidth = three ? Math.min(Math.floor((column - 2 * space.md) / 3), 130) : Math.min(Math.round(width * 0.46), 200);
  const all = revealed.length > 0 && revealed.every(Boolean);

  const draw = (count: 1 | 3) => {
    setCards(drawUpright(count).map((id) => ({ id, text: pickVariant(love.cards[id]?.texts ?? []) ?? '' })));
    setRevealed(Array.from({ length: count }, () => false));
  };

  return (
    <Screen underHeader>
      <AppText muted>{love.copy.prompt}</AppText>
      {!cards ? (
        <View style={styles.buttons}>
          <Button label={love.copy.one} onPress={() => draw(1)} />
          <Button kind="secondary" label={love.copy.three} onPress={() => draw(3)} />
        </View>
      ) : (
        <>
          <View style={styles.row}>
            {cards.map((c, i) => (
              <ToolCard
                key={`${c.id}-${i}`}
                cardId={c.id}
                width={cardWidth}
                revealed={!!revealed[i]}
                onReveal={() => setRevealed((r) => r.map((v, j) => (j === i ? true : v)))}
                caption={three ? love.copy.positions[i] : love.copy.single}
              />
            ))}
          </View>
          {!all && (
            <AppText muted center>
              {t('draw.revealHint')}
            </AppText>
          )}
          {cards.map((c, i) =>
            revealed[i] ? (
              <Panel key={`${c.id}-${i}-text`}>
                <AppText variant="eyebrow" accessibilityRole="header">
                  {three ? love.copy.positions[i] : love.copy.single}
                </AppText>
                <AppText>{c.text}</AppText>
                <AppText variant="small" style={styles.italic}>
                  {love.copy.reflect}: {three ? love.copy.questions[i] : love.copy.singleQuestion}
                </AppText>
                <Button kind="ghost" label={t('tools.openLexicon')} onPress={() => router.push(`/card/${c.id}`)} />
              </Panel>
            ) : null,
          )}
          <Button kind="secondary" label={love.copy.again} onPress={() => setCards(null)} />
        </>
      )}
      <Panel>
        <AppText variant="eyebrow">{love.copy.limitsTitle}</AppText>
        <AppText variant="small">{love.copy.limitsText}</AppText>
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  buttons: { gap: space.md },
  row: { flexDirection: 'row', justifyContent: 'center', gap: space.md, paddingVertical: space.md },
  italic: { fontStyle: 'italic' },
});
