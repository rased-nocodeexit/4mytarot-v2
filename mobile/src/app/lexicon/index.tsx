import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { filterCards } from '@/lib/lexicon';
import { SUITS, type Suit } from '@/lib/insights';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Chip } from '@/ui/Chip';
import { Field } from '@/ui/Field';
import { Screen } from '@/ui/Screen';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { colors, HIT, radius, space } from '@/ui/theme';

/** Tarot Card Lexicon (deep link fourmytarot://lexicon): all 78 cards, search and suit filter, offline. */
export default function LexiconScreen() {
  const { lang, t } = useSettings();
  const { content } = useContent();
  const [query, setQuery] = useState('');
  const [suit, setSuit] = useState<Suit | null>(null);
  const list = useMemo(() => filterCards(content.cards, query, suit, lang), [content.cards, query, suit, lang]);

  return (
    <Screen underHeader>
      <AppText muted>{t('lexicon.intro')}</AppText>
      <Field label={t('lexicon.search')} placeholder={t('lexicon.searchPlaceholder')} value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" clearButtonMode="while-editing" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bar} contentContainerStyle={styles.chips}>
        <Chip label={t('lexicon.all')} selected={suit === null} onPress={() => setSuit(null)} />
        {SUITS.map((s) => (
          <Chip key={s} label={t(`lexicon.suits.${s}`)} selected={suit === s} onPress={() => setSuit(s)} />
        ))}
      </ScrollView>
      <AppText variant="caption" accessibilityLiveRegion="polite">
        {list.length ? t('lexicon.results', { count: list.length }) : t('lexicon.none')}
      </AppText>
      <View style={styles.list}>
        {list.map((c) => (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            accessibilityLabel={`${c.name}. ${c.keywords.upright.slice(0, 3).join(', ')}`}
            onPress={() => router.push(`/card/${c.id}`)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <CardImage cardKey={c.key} width={44} />
            <View style={styles.body}>
              <AppText variant="bodyStrong">{c.name}</AppText>
              <AppText variant="caption" numberOfLines={1}>
                {c.keywords.upright.slice(0, 3).join(' · ')}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { marginHorizontal: -space.xl, flexGrow: 0 },
  chips: { gap: space.sm, paddingHorizontal: space.xl },
  list: { gap: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: HIT + 20,
    padding: space.sm,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  body: { flex: 1, gap: 2 },
  pressed: { opacity: 0.8 },
});
