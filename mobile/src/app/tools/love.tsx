import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useTools } from '@/content/tools';
import { Faq } from '@/features/lifePath/Faq';
import { ToolCard } from '@/features/tools/ToolCard';
import { haptics } from '@/lib/haptics';
import { drawUpright, pickVariant } from '@/lib/tools';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { MAX_WIDTH, Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

interface Drawn {
  id: number;
  text: string;
}

/** Love Tarot: one card or three (you, the connection, a next step), upright. Offline. */
export default function LoveScreen() {
  const t = useT();
  const tools = useTools();
  const styles = useStyles();
  const { width } = useLayout();
  const [cards, setCards] = useState<Drawn[] | null>(null);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const love = tools.love;
  const three = cards?.length === 3;
  const column = Math.min(width, MAX_WIDTH) - space.xl * 2;
  const cardWidth = three ? Math.min(Math.floor((column - 2 * space.md) / 3), 130) : Math.min(Math.round(width * 0.46), 200);
  const all = revealed.length > 0 && revealed.every(Boolean);

  const draw = (count: 1 | 3) => {
    haptics.light();
    setCards(drawUpright(count).map((id) => ({ id, text: pickVariant(love.cards[id]?.texts ?? []) ?? '' })));
    setRevealed(Array.from({ length: count }, () => false));
  };

  return (
    <Screen underHeader>
      <Panel tone="feature">
        <AppText variant="subheading">{love.copy.prompt}</AppText>
      </Panel>
      {!cards ? (
        <View style={styles.buttons}>
          <Button icon="heart" label={love.copy.one} onPress={() => draw(1)} />
          <Button kind="secondary" icon="albums-outline" label={love.copy.three} onPress={() => draw(3)} />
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
              <Appear key={`${c.id}-${i}-text`} index={i}>
                <Panel tone={i === 0 ? 'feature' : 'raised'}>
                  <AppText variant="eyebrow" accessibilityRole="header">
                    {three ? love.copy.positions[i] : love.copy.single}
                  </AppText>
                  <AppText>{c.text}</AppText>
                  <AppText variant="small" italic>
                    {love.copy.reflect}: {three ? love.copy.questions[i] : love.copy.singleQuestion}
                  </AppText>
                  <Button kind="ghost" small trailingIcon="arrow-forward" label={t('tools.openLexicon')} onPress={() => router.push(`/card/${c.id}`)} />
                </Panel>
              </Appear>
            ) : null,
          )}
          <Button kind="secondary" icon="refresh" label={love.copy.again} onPress={() => setCards(null)} />
        </>
      )}
      <Panel tone="sunken">
        <AppText variant="eyebrow">{love.copy.limitsTitle}</AppText>
        <AppText variant="small">{love.copy.limitsText}</AppText>
      </Panel>
      {love.faq ? <Faq title={love.faq.title} items={love.faq.items} /> : null}
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  buttons: { gap: space.md },
  row: { flexDirection: 'row', justifyContent: 'center', gap: space.md, paddingVertical: space.md },
}));
