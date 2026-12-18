import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import type { ContentCard } from '@/content/types';
import { haptics } from '@/lib/haptics';
import { SUITS, type Suit } from '@/lib/insights';
import { filterCards } from '@/lib/lexicon';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Chip } from '@/ui/Chip';
import { Field } from '@/ui/Field';
import { Icon } from '@/ui/Icon';
import { NavRow } from '@/ui/NavRow';
import { Screen } from '@/ui/Screen';
import { EmptyState } from '@/ui/states';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

/** Tarot Card Lexicon (deep link fourmytarot://lexicon): all 78 cards, search and suit filter, offline. */
export default function LexiconScreen() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const { content } = useContent();
  const [query, setQuery] = useState('');
  const [suit, setSuit] = useState<Suit | null>(null);
  const list = useMemo(() => filterCards(content.cards, query, suit, lang), [content.cards, query, suit, lang]);
  const cols = tablet ? 2 : 1;
  const rows = Array.from({ length: Math.ceil(list.length / cols) }, (_, r) => list.slice(r * cols, r * cols + cols));

  return (
    <Screen underHeader wide={tablet}>
      <AppText muted>{t('lexicon.intro')}</AppText>
      <Field
        label={t('lexicon.search')}
        placeholder={t('lexicon.searchPlaceholder')}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bar} contentContainerStyle={styles.chips}>
        <Chip small label={t('lexicon.all')} selected={suit === null} onPress={() => setSuit(null)} />
        {SUITS.map((s) => (
          <Chip key={s} small label={t(`lexicon.suits.${s}`)} selected={suit === s} onPress={() => setSuit(s)} />
        ))}
      </ScrollView>
      <AppText variant="caption" accessibilityLiveRegion="polite">
        {list.length ? t('lexicon.results', { count: list.length }) : ''}
      </AppText>
      {list.length === 0 ? <EmptyState icon="search-outline" title={t('lexicon.none')} /> : null}
      <View style={styles.list}>
        {rows.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((c) => (
              <CardRow key={c.id} card={c} />
            ))}
            {row.length < cols ? <View style={styles.flex} /> : null}
          </View>
        ))}
      </View>
      <NavRow
        icon="git-compare-outline"
        title={t('cosmos.lexicon.combinations')}
        text={t('cosmos.rows.combinationsText')}
        onPress={() => router.push('/combinations' as Href)}
      />
    </Screen>
  );
}

function CardRow({ card }: { card: ContentCard }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const keywords = card.keywords.upright.slice(0, 3).join(' · ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${card.name}. ${card.keywords.upright.slice(0, 3).join(', ')}`}
      onPress={() => {
        haptics.tap();
        router.push(`/card/${card.id}`);
      }}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <CardImage cardKey={card.key} width={48} />
      <View style={styles.flex}>
        <AppText variant="bodyStrong">{card.name}</AppText>
        <AppText variant="caption" numberOfLines={2}>
          {keywords}
        </AppText>
      </View>
      <Icon name="chevron-forward" size={18} color={colors.inkMuted} />
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  bar: { marginHorizontal: -(space.xl - 4), flexGrow: 0 },
  chips: { gap: space.sm, paddingHorizontal: space.xl - 4 },
  list: { gap: space.sm },
  row: { flexDirection: 'row', gap: space.sm },
  flex: { flex: 1, gap: 2 },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: HIT + 24,
    padding: space.sm,
    paddingRight: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
  },
  pressed: { opacity: 0.8 },
}));
