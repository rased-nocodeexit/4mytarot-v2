import { router, Stack, useLocalSearchParams, useNavigation, usePreventRemove } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { api, isApiError, type ApiErrorCode } from '@/api';
import { TOPIC_IDS, type InterpretationResponse, type PersonalInterpretationDto, type TopicId } from '@/api/types';
import { AiConsentNotice } from '@/features/AiConsentNotice';
import { FanStage } from '@/features/draw/FanStage';
import { ResultCard } from '@/features/draw/ResultCard';
import { ShuffleStage } from '@/features/draw/ShuffleStage';
import { PURCHASES_ENABLED } from '@/config';
import { useCardText } from '@/features/cardText';
import { spreadAccess, unlockKey } from '@/lib/access';
import { interpretationGate } from '@/lib/aiConsent';
import { drawnCards, pick, reshuffle, shuffleDeck, startDraw, type DrawState } from '@/lib/draw';
import { haptics } from '@/lib/haptics';
import { useAiConsent } from '@/state/aiConsent';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useJournal } from '@/state/journal';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { MAX_WIDTH, Screen } from '@/ui/Screen';
import { FlipCard } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

type Phase = 'intro' | 'shuffle' | 'pick' | 'reveal';
type Personal =
  | { state: 'idle' }
  /** The AI consent notice is open (nothing sent yet). */
  | { state: 'consent' }
  /** Consent declined: only the static card texts. */
  | { state: 'declined' }
  | { state: 'loading' }
  | { state: 'ok'; id: string; interpretation: PersonalInterpretationDto }
  | { state: 'fallback' }
  | { state: 'safety' }
  | { state: 'error'; code: ApiErrorCode };

/** The card ritual: question → shuffle by touch → pick from the fan → turn over one by one → reading. */
export default function DrawSpread() {
  const { spread: spreadId } = useLocalSearchParams<{ spread: string }>();
  const { lang, t } = useSettings();
  const { status, entitlements, refreshMe } = useAuth();
  const { spread: findSpread, card } = useContent();
  const journal = useJournal();
  const { consent, setConsent } = useAiConsent();
  const cardText = useCardText();
  const { width } = useWindowDimensions();
  const spread = findSpread(spreadId);
  const navigation = useNavigation();

  const [phase, setPhase] = useState<Phase>('intro');
  const [topic, setTopic] = useState<TopicId>('general');
  const [question, setQuestion] = useState('');
  const [draw, setDraw] = useState<DrawState>(() => startDraw(shuffleDeck()));
  const [shuffles, setShuffles] = useState(0);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [personal, setPersonal] = useState<Personal>({ state: 'idle' });
  const [saved, setSaved] = useState<null | 'account' | 'local'>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<ApiErrorCode | null>(null);
  // Premium spread on a single-reading credit: the server opens (and uses up) the credit once per drawn reading.
  const [credit, setCredit] = useState<'idle' | 'opening' | 'open' | 'refused' | 'failed'>('idle');
  // Once a reading is under way it stays open, even when its credit is used up meanwhile (as on the website).
  const [started, setStarted] = useState(false);
  // One key per drawn reading: a retry after a lost answer gets the same access without using another credit.
  const [readingKey, setReadingKey] = useState(() => unlockKey());

  const needed = spread?.cardCount ?? 0;
  const cards = useMemo(() => drawnCards(draw), [draw]);
  const allRevealed = phase === 'reveal' && revealed.length === needed && revealed.every(Boolean);
  const positions = useMemo(() => (spread ? spread.positions.map((p) => p.id) : []), [spread]);

  // Leaving mid-ritual asks first (native; the web preview has no blocking dialogs).
  const inProgress = phase !== 'intro' && !saved;
  usePreventRemove(inProgress && Platform.OS !== 'web', ({ data }) => {
    Alert.alert(t('draw.leaveTitle'), t('draw.leaveText'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('draw.leave'), style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });

  const access = spread ? spreadAccess(spread, entitlements) : null;
  if (!spread || !access || (!access.open && !started)) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: spread?.name ?? '' }} />
        {!spread ? (
          <Notice text={t('errors.not_found')} />
        ) : PURCHASES_ENABLED ? (
          <Panel tone="accent">
            <AppText variant="bodyStrong">{t('spreads.premiumTitle')}</AppText>
            <AppText variant="small">{spread.subscriptionOnly ? t('spreads.subscriptionText') : t('spreads.premiumText')}</AppText>
            <Button label={t('spreads.unlockButton')} onPress={() => router.push({ pathname: '/paywall', params: { spread: spread.id } })} />
          </Panel>
        ) : (
          <Notice text={t('spreads.lockedText')} />
        )}
      </Screen>
    );
  }
  const viaCredit = access.open && access.via === 'credit';

  const cols = needed <= 3 ? needed : needed === 4 ? 2 : 3;
  const column = Math.min(width, MAX_WIDTH) - space.xl * 2;
  const flipWidth = Math.min(Math.floor((column - (cols - 1) * space.md) / cols), 150);

  const revealOne = (i: number) => {
    haptics.flip();
    setRevealed((prev) => prev.map((v, j) => (j === i ? true : v)));
  };

  const requestPersonal = async () => {
    setPersonal({ state: 'loading' });
    try {
      const res: InterpretationResponse = await api.interpretation({
        locale: lang,
        topic,
        question: question.trim() || null,
        layout: spread.id,
        cards: cards.map((c, i) => ({ id: c.id, reversed: c.reversed, position: positions[i] })),
      });
      if (res.status === 'ok') setPersonal({ state: 'ok', id: res.id, interpretation: res.interpretation });
      else if (res.status === 'safety') setPersonal({ state: 'safety' });
      else setPersonal({ state: 'fallback' });
    } catch (e) {
      setPersonal({ state: 'error', code: isApiError(e) ? e.code : 'unknown' });
    }
  };

  /** Sends the reading only with consent; otherwise the notice opens first. */
  const askPersonal = () => {
    const gate = interpretationGate(status === 'signedIn', consent);
    if (gate === 'request') void requestPersonal();
    else if (gate === 'ask') setPersonal({ state: 'consent' });
    else router.push('/account');
  };

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await journal.save({
        topic,
        question: question.trim() || null,
        layout: spread.id,
        cards: cards.map((c, i) => ({ cardId: c.id, reversed: c.reversed, position: positions[i] })),
        interpretationId: personal.state === 'ok' ? personal.id : null,
        interpretation: personal.state === 'ok' ? personal.interpretation : null,
      });
      haptics.success();
      setSaved(res.source);
    } catch (e) {
      setSaveError(isApiError(e) ? e.code : 'unknown');
    } finally {
      setSaving(false);
    }
  };

  const reveal = () => {
    setRevealed(Array.from({ length: needed }, () => false));
    setPhase('reveal');
  };

  /** Opens a premium reading on a credit (POST /api/readings/unlock), then turns to the cards. */
  const openWithCredit = async () => {
    setCredit('opening');
    try {
      const res = await api.unlockReading({
        key: readingKey,
        locale: lang,
        layout: spread.id,
        cards: cards.map((c, i) => ({ id: c.id, reversed: c.reversed, position: positions[i] })),
        sun: null,
        perspective: 'current',
        seed: 0,
      });
      void refreshMe();
      if (!res.unlocked) {
        setCredit('refused');
        return;
      }
      setCredit('open');
      reveal();
    } catch {
      setCredit('failed');
    }
  };

  const restart = () => {
    // A new reading needs access of its own (a credit is used per reading).
    setStarted(access.open);
    setCredit('idle');
    setReadingKey(unlockKey());
    setDraw(startDraw(shuffleDeck()));
    setShuffles(0);
    setRevealed([]);
    setPersonal({ state: 'idle' });
    setSaved(null);
    setSaveError(null);
    setPhase('shuffle');
  };

  const personalByPosition = (i: number) =>
    personal.state === 'ok' ? (personal.interpretation.cards.find((c) => c.position === positions[i]) ?? personal.interpretation.cards[i] ?? null) : null;

  return (
    <Screen
      underHeader
      footer={
        phase === 'shuffle' ? (
          <View style={styles.footer}>
            <Button label={t('draw.spreadFan')} disabled={shuffles === 0} onPress={() => setPhase('pick')} />
          </View>
        ) : phase === 'pick' ? (
          <View style={styles.footer}>
            {credit === 'failed' && <Notice tone="error" text={t('draw.creditFailed')} />}
            {credit === 'refused' && (
              <>
                <Notice tone="error" text={t('draw.creditFailed')} />
                {PURCHASES_ENABLED && (
                  <Button kind="secondary" label={t('spreads.unlockButton')} onPress={() => router.push({ pathname: '/paywall', params: { spread: spread.id } })} />
                )}
              </>
            )}
            <Button
              label={credit === 'opening' ? t('draw.creditOpening') : t('draw.revealTitle')}
              busy={credit === 'opening'}
              disabled={draw.picked.length < needed}
              onPress={() => (viaCredit && credit !== 'open' ? void openWithCredit() : reveal())}
            />
          </View>
        ) : null
      }
    >
      <Stack.Screen options={{ title: spread.name }} />

      {phase === 'intro' && (
        <>
          <AppText muted>{spread.description}</AppText>
          <Panel>
            <AppText variant="eyebrow">{t('draw.positionsTitle')}</AppText>
            {spread.positions.map((p, i) => (
              <View key={i} style={styles.position}>
                <AppText variant="bodyStrong">
                  {i + 1}. {p.label}
                </AppText>
                <AppText variant="small" muted>
                  {p.description}
                </AppText>
              </View>
            ))}
          </Panel>
          <View style={styles.block}>
            <AppText variant="small" style={styles.label}>
              {t('draw.topicLabel')}
            </AppText>
            <View style={styles.chips}>
              {TOPIC_IDS.map((id) => (
                <Chip key={id} label={t(`topics.${id}`)} selected={topic === id} onPress={() => setTopic(id)} />
              ))}
            </View>
          </View>
          <Field
            label={t('draw.questionLabel')}
            placeholder={t('draw.questionPlaceholder')}
            value={question}
            onChangeText={setQuestion}
            maxLength={500}
            multiline
          />
          {viaCredit && <Notice text={t('draw.creditNote', { count: entitlements?.singleReadings ?? 0 })} />}
          <Button
            label={t('draw.beginShuffle')}
            onPress={() => {
              setStarted(true);
              setPhase('shuffle');
            }}
          />
        </>
      )}

      {phase === 'shuffle' && (
        <>
          <AppText variant="title">{t('draw.shuffleTitle')}</AppText>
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
          <AppText variant="title">{t('draw.pickTitle')}</AppText>
          <FanStage
            deck={draw.deck}
            picked={draw.picked}
            needed={needed}
            positionLabels={spread.positions.map((p) => p.label)}
            onPick={(i) => setDraw((d) => pick(d, i, needed))}
          />
        </>
      )}

      {phase === 'reveal' && (
        <>
          <AppText variant="title">{allRevealed ? t('draw.resultTitle') : t('draw.revealTitle')}</AppText>
          {!allRevealed && <AppText muted>{t('draw.revealHint')}</AppText>}
          <View style={styles.grid}>
            {cards.map((c, i) => {
              const info = card(c.id);
              if (!info) return null;
              return (
                <View key={i} style={[styles.slot, { width: flipWidth }]}>
                  <FlipCard
                    cardKey={info.key}
                    reversed={c.reversed}
                    revealed={!!revealed[i]}
                    width={flipWidth}
                    onReveal={() => revealOne(i)}
                    hiddenLabel={t('draw.faceDownA11y', { position: `${i + 1}. ${spread.positions[i]?.label ?? ''}` })}
                    hiddenHint={t('draw.faceDownHint')}
                    revealedLabel={`${i + 1}. ${spread.positions[i]?.label}: ${cardText.label(c.id, c.reversed)}`}
                  />
                  <AppText variant="caption" center numberOfLines={2}>
                    {i + 1}. {spread.positions[i]?.label}
                  </AppText>
                </View>
              );
            })}
          </View>
          {!allRevealed && (
            <Button
              kind="secondary"
              label={t('draw.revealAll')}
              onPress={() => {
                haptics.flip();
                setRevealed(Array.from({ length: needed }, () => true));
              }}
            />
          )}

          {allRevealed && (
            <>
              {question.trim() ? (
                <Panel tone="accent">
                  <AppText variant="eyebrow">{t('journal.question')}</AppText>
                  <AppText>{question.trim()}</AppText>
                </Panel>
              ) : null}

              {cards.map((c, i) => {
                const info = card(c.id);
                const position = spread.positions[i];
                return info && position ? (
                  <ResultCard key={i} index={i} position={position} card={info} reversed={c.reversed} personal={personalByPosition(i)} />
                ) : null;
              })}

              <Panel tone="accent">
                <AppText variant="heading">{t('draw.personalTitle')}</AppText>
                {personal.state === 'idle' && (
                  <>
                    <AppText variant="small">{status === 'signedIn' ? t('draw.personalText') : t('draw.personalSignIn')}</AppText>
                    {status === 'signedIn' ? (
                      <Button label={t('draw.personalButton')} onPress={askPersonal} />
                    ) : (
                      <Button kind="secondary" label={t('account.signIn')} onPress={() => router.push('/account')} />
                    )}
                  </>
                )}
                {personal.state === 'consent' && (
                  <AiConsentNotice
                    onAgree={async () => {
                      await setConsent(true);
                      void requestPersonal();
                    }}
                    onDecline={async () => {
                      setPersonal({ state: 'declined' });
                      await setConsent(false);
                    }}
                  />
                )}
                {personal.state === 'declined' && (
                  <>
                    <AppText variant="small">{t('consent.declined')}</AppText>
                    <Button kind="secondary" label={t('draw.personalButton')} onPress={askPersonal} />
                  </>
                )}
                {personal.state === 'loading' && <Button label={t('draw.personalLoading')} busy onPress={() => undefined} />}
                {personal.state === 'ok' && (
                  <>
                    <AppText variant="eyebrow">{t('draw.synthesis')}</AppText>
                    <AppText>{personal.interpretation.synthesis}</AppText>
                    <AppText variant="eyebrow">{t('draw.closing')}</AppText>
                    <AppText style={styles.italic}>{personal.interpretation.closing}</AppText>
                  </>
                )}
                {personal.state === 'fallback' && <Notice text={t('draw.personalFallback')} />}
                {personal.state === 'safety' && <Notice tone="error" text={t('draw.personalSafety')} />}
                {personal.state === 'error' && (
                  <>
                    <Notice tone="error" text={t(`errors.${personal.code}`)} />
                    <Button kind="secondary" label={t('common.retry')} onPress={requestPersonal} />
                  </>
                )}
              </Panel>

              {saveError && <Notice tone="error" text={t(`errors.${saveError}`)} />}
              {saved ? (
                <>
                  <Notice tone="success" text={saved === 'account' ? t('draw.savedAccount') : t('draw.savedDevice')} />
                  <Button kind="secondary" label={t('draw.openJournal')} onPress={() => router.navigate('/journal')} />
                </>
              ) : (
                <Button label={t('draw.saveReading')} busy={saving} onPress={save} />
              )}
              <Button kind="ghost" label={t('draw.newReading')} onPress={restart} />
              <AppText variant="caption" center>
                {t('disclaimer.text')}
              </AppText>
            </>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: space.xl, paddingVertical: space.md, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  position: { gap: 2 },
  block: { gap: space.sm },
  label: { fontWeight: '500' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.md },
  slot: { gap: space.xs, alignItems: 'center' },
  italic: { fontStyle: 'italic' },
});
