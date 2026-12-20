import { router, Stack, type Href } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { bundledTools, useTools } from '@/content/tools';
import { AgeGate, useAgeGate } from '@/features/reading/AgeGate';
import { drawCards, type DeckCard } from '@/lib/draw';
import { haptics } from '@/lib/haptics';
import { fillTemplate } from '@/lib/tarotNumbers';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { MAX_WIDTH, Screen } from '@/ui/Screen';
import { PageTitle } from '@/ui/SectionHeader';
import { CardHalo, CardImage, FlipCard } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { fonts, radius, space } from '@/ui/theme';

/** Cards in the fan, as on the website (nine keep a comfortable tap target on a phone). */
const FAN = Array.from({ length: 9 }, (_, i) => i);
const MID = (FAN.length - 1) / 2;
const COUNT = 3;

/**
 * Instant three-card draw (the website's "tarot reading online" page, QuickDrawTool): no topic,
 * no question, no account. Nine face-down cards; each pick turns over in its place (past,
 * present, future = the spread "basic"), then the short meanings with their keywords, the way to
 * the lexicon and into the personal reading. Offline: cards and texts from the content bundle.
 */
export default function QuickDrawScreen() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { width, tablet } = useLayout();
  const tools = useTools();
  const { content, card } = useContent();
  const { verified } = useAgeGate();
  const copy = tools.quickDraw ?? bundledTools(lang).quickDraw;
  const positions = useMemo(() => content.spreads.find((s) => s.id === 'basic')?.positions.slice(0, COUNT) ?? [], [content.spreads]);
  // The three cards are drawn up front (like the website's server draw); picking only reveals them.
  const [deck, setDeck] = useState<DeckCard[]>(() => drawCards(COUNT));
  const [picked, setPicked] = useState<number[]>([]);
  const [turned, setTurned] = useState(0);
  const open = picked.length === COUNT && turned === COUNT;
  const label = (i: number) => positions[i]?.label ?? String(i + 1);
  const slotWidth = Math.min(tablet ? 150 : Math.floor((Math.min(width, 520) - space.xl * 2 - space.md * 2) / 3), 150);
  // The fan is 8 overlaps (62 % of a card) plus one card wide; it has to fit inside the panel.
  const fanRoom = Math.min(width, MAX_WIDTH) - (space.xl - 4) * 2 - space.lg * 2 - 16;
  const fanCard = Math.max(40, Math.min(tablet ? 80 : 68, Math.floor(fanRoom / (0.62 * (FAN.length - 1) + 1))));

  // Each picked card shows its back for a moment, then turns (as on the website).
  useEffect(() => {
    if (turned >= picked.length) return;
    const id = setTimeout(() => {
      haptics.flip();
      setTurned((n) => n + 1);
    }, 260);
    return () => clearTimeout(id);
  }, [picked.length, turned]);

  const pickCard = (fanIndex: number) => {
    if (picked.length >= COUNT || picked.includes(fanIndex)) return;
    haptics.select();
    setPicked((p) => [...p, fanIndex]);
  };

  const drawRest = () => {
    haptics.light();
    const free = FAN.filter((i) => !picked.includes(i)).sort(() => Math.random() - 0.5);
    setPicked((p) => [...p, ...free.slice(0, COUNT - p.length)]);
  };

  const reset = () => {
    haptics.light();
    setDeck(drawCards(COUNT));
    setPicked([]);
    setTurned(0);
  };

  if (!copy) return null;

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: copy.label }} />
      <PageTitle title={t('extras.quickDraw.title')} lead={t('extras.quickDraw.intro')} headerTitle={copy.label} />

      {!verified ? (
        <AgeGate />
      ) : (
        <>
          {!open ? (
            <Panel tone="feature" style={styles.stage}>
              <AppText variant="subheading" center accessibilityLiveRegion="polite">
                {fillTemplate(copy.pick, { position: label(Math.min(picked.length, COUNT - 1)) })}
              </AppText>
              <View style={[styles.fan, { height: fanCard * 1.5 + 36, width: fanCard * 0.62 * (FAN.length - 1) + fanCard }]} accessibilityRole="toolbar" accessibilityLabel={copy.label}>
                {FAN.map((i) => {
                  const gone = picked.includes(i);
                  return (
                    <Pressable
                      key={i}
                      accessibilityRole="button"
                      accessibilityLabel={fillTemplate(copy.faceDown, { n: i + 1, total: FAN.length })}
                      accessibilityState={{ disabled: gone || picked.length >= COUNT }}
                      disabled={gone || picked.length >= COUNT}
                      onPress={() => pickCard(i)}
                      style={({ pressed }) => [
                        styles.fanCard,
                        {
                          left: i * fanCard * 0.62,
                          top: (i - MID) ** 2 * 1.6 + 8,
                          transform: [{ rotate: `${(i - MID) * 3.5}deg` }, { translateY: pressed ? -8 : 0 }],
                          opacity: gone ? 0 : 1,
                        },
                      ]}
                    >
                      <CardImage cardKey={null} width={fanCard} />
                    </Pressable>
                  );
                })}
              </View>
              <Button kind="secondary" small icon="sparkles" label={copy.auto} disabled={picked.length >= COUNT} onPress={drawRest} />
            </Panel>
          ) : (
            <AppText variant="title" center accessibilityRole="header">
              {copy.resultTitle}
            </AppText>
          )}

          <View style={styles.slots}>
            {positions.map((p, i) => {
              const drawn = i < picked.length ? deck[i] : null;
              const info = drawn ? card(drawn.id) : null;
              return (
                <View key={p.id} style={[styles.slot, { width: slotWidth }]}>
                  {drawn && info ? (
                    <CardHalo width={slotWidth}>
                      <FlipCard
                        cardKey={info.key}
                        reversed={drawn.reversed}
                        revealed={i < turned}
                        width={slotWidth}
                        hiddenLabel={`${label(i)}: ${t('tools.faceDown')}`}
                        revealedLabel={`${label(i)}: ${info.name}${drawn.reversed ? `, ${t('common.reversed')}` : ''}`}
                      />
                    </CardHalo>
                  ) : (
                    <View style={[styles.empty, { width: slotWidth, height: slotWidth * 1.5 }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                      <View style={styles.emptyInner} />
                      <AppText style={styles.emptyNo}>{i + 1}</AppText>
                    </View>
                  )}
                  <AppText variant="caption" center>
                    {label(i)}
                  </AppText>
                  {!open ? (
                    <AppText variant="smallStrong" center numberOfLines={2} style={styles.name}>
                      {drawn && info && i < turned ? info.name : ' '}
                    </AppText>
                  ) : null}
                </View>
              );
            })}
          </View>

          {open ? (
            <>
              {positions.map((p, i) => {
                const drawn = deck[i];
                const info = drawn ? card(drawn.id) : null;
                if (!drawn || !info) return null;
                return (
                  <Appear key={p.id} index={i}>
                    <Panel>
                      <AppText variant="eyebrow">{label(i)}</AppText>
                      <AppText variant="heading">
                        {info.name}
                        {drawn.reversed ? <AppText muted>{` (${t('common.reversed')})`}</AppText> : null}
                      </AppText>
                      <View style={styles.keywords}>
                        {info.keywords.upright.slice(0, 3).map((k) => (
                          <View key={k} style={styles.keyword}>
                            <AppText variant="caption">{k}</AppText>
                          </View>
                        ))}
                      </View>
                      <AppText>{drawn.reversed ? info.meaning.reversed : info.meaning.upright}</AppText>
                      <Button
                        kind="ghost"
                        small
                        compact
                        trailingIcon="arrow-forward"
                        label={fillTemplate(copy.meaning, { card: info.name })}
                        onPress={() => router.push({ pathname: '/card/[id]', params: { id: String(info.id) } })}
                      />
                    </Panel>
                  </Appear>
                );
              })}
              <Appear index={COUNT}>
                <Panel tone="accent" style={styles.next}>
                  <Icon name="layers-outline" size={22} />
                  <AppText center>{copy.readingText}</AppText>
                  <Button icon="sparkles" label={copy.reading} onPress={() => router.push('/reading/new' as Href)} />
                  <Button kind="secondary" icon="refresh" label={copy.again} onPress={reset} />
                </Panel>
              </Appear>
            </>
          ) : null}
        </>
      )}
      <AppText variant="caption" center>
        {t('disclaimer.text')}
      </AppText>
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  stage: { alignItems: 'center', gap: space.lg, paddingVertical: space.xl },
  fan: { alignSelf: 'center' },
  fanCard: { position: 'absolute', borderRadius: radius.sm },
  slots: { flexDirection: 'row', justifyContent: 'center', gap: space.md },
  slot: { alignItems: 'center', gap: space.xs },
  name: { minHeight: 36 },
  empty: { borderRadius: radius.control, backgroundColor: c.surfaceRaised, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
  emptyInner: { position: 'absolute', top: 6, left: 6, right: 6, bottom: 6, borderRadius: radius.sm, borderWidth: 1, borderStyle: 'dashed', borderColor: c.lineStrong },
  emptyNo: { fontFamily: fonts.display, fontSize: 28, lineHeight: 32, color: c.inkFaint },
  keywords: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  keyword: { paddingHorizontal: space.sm + 2, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.line },
  next: { alignItems: 'center', gap: space.md },
}));
