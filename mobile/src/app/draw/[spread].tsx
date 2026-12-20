import { router, Stack, useLocalSearchParams, useNavigation, usePreventRemove } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, View } from 'react-native';

import { api, isApiError, type ApiErrorCode } from '@/api';
import type { ReadingResult } from '@/api/readingTypes';
import { useCardText } from '@/features/cardText';
import { confirmLeaveReading, leaveReadingDialog, redrawDialog } from '@/features/dialogFlows';
import { FanStage } from '@/features/draw/FanStage';
import { ResultCard } from '@/features/draw/ResultCard';
import { ShuffleStage } from '@/features/draw/ShuffleStage';
import { Locked } from '@/features/premium/Locked';
import { AgeGate, useAgeGate } from '@/features/reading/AgeGate';
import { copyText, useReadingContent } from '@/features/reading/content';
import { boardWidth } from '@/features/reading/logic';
import { readingHtml } from '@/features/reading/pdf';
import { PersonalCardText, PersonalPanel, usePersonal } from '@/features/reading/PersonalPanel';
import { ResultView } from '@/features/reading/ResultView';
import { ShareReading } from '@/features/reading/ShareReading';
import { SpreadBoard } from '@/features/reading/SpreadBoard';
import { spreadAccess, unlockKey } from '@/lib/access';
import { drawnCards, pick, reshuffle, shuffleDeck, startDraw, type DrawState } from '@/lib/draw';
import { haptics } from '@/lib/haptics';
import { isPerspective, newSeed, questionValid, resultBody, type RitualParams } from '@/lib/readingFlow';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useJournal } from '@/state/journal';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { useDialog } from '@/ui/Dialog';
import { HeaderTitleAnchor } from '@/ui/LargeTitle';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { ErrorState, SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';
import { quoteText } from '@/i18n/quotes';

type Phase = 'ready' | 'shuffle' | 'pick' | 'reveal' | 'result';
type ResultState = { status: 'idle' } | { status: 'loading' } | { status: 'ok'; data: ReadingResult } | { status: 'error'; code: ApiErrorCode };

/**
 * The card ritual of a reading from the reading flow (reading/new): ready → shuffle by touch →
 * pick from the fan → turn the cards over on the spread's own board → the full result
 * (POST /api/app/v1/reading/result) with the personal interpretation, saving, sharing and PDF.
 */
export default function Ritual() {
  const raw = useLocalSearchParams<{ spread: string; topic?: string; subtopic?: string; question?: string; perspective?: string; sun?: string; moon?: string; birthDate?: string }>();
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { status, entitlements, refreshMe } = useAuth();
  const { spread: findSpread, card } = useContent();
  const { reading } = useReadingContent();
  const journal = useJournal();
  const cardText = useCardText();
  const navigation = useNavigation();
  const dialog = useDialog();
  const { width, tablet } = useLayout();
  const { verified } = useAgeGate();
  const spread = findSpread(raw.spread);
  const copy = reading.copy;

  const params: RitualParams | null = useMemo(
    () =>
      spread && raw.topic && raw.question && questionValid(raw.question, reading.rules)
        ? {
            spread: spread.id,
            topic: raw.topic,
            subtopic: raw.subtopic ?? '',
            question: raw.question,
            perspective: isPerspective(raw.perspective) ? raw.perspective : 'current',
            sun: raw.sun,
            moon: raw.moon,
            birthDate: raw.birthDate,
          }
        : null,
    [spread, raw.topic, raw.subtopic, raw.question, raw.perspective, raw.sun, raw.moon, raw.birthDate, reading.rules],
  );

  // Opened without the reading flow (an old link /draw/<spread>): the flow comes first.
  useEffect(() => {
    if (spread && !params) router.replace({ pathname: '/reading/new', params: { spread: spread.id } });
  }, [spread, params]);

  const [phase, setPhase] = useState<Phase>('ready');
  const [draw, setDraw] = useState<DrawState>(() => startDraw(shuffleDeck()));
  const [shuffles, setShuffles] = useState(0);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [result, setResult] = useState<ResultState>({ status: 'idle' });
  const [saved, setSaved] = useState<null | 'account' | 'local'>(null);
  const [leaving, setLeaving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<ApiErrorCode | null>(null);
  // Once under way the reading stays open, even if its credit is used up meanwhile (website).
  const [started, setStarted] = useState(false);
  // One key and seed per drawn reading: a retry gets the same access and texts, never a second credit.
  const ids = useRef({ key: unlockKey(), seed: newSeed() });

  const needed = spread?.cardCount ?? 0;
  const cards = useMemo(() => drawnCards(draw), [draw]);
  const positions = useMemo(() => (spread ? spread.positions.map((p) => p.id) : []), [spread]);
  const allRevealed = revealed.length === needed && needed > 0 && revealed.every(Boolean);

  const personal = usePersonal(() => ({
    locale: lang,
    topic: params?.topic ?? 'general',
    subtopic: params?.subtopic || null,
    question: params?.question ?? null,
    layout: spread?.id ?? '',
    cards: cards.map((c, i) => ({ id: c.id, reversed: c.reversed, position: positions[i] })),
  }));

  const inProgress = phase !== 'ready' && !saved && !leaving;
  // Not on the web: the browser's own back button cannot wait for an answer.
  usePreventRemove(inProgress && Platform.OS !== 'web', ({ data }) => {
    void confirmLeaveReading({ t, confirm: dialog.confirm, unsaved: true, dialog: leaveReadingDialog, leave: () => navigation.dispatch(data.action) });
  });

  const fetchResult = useCallback(async () => {
    if (!params || !spread) return;
    setResult({ status: 'loading' });
    try {
      const data = await api.readingResult(resultBody({ key: ids.current.key, seed: ids.current.seed, lang, params, cards, positions }));
      setResult({ status: 'ok', data });
      // A single-reading credit may have been used for this reading.
      if (status === 'signedIn' && spread.access === 'premium') void refreshMe();
    } catch (e) {
      setResult({ status: 'error', code: isApiError(e) ? e.code : 'unknown' });
    }
  }, [params, spread, lang, cards, positions, status, refreshMe]);

  if (!spread) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: '' }} />
        <ErrorState code="not_found" />
      </Screen>
    );
  }
  if (!params) return <Screen underHeader>{null}</Screen>;

  if (!verified) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: spread.name }} />
        <AgeGate />
      </Screen>
    );
  }

  const access = spreadAccess(spread, entitlements);
  if (!access.open && !started) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: spread.name }} />
        <Locked
          title={spread.subscriptionOnly ? copy.subscriptionRequired : copy.premiumRequired}
          text={spread.subscriptionOnly ? copy.subscriptionLayoutHint : copy.premiumLayoutHint}
        />
      </Screen>
    );
  }

  const bw = boardWidth(width, tablet);
  const revealOne = (i: number) => {
    haptics.flip();
    setRevealed((prev) => prev.map((v, j) => (j === i ? true : v)));
  };
  const nextHidden = revealed.findIndex((v) => !v);

  const beginReveal = () => {
    setRevealed(Array.from({ length: needed }, () => false));
    setPhase('reveal');
    // Prepare the result while the cards are turned over.
    void fetchResult();
  };

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const fromResult = result.status === 'ok' ? result.data.save : null;
      const res = await journal.save({
        topic: fromResult?.topic ?? params.topic,
        subtopic: fromResult?.subtopic ?? (params.subtopic || null),
        question: fromResult?.question ?? params.question,
        layout: spread.id,
        cards: fromResult?.cards ?? cards.map((c, i) => ({ cardId: c.id, reversed: c.reversed, position: positions[i] })),
        sunSign: fromResult?.sunSign ?? params.sun ?? null,
        moonSign: fromResult?.moonSign ?? params.moon ?? null,
        interpretationId: personal.personal.state === 'ok' ? personal.personal.id : null,
        interpretation: personal.personal.state === 'ok' ? personal.personal.interpretation : null,
      });
      haptics.success();
      setSaved(res.source);
      void dialog.success({
        cardKey: cards[0] ? (card(cards[0].id)?.key ?? null) : null,
        title: t('dialog.saved.title'),
        message: res.source === 'account' ? t('dialog.saved.account') : t('dialog.saved.device'),
        actions: [
          { label: t('dialog.saved.toJournal'), icon: 'book-outline', onPress: () => router.navigate('/journal') },
          { label: t('common.continue'), kind: 'ghost' },
        ],
      });
    } catch (e) {
      haptics.error();
      setSaveError(isApiError(e) ? e.code : 'unknown');
    } finally {
      setSaving(false);
    }
  };

  const boardCards = cards.map((c, i) => {
    const info = card(c.id);
    const label = `${i + 1}. ${spread.positions[i]?.label ?? ''}`;
    return {
      cardKey: info?.key ?? null,
      reversed: c.reversed,
      revealed: !!revealed[i],
      onReveal: phase === 'reveal' ? () => revealOne(i) : undefined,
      hiddenLabel: t('draw.faceDownA11y', { position: label }),
      hiddenHint: t('draw.faceDownHint'),
      revealedLabel: `${label}: ${cardText.label(c.id, c.reversed)}`,
    };
  });

  const personalOf = (position: string) => {
    if (personal.personal.state !== 'ok') return null;
    const i = positions.indexOf(position);
    const list = personal.personal.interpretation.cards;
    return list.find((c) => c.position === position) ?? list[i] ?? null;
  };

  const pdfHtml = () => {
    const data = result.status === 'ok' ? result.data : null;
    const sections: { title: string; paragraphs: string[] }[] = [];
    if (personal.personal.state === 'ok') sections.push({ title: t('draw.personalTitle'), paragraphs: [personal.personal.interpretation.synthesis, personal.personal.interpretation.closing] });
    if (data?.summary) sections.push({ title: data.summary.title, paragraphs: [data.summary.text, data.summary.conclusion] });
    if (data?.decisionMirror) sections.push({ title: data.decisionMirror.title, paragraphs: [data.decisionMirror.intro, data.decisionMirror.conclusion, data.decisionMirror.reflectionQuestion] });
    if (data?.timePerspective) sections.push({ title: data.timePerspective.title, paragraphs: data.timePerspective.months.map((m) => `${m.label}: ${m.text}`) });
    if (data?.actionSteps) sections.push({ title: data.actionSteps.title, paragraphs: data.actionSteps.items.map((m) => `${m.title}: ${m.text}`) });
    if (data?.moonImpulse) sections.push({ title: data.moonImpulse.title, paragraphs: [data.moonImpulse.text] });
    if (data?.closingImpulse) sections.push({ title: data.closingImpulse.title, paragraphs: [data.closingImpulse.impulse, data.closingImpulse.reminder] });
    if (data) sections.push({ title: data.disclaimer.title, paragraphs: [data.disclaimer.text] });
    return readingHtml({
      lang,
      title: spread.name,
      subtitle: new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()),
      questionTitle: data?.question.title ?? copy.yourQuestion,
      question: params.question,
      reversedLabel: t('common.reversed'),
      cards: data
        ? data.cards.map((c) => ({ index: c.index, label: c.label, name: c.name, reversed: c.reversed, image: c.image, meaning: c.meaning, extra: [c.topic, c.impulse] }))
        : cards.map((c, i) => {
            const info = card(c.id);
            return {
              index: i + 1,
              label: spread.positions[i]?.label ?? '',
              name: info?.name ?? '',
              reversed: c.reversed,
              image: info?.image ?? '',
              meaning: (c.reversed ? info?.meaning.reversed : info?.meaning.upright) ?? '',
            };
          }),
      sections,
      footer: t('readingFlow.pdfFooter'),
    });
  };

  return (
    <Screen
      underHeader
      wide={phase === 'result'}
      footer={
        phase === 'ready' ? (
          <View style={styles.footer}>
            <Button
              icon="sparkles"
              label={copy.drawCards || t('draw.beginShuffle')}
              onPress={() => {
                setStarted(true);
                setPhase('shuffle');
              }}
            />
          </View>
        ) : phase === 'shuffle' ? (
          <View style={styles.footer}>
            <Button label={t('draw.spreadFan')} trailingIcon="chevron-forward" disabled={shuffles === 0} onPress={() => setPhase('pick')} />
          </View>
        ) : phase === 'pick' ? (
          <View style={styles.footer}>
            <Button label={t('draw.revealTitle')} trailingIcon="chevron-forward" disabled={draw.picked.length < needed} onPress={beginReveal} />
          </View>
        ) : phase === 'reveal' ? (
          <View style={[styles.footer, styles.footerRow]}>
            {allRevealed ? (
              <Button icon="book-outline" label={copy.showInterpretation || t('draw.resultTitle')} onPress={() => setPhase('result')} style={styles.flex} />
            ) : (
              <>
                <Button
                  kind="secondary"
                  compact
                  label={t('draw.revealAll')}
                  onPress={() => {
                    haptics.flip();
                    setRevealed(Array.from({ length: needed }, () => true));
                  }}
                />
                <Button label={t('readingFlow.revealNext')} onPress={() => nextHidden >= 0 && revealOne(nextHidden)} style={styles.flex} silent />
              </>
            )}
          </View>
        ) : null
      }
    >
      <Stack.Screen options={{ title: spread.name }} />

      {phase === 'ready' && (
        <Appear style={styles.stack}>
          <View style={styles.center}>
            <AppText variant="eyebrow" center>
              {copy.ready}
            </AppText>
            <HeaderTitleAnchor title={spread.name}>
              <AppText variant="display" center>
                {spread.name}
              </AppText>
            </HeaderTitleAnchor>
            <AppText muted center>
              {copyText(copy, 'readySubtitleCount', { count: spread.cardCount })}
            </AppText>
          </View>
          {spread.diagram ? (
            <View style={styles.boardWrap}>
              <SpreadBoard diagram={spread.diagram} width={Math.min(bw, 360)} label={t('readingFlow.boardA11y', { spread: spread.name, count: spread.cardCount })} />
            </View>
          ) : null}
          <Panel tone="sunken">
            <AppText variant="eyebrow">{copy.yourQuestionLabel}</AppText>
            <AppText variant="subheading" italic>
              {quoteText(lang, params.question)}
            </AppText>
          </Panel>
          {access.open && access.via === 'credit' ? <Notice text={t('draw.creditNote', { count: entitlements?.singleReadings ?? 0 })} /> : null}
        </Appear>
      )}

      {phase === 'shuffle' && (
        <>
          <AppText variant="title" center>
            {t('draw.shuffleTitle')}
          </AppText>
          <ShuffleStage
            count={shuffles}
            onShuffle={() => {
              setDraw((d) => startDraw(reshuffle(d.deck)));
              setShuffles((n) => n + 1);
            }}
          />
        </>
      )}

      {phase === 'pick' && (
        <>
          <AppText variant="title" center>
            {t('draw.pickTitle')}
          </AppText>
          <FanStage deck={draw.deck} picked={draw.picked} needed={needed} positionLabels={spread.positions.map((p) => p.label)} onPick={(i) => setDraw((d) => pick(d, i, needed))} />
        </>
      )}

      {(phase === 'reveal' || phase === 'result') && (
        <>
          <View style={styles.center}>
            <AppText variant="eyebrow" center>
              {phase === 'result' ? (result.status === 'ok' ? result.data.header.topicLabel : spread.name) : copy.yourCards}
            </AppText>
            <AppText variant="title" center>
              {phase === 'result' ? (result.status === 'ok' ? result.data.header.title : t('draw.resultTitle')) : allRevealed ? copy.allRevealed : t('draw.revealTitle')}
            </AppText>
            {phase === 'reveal' && !allRevealed ? (
              <AppText muted center>
                {/* The website's line says 'click'; the app's says 'tap'. */}
                {t('draw.revealHint')}
              </AppText>
            ) : null}
            {phase === 'result' && result.status === 'ok' ? (
              <View style={styles.badges}>
                <Badge label={result.data.header.subtopicLabel} tone="neutral" />
                {result.data.header.sun ? <Badge label={`☉ ${result.data.header.sun.name}`} /> : null}
                {result.data.header.moon ? <Badge label={`☽ ${result.data.header.moon.name}`} /> : null}
              </View>
            ) : null}
          </View>

          {spread.diagram ? (
            <View style={styles.boardWrap}>
              <SpreadBoard
                diagram={spread.diagram}
                width={phase === 'result' ? Math.min(bw, 440) : bw}
                cards={boardCards}
                label={t('readingFlow.boardA11y', { spread: spread.name, count: needed })}
              />
            </View>
          ) : null}

          {phase === 'reveal' && allRevealed ? (
            <Appear style={styles.names}>
              {cards.map((c, i) => (
                <AppText key={i} variant="small" center>
                  <AppText variant="smallStrong" accent>
                    {i + 1}.{' '}
                  </AppText>
                  {spread.positions[i]?.label}: {cardText.label(c.id, c.reversed)}
                </AppText>
              ))}
            </Appear>
          ) : null}
        </>
      )}

      {phase === 'result' && (
        <>
          {result.status === 'loading' || result.status === 'idle' ? (
            <View style={styles.stack} accessibilityLabel={t('readingFlow.resultLoading')}>
              <AppText muted center>
                {t('readingFlow.resultLoading')}
              </AppText>
              <SkeletonList count={3} lines={3} />
            </View>
          ) : result.status === 'ok' ? (
            <ResultView result={result.data} personal={<PersonalPanel ctl={personal} />} personalByPosition={(position) => <PersonalCardText entry={personalOf(position)} />} />
          ) : (
            <>
              <ErrorState compact code={result.code} onRetry={() => void fetchResult()} />
              <Notice text={t('readingFlow.resultOffline')} />
              {cards.map((c, i) => {
                const info = card(c.id);
                const position = spread.positions[i];
                return info && position ? <ResultCard key={i} index={i} position={position} card={info} reversed={c.reversed} personal={personalOf(position.id)} /> : null;
              })}
              <PersonalPanel ctl={personal} />
            </>
          )}

          {result.status !== 'loading' && result.status !== 'idle' ? (
            <Panel>
              {saveError ? <Notice tone="error" text={t(`errors.${saveError}`)} /> : null}
              {saved ? (
                <>
                  <Notice tone="success" text={saved === 'account' ? t('draw.savedAccount') : t('draw.savedDevice')} />
                  <Button kind="secondary" icon="book-outline" label={t('draw.openJournal')} onPress={() => router.navigate('/journal')} />
                </>
              ) : (
                <Button icon="bookmark-outline" label={t('draw.saveReading')} busy={saving} onPress={save} />
              )}
              <ShareReading
                reading={{
                  spreadName: spread.name,
                  question: params.question,
                  diagram: spread.diagram,
                  cards: cards.map((c) => ({ cardKey: card(c.id)?.key ?? '', reversed: c.reversed, name: cardText.label(c.id, c.reversed) })),
                  html: pdfHtml,
                }}
              />
              <Button
                kind="ghost"
                icon="refresh"
                label={t('draw.newReading')}
                onPress={() => {
                  const go = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/reading/new', params: { spread: spread.id } }));
                  void confirmLeaveReading({
                    t,
                    confirm: dialog.confirm,
                    unsaved: !saved,
                    dialog: redrawDialog,
                    leave: () => {
                      setLeaving(true);
                      setTimeout(go, 0);
                    },
                  });
                }}
              />
            </Panel>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  footer: { paddingHorizontal: space.lg, paddingTop: space.md, width: '100%', maxWidth: 640, alignSelf: 'center' },
  footerRow: { flexDirection: 'row', gap: space.sm },
  flex: { flex: 1 },
  stack: { gap: space.lg },
  center: { alignItems: 'center', gap: space.sm },
  boardWrap: { alignItems: 'center', paddingVertical: space.md },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs + 2, justifyContent: 'center' },
  names: { gap: space.xs },
}));
