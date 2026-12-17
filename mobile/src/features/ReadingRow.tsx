import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import type { JournalReading } from '@/lib/journal';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { colors, radius, space } from '@/ui/theme';

/** A saved reading in the journal list: date, spread, its cards, note and mood. */
export function ReadingRow({ reading, onPress }: { reading: JournalReading; onPress: () => void }) {
  const { lang, t } = useSettings();
  const { spread, card } = useContent();
  const name = spread(reading.layout)?.name ?? reading.layout;
  const date = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(reading.createdAt));
  const cardNames = reading.cards.map((c) => card(c.cardId)?.name).filter(Boolean).join(', ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${date}. ${cardNames}${reading.mood ? `. ${t(`journal.moods.${reading.mood}`)}` : ''}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <AppText variant="caption">
          {date} · {reading.source === 'account' ? t('journal.onAccount') : t('journal.onDevice')}
        </AppText>
        <AppText variant="bodyStrong">{name}</AppText>
        {reading.question ? (
          <AppText variant="small" muted numberOfLines={2}>
            {reading.question}
          </AppText>
        ) : null}
        <View style={styles.cards}>
          {reading.cards.slice(0, 7).map((c, i) => {
            const info = card(c.cardId);
            return info ? <CardImage key={i} cardKey={info.key} reversed={c.reversed} width={30} /> : null;
          })}
        </View>
        <View style={styles.meta}>
          {reading.mood ? <AppText variant="caption">{t(`journal.moods.${reading.mood}`)}</AppText> : null}
          {reading.note ? <Ionicons name="create-outline" size={14} color={colors.inkMuted} /> : null}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.inkMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  pressed: { opacity: 0.85 },
  text: { flex: 1, gap: space.xs },
  cards: { flexDirection: 'row', gap: 4, marginTop: space.xs, flexWrap: 'wrap' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
