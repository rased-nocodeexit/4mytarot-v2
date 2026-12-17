import { Pressable, View } from 'react-native';

import type { JournalReading } from '@/lib/journal';
import { haptics } from '@/lib/haptics';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Icon } from '@/ui/Icon';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

/** A saved reading in the journal list: a fan of its cards, spread, date, question, mood and note. */
export function ReadingRow({ reading, onPress, topicLabel }: { reading: JournalReading; onPress: () => void; topicLabel?: string | null }) {
  const { lang, t } = useSettings();
  const { spread, card } = useContent();
  const styles = useStyles();
  const { colors } = useTheme();
  const name = spread(reading.layout)?.name ?? reading.layout;
  const date = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(reading.createdAt));
  const cardNames = reading.cards.map((c) => card(c.cardId)?.name).filter(Boolean).join(', ');
  const fan = reading.cards.slice(0, 3);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${date}. ${reading.question ?? ''} ${cardNames}${reading.mood ? `. ${t(`journal.moods.${reading.mood}`)}` : ''}`}
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.fan} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {fan.map((c, i) => {
          const info = card(c.cardId);
          return info ? (
            <View key={i} style={[styles.fanCard, { left: i * 12, top: i * 3, transform: [{ rotate: `${(i - (fan.length - 1) / 2) * 6}deg` }], zIndex: i }]}>
              <CardImage cardKey={info.key} reversed={c.reversed} width={40} />
            </View>
          ) : null;
        })}
      </View>
      <View style={styles.text}>
        <View style={styles.meta}>
          <AppText variant="caption" numberOfLines={1} style={styles.date}>
            {date}
            {topicLabel ? ` · ${topicLabel}` : ''}
          </AppText>
          {reading.source === 'local' ? <Icon name="phone-portrait-outline" size={13} color={colors.inkMuted} label={t('journal.onDevice')} /> : null}
        </View>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {name}
        </AppText>
        {reading.question ? (
          <AppText variant="small" muted numberOfLines={2} italic>
            {reading.question}
          </AppText>
        ) : (
          <AppText variant="small" muted numberOfLines={1}>
            {cardNames}
          </AppText>
        )}
        {reading.mood || reading.note ? (
          <View style={styles.tags}>
            {reading.mood ? (
              <View style={styles.tag}>
                <AppText variant="caption">{t(`journal.moods.${reading.mood}`)}</AppText>
              </View>
            ) : null}
            {reading.note ? (
              <View style={styles.tag}>
                <Icon name="create-outline" size={12} color={colors.inkMuted} />
                <AppText variant="caption">{t('profile.journal.hasNote')}</AppText>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
      <Icon name="chevron-forward" size={18} color={colors.inkMuted} />
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md + 2,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  fan: { width: 70, height: 72 },
  fanCard: { position: 'absolute' },
  text: { flex: 1, gap: 3 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  date: { flexShrink: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, marginTop: 2 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: c.surfaceSunken },
}));
