import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { isApiError, type ApiErrorCode } from '@/api';
import { ResultCard } from '@/features/draw/ResultCard';
import { MOODS, NOTE_MAX } from '@/lib/journal';
import { useContent } from '@/state/content';
import { useJournal } from '@/state/journal';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

/** One saved reading: its cards, the mood and a note (only for the user). */
export default function ReadingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lang, t } = useSettings();
  const { spread: findSpread, card } = useContent();
  const { readings, setNote, setMood, remove } = useJournal();
  const reading = readings.find((r) => r.id === id);

  const [note, setNoteText] = useState(reading?.note ?? '');
  const [noteState, setNoteState] = useState<'idle' | 'saving' | 'saved'>('idle');
  // A change of an account reading made offline is sent later (journalSync.ts).
  const [queued, setQueued] = useState(false);
  const [error, setError] = useState<ApiErrorCode | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!reading) {
    return (
      <Screen underHeader>
        <Notice text={t('journal.notFound')} />
      </Screen>
    );
  }

  const spread = findSpread(reading.layout);
  const date = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(reading.createdAt));
  const fail = (e: unknown) => setError(isApiError(e) ? e.code : 'unknown');

  const saveNote = async () => {
    setNoteState('saving');
    setError(null);
    try {
      setQueued((await setNote(reading.id, note)) === 'queued');
      setNoteState('saved');
    } catch (e) {
      setNoteState('idle');
      fail(e);
    }
  };

  const doDelete = async () => {
    setDeleting(true);
    try {
      await remove(reading.id);
      router.back();
    } catch (e) {
      setDeleting(false);
      fail(e);
    }
  };

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: spread?.name ?? t('journal.title') }} />
      <View style={styles.head}>
        <AppText variant="eyebrow">{reading.source === 'account' ? t('journal.onAccount') : t('journal.onDevice')}</AppText>
        <AppText variant="title">{date}</AppText>
      </View>

      {reading.question ? (
        <Panel tone="accent">
          <AppText variant="eyebrow">{t('journal.question')}</AppText>
          <AppText>{reading.question}</AppText>
        </Panel>
      ) : null}

      <View style={styles.block}>
        <AppText variant="small" style={styles.label}>
          {t('journal.moodLabel')}
        </AppText>
        <View style={styles.chips}>
          {MOODS.map((m) => (
            <Chip
              key={m}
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
        multiline
      />
      <Button
        kind="secondary"
        label={noteState === 'saved' ? t('common.saved') : noteState === 'saving' ? t('common.saving') : t('common.save')}
        busy={noteState === 'saving'}
        disabled={noteState === 'saved'}
        onPress={saveNote}
      />
      {queued && <Notice text={t('journal.syncQueued')} />}
      {error && <Notice tone="error" text={t(`errors.${error}`)} />}

      {reading.cards.map((c, i) => {
        const info = card(c.cardId);
        const position = spread?.positions[i] ?? { id: c.position, label: c.position, description: '' };
        const personal = reading.interpretation?.cards.find((p) => p.position === c.position) ?? null;
        return info ? <ResultCard key={i} index={i} position={position} card={info} reversed={c.reversed} personal={personal} /> : null;
      })}

      {reading.interpretation ? (
        <Panel tone="accent">
          <AppText variant="eyebrow">{t('draw.synthesis')}</AppText>
          <AppText>{reading.interpretation.synthesis}</AppText>
          <AppText variant="eyebrow">{t('draw.closing')}</AppText>
          <AppText style={styles.italic}>{reading.interpretation.closing}</AppText>
        </Panel>
      ) : null}

      {confirmDelete ? (
        <Panel tone="danger">
          <AppText>{t('journal.deleteConfirm')}</AppText>
          <Button kind="danger" label={t('common.delete')} busy={deleting} onPress={doDelete} />
          <Button kind="ghost" label={t('common.cancel')} onPress={() => setConfirmDelete(false)} />
        </Panel>
      ) : (
        <Button kind="ghost" label={t('journal.deleteReading')} onPress={() => setConfirmDelete(true)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.xs },
  block: { gap: space.sm },
  label: { fontWeight: '500' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  italic: { fontStyle: 'italic' },
});
