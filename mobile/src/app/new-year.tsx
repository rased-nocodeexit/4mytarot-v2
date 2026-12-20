import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, Stack, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { AgeGate, useAgeGate } from '@/features/reading/AgeGate';
import { useReadingContent } from '@/features/reading/content';
import { Faq } from '@/features/reading/Faq';
import { boardWidth, newYearDraw } from '@/features/reading/logic';
import { readingHtml } from '@/features/reading/pdf';
import { ShareReading } from '@/features/reading/ShareReading';
import { SpreadBoard } from '@/features/reading/SpreadBoard';
import { haptics } from '@/lib/haptics';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { HeaderTitleAnchor } from '@/ui/LargeTitle';
import { Appear } from '@/ui/motion';
import { NavRow, RowGroup } from '@/ui/NavRow';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

const KEY = 'newYear.v1';

interface Stored {
  /** The 13 card ids (12 months + motto), drawn once. */
  cards: number[];
  motto: boolean;
}

/**
 * The New Year spread (website /tarot-spreads/new-year): twelve cards for the months and an
 * optional motto card, distinct and upright, laid on the circle; names only, as on the website.
 * The draw stays on this device until it is reset.
 */
export default function NewYear() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { reduceMotion } = useTheme();
  const { newYear, spreadsCopy } = useReadingContent();
  const { card } = useContent();
  const { verified } = useAgeGate();
  const { width, tablet } = useLayout();
  const [drawn, setDrawn] = useState<Stored | null>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const value = raw ? (JSON.parse(raw) as Stored) : null;
        if (value && Array.isArray(value.cards) && value.cards.length === 13) {
          setDrawn(value);
          setShown(13);
        }
      })
      .catch(() => undefined);
  }, []);

  // Turn the month cards over one after another.
  useEffect(() => {
    if (!drawn || shown >= 12 || reduceMotion) return;
    const timer = setTimeout(() => {
      haptics.light();
      setShown((n) => n + 1);
    }, 140);
    return () => clearTimeout(timer);
  }, [drawn, shown, reduceMotion]);

  const store = (value: Stored | null) => {
    setDrawn(value);
    if (value) void AsyncStorage.setItem(KEY, JSON.stringify(value));
    else void AsyncStorage.removeItem(KEY);
  };

  const drawMonths = () => {
    haptics.flip();
    // With reduced motion all twelve appear at once; otherwise they turn over one by one.
    setShown(reduceMotion ? 12 : 0);
    store({ cards: newYearDraw(), motto: false });
  };
  const drawMotto = () => {
    if (!drawn) return;
    haptics.flip();
    store({ ...drawn, motto: true });
    setShown(13);
  };

  const months = newYear.positions.slice(0, 12);
  const motto = newYear.positions[12];
  const count = drawn ? Math.min(shown, 12) : 0;
  const bw = Math.min(boardWidth(width, tablet), 460);
  const boardCards = drawn
    ? drawn.cards.map((id, i) => {
        const visible = i < 12 ? i < shown : drawn.motto;
        const info = card(id);
        return visible && info
          ? { cardKey: info.key, reversed: false, revealed: true, hiddenLabel: '', revealedLabel: `${newYear.positions[i]?.label}: ${info.name}` }
          : null;
      })
    : undefined;

  const names = drawn ? drawn.cards.slice(0, drawn.motto ? 13 : 12).map((id) => card(id)?.name ?? '') : [];

  return (
    <Screen underHeader wide>
      <Stack.Screen options={{ title: newYear.name }} />

      <Appear style={styles.stack}>
        <View style={styles.badges}>
          <Badge label={t('common.free')} />
          <Badge label={newYear.cardsLabel} tone="neutral" />
        </View>
        <HeaderTitleAnchor title={newYear.name}>
          <AppText variant="display">{newYear.name}</AppText>
        </HeaderTitleAnchor>
        <AppText muted>{newYear.summary}</AppText>
      </Appear>

      <Panel tone="feature" elevated>
        <AppText variant="heading">{newYear.draw.title}</AppText>
        <AppText variant="small" muted>
          {newYear.draw.intro}
        </AppText>
        <View style={styles.board}>
          <SpreadBoard diagram={newYear.diagram} width={bw} cards={boardCards} showOptional label={t('readingFlow.boardA11y', { spread: newYear.name, count: 13 })} />
        </View>
        {drawn ? (
          <AppText variant="eyebrow" center accessibilityLiveRegion="polite">
            {count < 12 ? t('readingFlow.newYear.progress', { count, total: 12 }) : t('readingFlow.newYear.monthsDone')}
          </AppText>
        ) : null}
        {!verified ? (
          <AgeGate />
        ) : !drawn ? (
          <>
            <Button icon="sparkles" label={newYear.draw.drawMonths} onPress={drawMonths} />
            <AppText variant="caption" center>
              {newYear.startNote}
            </AppText>
          </>
        ) : (
          <>
            {!drawn.motto && shown >= 12 ? (
              <Button kind="secondary" icon="star-outline" label={`${newYear.draw.drawMotto} (${newYear.draw.optional})`} onPress={drawMotto} />
            ) : null}
            <Button kind="ghost" icon="refresh" label={newYear.draw.reset} onPress={() => store(null)} />
          </>
        )}
      </Panel>

      {drawn && shown >= 12 ? (
        <Appear>
          <Panel>
            {months.map((m, i) => (
              <View key={i} style={styles.month}>
                <AppText variant="smallStrong" accent style={styles.monthLabel}>
                  {m.label}
                </AppText>
                <AppText style={styles.flex}>{card(drawn.cards[i])?.name}</AppText>
              </View>
            ))}
            {drawn.motto && motto ? (
              <View style={[styles.month, styles.mottoRow]}>
                <AppText variant="smallStrong" accent style={styles.monthLabel}>
                  {newYear.draw.mottoLabel}
                </AppText>
                <AppText variant="bodyStrong" style={styles.flex}>
                  {card(drawn.cards[12])?.name}
                </AppText>
              </View>
            ) : null}
          </Panel>
          <ShareReading
            reading={{
              spreadName: newYear.name,
              diagram: newYear.diagram,
              cards: drawn.cards.slice(0, drawn.motto ? 13 : 12).map((id) => ({ cardKey: card(id)?.key ?? '', reversed: false, name: card(id)?.name ?? '' })),
              html: () =>
                readingHtml({
                  lang,
                  title: newYear.name,
                  subtitle: newYear.summary,
                  reversedLabel: t('common.reversed'),
                  cards: names.map((name, i) => ({
                    index: i + 1,
                    label: newYear.positions[i]?.label ?? '',
                    name,
                    reversed: false,
                    image: card(drawn.cards[i])?.image ?? '',
                    meaning: newYear.positions[i]?.description ?? '',
                  })),
                  footer: t('readingFlow.pdfFooter'),
                }),
            }}
          />
        </Appear>
      ) : null}

      <SectionHeader title={newYear.howTitle} />
      <Panel>
        {newYear.howSteps.map((step, i) => (
          <View key={i} style={styles.step}>
            <View style={styles.number}>
              <AppText variant="smallStrong" accent>
                {i + 1}
              </AppText>
            </View>
            <AppText variant="small" style={styles.flex}>
              {step}
            </AppText>
          </View>
        ))}
      </Panel>

      <SectionHeader title={newYear.detail.title} text={newYear.positionsIntro} />
      <View style={styles.positions}>
        {newYear.positions.map((p, i) => (
          <View key={i} style={styles.step}>
            <View style={styles.number}>
              <AppText variant="smallStrong" accent>
                {i + 1}
              </AppText>
            </View>
            <View style={styles.flex}>
              <AppText variant="bodyStrong">
                {p.label}
                {p.optional ? <AppText variant="caption"> · {newYear.draw.optional}</AppText> : null}
              </AppText>
              <AppText variant="small" muted>
                {p.description}
              </AppText>
            </View>
          </View>
        ))}
      </View>

      <SectionHeader title={t('readingFlow.newYear.example')} text={newYear.exampleIntro} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.example} style={styles.exampleBar}>
        {newYear.exampleCards.map((id, i) => {
          const info = card(id);
          return info ? (
            <View key={i} style={styles.exampleCard}>
              <CardImage cardKey={info.key} width={64} label={`${newYear.positions[i]?.label}: ${info.name}`} />
              <AppText variant="caption" center numberOfLines={2}>
                {newYear.positions[i]?.label}
              </AppText>
            </View>
          ) : null;
        })}
      </ScrollView>

      <SectionHeader title={newYear.limitsTitle} />
      <Panel tone="sunken">
        {newYear.limits.map((l, i) => (
          <AppText key={i} variant="small">
            {l}
          </AppText>
        ))}
      </Panel>

      <SectionHeader title={newYear.related.title} />
      <RowGroup>
        <NavRow grouped icon="calendar-outline" title={newYear.related.yearCard.title} text={newYear.related.yearCard.text} onPress={() => router.push('/tools/year-card')} />
        {newYear.related.rauhnaechte ? (
          <NavRow grouped icon="snow-outline" title={newYear.related.rauhnaechte.title} text={newYear.related.rauhnaechte.text} onPress={() => router.push('/rauhnaechte' as Href)} />
        ) : null}
      </RowGroup>

      {newYear.detail.faq.length ? (
        <>
          <SectionHeader title={spreadsCopy.page.faqTitle} />
          <Faq items={newYear.detail.faq} />
        </>
      ) : null}

      <Panel tone="feature">
        <AppText variant="heading">{newYear.cta.title}</AppText>
        <AppText variant="small" muted>
          {newYear.cta.text}
        </AppText>
        <Button icon="sparkles" label={newYear.cta.button} onPress={() => router.push('/reading/new')} />
      </Panel>
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  stack: { gap: space.sm },
  badges: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  board: { alignItems: 'center', paddingVertical: space.md },
  month: { flexDirection: 'row', gap: space.md, alignItems: 'baseline', paddingVertical: 2 },
  mottoRow: { marginTop: space.sm, paddingTop: space.md, borderTopWidth: 1, borderTopColor: c.line },
  monthLabel: { width: 120 },
  flex: { flex: 1 },
  step: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  number: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  positions: { gap: space.md, padding: space.lg, borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised },
  exampleBar: { marginHorizontal: -space.xl, flexGrow: 0 },
  example: { gap: space.md, paddingHorizontal: space.xl },
  exampleCard: { width: 72, gap: space.xs, alignItems: 'center' },
}));
