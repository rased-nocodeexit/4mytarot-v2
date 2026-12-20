import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { isApiError, type ApiErrorCode } from '@/api';
import { useCardText } from '@/features/cardText';
import { ResultCard } from '@/features/draw/ResultCard';
import { confirmDeleteReading } from '@/features/dialogFlows';
import { boardWidth } from '@/features/reading/logic';
import { readingHtml } from '@/features/reading/pdf';
import { ShareReading } from '@/features/reading/ShareReading';
import { SpreadBoard } from '@/features/reading/SpreadBoard';
import { isSign } from '@/lib/astro';
import { haptics } from '@/lib/haptics';
import { MOODS, NOTE_MAX } from '@/lib/journal';
import { topicId } from '@/features/journal/filters';
import { useContent } from '@/state/content';
import { useJournal } from '@/state/journal';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { useDialog } from '@/ui/Dialog';
import { Field } from '@/ui/Field';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { EmptyState } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';
import { quoteText } from '@/i18n/quotes';

type SaveState = 'idle' | 'saving' | 'saved';

/** One saved reading: its spread with the cards, the meanings and interpretation, mood, note and the later reflection. */
export default function ReadingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { spread: findSpread, card, content } = useContent();
  const cardText = useCardText();
  const { readings, setNote, setMood, setReflection, remove } = useJournal();
  const { width, tablet } = useLayout();
  const reading = readings.find((r) => r.id === id);

  const [note, setNoteText] = useState(reading?.note ?? '');
  const [reflection, setReflectionText] = useState(reading?.reflection ?? '');
  const [noteState, setNoteState] = useState<SaveState>('idle');
  const [reflectionState, setReflectionState] = useState<SaveState>('idle');
  // A change of an account reading made offline is sent later (journalSync.ts).
  const [queued, setQueued] = useState(false);
  const [error, setError] = useState<ApiErrorCode | null>(null);
  const [deleting, setDeleting] = useState(false);
  const dialog = useDialog();

  if (!reading) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('journal.title') }} />
        <EmptyState icon="book-outline" title={t('journal.notFound')} action={t('draw.openJournal')} onAction={() => router.navigate('/journal')} />
      </Screen>
    );
  }

  const spread = findSpread(reading.layout);
  const date = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(reading.createdAt));
  const fail = (e: unknown) => setError(isApiError(e) ? e.code : 'unknown');
  // Saved on the website the topic is that page's title in its language ("Tarot Liebe online – …"): shown as the app's topic name.
  const knownTopic = topicId(reading.topic, content.reading?.topics ?? []);
  const topicLabel = knownTopic ? t(`topics.${knownTopic}` as never) : reading.topic.split(' – ')[0];

  const saveText = async (kind: 'note' | 'reflection') => {
    const set = kind === 'note' ? setNoteState : setReflectionState;
    set('saving');
    setError(null);
    try {
      const result = kind === 'note' ? await setNote(reading.id, note) : await setReflection(reading.id, reflection);
      setQueued(result === 'queued');
      haptics.success();
      set('saved');
    } catch (e) {
      set('idle');
      fail(e);
    }
  };

  const doDelete = async () => {
    let failure: unknown = null;
    const result = await confirmDeleteReading({
      t,
      confirm: dialog.confirm,
      remove: async () => {
        setDeleting(true);
        try {
          await remove(reading.id);
        } catch (e) {
          failure = e;
          throw e;
        }
      },
    });
    if (result === 'done') {
      haptics.success();
      dialog.toast(t('dialog.deleteReading.done'));
      if (router.canGoBack()) router.back();
      else router.replace('/journal');
    } else if (result === 'failed') {
      setDeleting(false);
      haptics.error();
      fail(failure);
    }
  };

  const html = () =>
    readingHtml({
      lang,
      title: spread?.name ?? t('journal.title'),
      subtitle: date,
      questionTitle: t('journal.question'),
      question: reading.question,
      reversedLabel: t('common.reversed'),
      cards: reading.cards.map((c, i) => {
        const info = card(c.cardId);
        const own = reading.interpretation?.cards.find((p) => p.position === c.position);
        return {
          index: i + 1,
          label: spread?.positions[i]?.label ?? c.position,
          name: info?.name ?? '',
          reversed: c.reversed,
          image: info?.image ?? '',
          meaning: (c.reversed ? info?.meaning.reversed : info?.meaning.upright) ?? '',
          extra: own ? [{ label: t('readingFlow.forYou'), text: own.text }] : [],
        };
      }),
      sections: [
        ...(reading.interpretation ? [{ title: t('draw.personalTitle'), paragraphs: [reading.interpretation.synthesis, reading.interpretation.closing] }] : []),
        ...(reading.note ? [{ title: t('journal.noteLabel'), paragraphs: [reading.note] }] : []),
        ...(reading.reflection ? [{ title: t('readingFlow.saved.reflectionLabel'), paragraphs: [reading.reflection] }] : []),
      ],
      footer: t('readingFlow.pdfFooter'),
    });

  const saveLabel = (s: SaveState, idle: string) => (s === 'saved' ? t('common.saved') : s === 'saving' ? t('common.saving') : idle);

  return (
    <Screen underHeader wide>
      <Stack.Screen options={{ title: spread?.name ?? t('journal.title') }} />
      <Appear style={styles.head}>
        <View style={styles.badges}>
          <Badge
            label={reading.source === 'account' ? t('journal.onAccount') : t('journal.onDevice')}
            tone="neutral"
            icon={reading.source === 'account' ? 'cloud-done-outline' : 'phone-portrait-outline'}
          />
          {topicLabel ? <Badge label={topicLabel} /> : null}
          {isSign(reading.sunSign) ? <Badge label={`☉ ${t(`signNames.${reading.sunSign}`)}`} tone="neutral" /> : null}
          {isSign(reading.moonSign) ? <Badge label={`☽ ${t(`signNames.${reading.moonSign}`)}`} tone="neutral" /> : null}
        </View>
        <AppText variant="title">{date}</AppText>
      </Appear>

      {reading.question ? (
        <Panel tone="sunken">
          <AppText variant="eyebrow">{t('journal.question')}</AppText>
          <AppText variant="subheading" italic>
            {quoteText(lang, reading.question)}
          </AppText>
        </Panel>
      ) : null}

      {spread?.diagram ? (
        <View style={styles.board}>
          <SpreadBoard
            diagram={spread.diagram}
            width={Math.min(boardWidth(width, tablet), 440)}
            label={t('readingFlow.boardA11y', { spread: spread.name, count: spread.cardCount })}
            cards={reading.cards.map((c, i) => ({
              cardKey: card(c.cardId)?.key ?? null,
              reversed: c.reversed,
              revealed: true,
              hiddenLabel: '',
              revealedLabel: `${i + 1}. ${spread.positions[i]?.label ?? ''}: ${cardText.label(c.cardId, c.reversed)}`,
            }))}
          />
        </View>
      ) : null}

      <Panel>
        <AppText variant="smallStrong">{t('journal.moodLabel')}</AppText>
        <View style={styles.chips}>
          {MOODS.map((m) => (
            <Chip
              key={m}
              small
              label={t(`journal.moods.${m}`)}
              selected={reading.mood === m}
              onPress={() => {
                setError(null);
                setMood(reading.id, reading.mood === m ? null : m)
                  .then((r) => setQueued(r === 'queued'))
                  .catch(fail);
              }}
            />
          ))}
        </View>
        <Field
          label={t('journal.noteLabel')}
          placeholder={t('journal.notePlaceholder')}
          hint={t('journal.noteHint')}
          value={note}
          onChangeText={(v) => {
            setNoteText(v);
            setNoteState('idle');
          }}
          maxLength={NOTE_MAX}
          counter
          multiline
        />
        <Button
          kind="secondary"
          small
          label={saveLabel(noteState, t('readingFlow.saved.saveNote'))}
          busy={noteState === 'saving'}
          disabled={noteState === 'saved'}
          onPress={() => void saveText('note')}
        />
        <Field
          label={t('readingFlow.saved.reflectionLabel')}
          placeholder={t('readingFlow.saved.reflectionPlaceholder')}
          hint={t('readingFlow.saved.reflectionHint')}
          value={reflection}
          onChangeText={(v) => {
            setReflectionText(v);
            setReflectionState('idle');
          }}
          maxLength={NOTE_MAX}
          counter
          multiline
        />
        <Button
          kind="secondary"
          small
          label={saveLabel(reflectionState, t('readingFlow.saved.saveReflection'))}
          busy={reflectionState === 'saving'}
          disabled={reflectionState === 'saved'}
          onPress={() => void saveText('reflection')}
        />
        {queued ? <Notice text={t('journal.syncQueued')} /> : null}
        {error ? <Notice tone="error" text={t(`errors.${error}`)} /> : null}
      </Panel>

      <SectionHeader title={t('readingFlow.saved.cards')} />
      {reading.cards.map((c, i) => {
        const info = card(c.cardId);
        const position = spread?.positions[i] ?? { id: c.position, label: c.position, description: '' };
        const personal = reading.interpretation?.cards.find((p) => p.position === c.position) ?? null;
        return info ? (
          <Appear key={i} index={i}>
            <ResultCard index={i} position={position} card={info} reversed={c.reversed} personal={personal} />
          </Appear>
        ) : null;
      })}

      {reading.interpretation ? (
        <Panel tone="feature">
          <AppText variant="eyebrow">{t('draw.synthesis')}</AppText>
          <AppText>{reading.interpretation.synthesis}</AppText>
          <AppText variant="eyebrow">{t('draw.closing')}</AppText>
          <AppText italic>{reading.interpretation.closing}</AppText>
        </Panel>
      ) : null}

      <Panel>
        <ShareReading
          reading={{
            spreadName: spread?.name ?? t('journal.title'),
            question: reading.question,
            diagram: spread?.diagram,
            cards: reading.cards.map((c) => ({ cardKey: card(c.cardId)?.key ?? '', reversed: c.reversed, name: cardText.label(c.cardId, c.reversed) })),
            html,
          }}
        />
        {spread ? (
          <Button kind="ghost" icon="sparkles-outline" label={t('readingFlow.again')} onPress={() => router.push({ pathname: '/reading/new', params: { spread: spread.id } })} />
        ) : null}
      </Panel>

      <Button kind="danger" icon="trash-outline" label={t('journal.deleteReading')} busy={deleting} onPress={() => void doDelete()} />
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  head: { gap: space.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs + 2 },
  board: { alignItems: 'center', paddingVertical: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
}));
