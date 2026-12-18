import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import type { Combinations } from '@/api/libraryTypes';
import { fold } from '@/features/library/articles';
import { refreshProps, useCombinations } from '@/features/library/hooks';
import { haptics } from '@/lib/haptics';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Field } from '@/ui/Field';
import { Icon } from '@/ui/Icon';
import { Animate, Appear } from '@/ui/motion';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { PageTitle } from '@/ui/SectionHeader';
import { EmptyState, SkeletonList } from '@/ui/states';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

const SUIT_KEYS = ['major', 'wands', 'cups', 'swords', 'pentacles'] as const;
const isSuitKey = (key: string): key is (typeof SUIT_KEYS)[number] => (SUIT_KEYS as readonly string[]).includes(key);

/** Card combinations guide: groups (Major Arcana, the suits), each card with what it means next to others. */
export default function CombinationsScreen() {
  const { lang } = useSettings();
  const params = useLocalSearchParams<{ group?: string }>();
  const state = useCombinations(lang);
  return (
    <Screen underHeader wide {...refreshProps(state)}>
      <Stack.Screen options={{ title: state.data?.copy.heading ?? '' }} />
      <RemoteView state={state} skeleton={<SkeletonList count={4} />}>
        {(data) => <Guide data={data} initialGroup={params.group ?? null} />}
      </RemoteView>
    </Screen>
  );
}

function Guide({ data, initialGroup }: { data: Combinations; initialGroup: string | null }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const [group, setGroup] = useState<string | null>(data.groups.some((g) => g.key === initialGroup) ? initialGroup : null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const current = data.groups.find((g) => g.key === group) ?? null;
  const cards = useMemo(() => {
    const q = fold(query.trim(), lang);
    return data.cards.filter((c) => (!group || c.group === group) && (!q || fold(c.cardName, lang).includes(q))).sort((a, b) => a.cardId - b.cardId);
  }, [data, group, query, lang]);

  return (
    <>
      <PageTitle title={current?.h1 ?? data.copy.heading} lead={current?.intro ?? data.copy.subheading} />
      {!current ? <AppText muted>{data.copy.hubIntro}</AppText> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} accessibilityLabel={data.copy.groupsHeading}>
        <Chip small label={t('library.articles.all')} selected={group === null} onPress={() => setGroup(null)} />
        {data.groups.map((g) => (
          <Chip key={g.key} small label={isSuitKey(g.key) ? t(`lexicon.suits.${g.key}`) : g.title} selected={group === g.key} onPress={() => setGroup(group === g.key ? null : g.key)} />
        ))}
      </ScrollView>
      <Field label={t('library.combinations.search')} placeholder={t('library.combinations.search')} value={query} onChangeText={setQuery} autoCorrect={false} />
      <AppText variant="caption" accessibilityLiveRegion="polite">
        {cards.length} {data.copy.cardsFound}
      </AppText>
      {cards.length === 0 ? (
        <EmptyState icon="layers-outline" title={data.copy.noData} />
      ) : (
        <View style={[styles.list, tablet && styles.grid]}>
          {cards.map((c, i) => (
            <Appear key={c.cardId} index={i} style={tablet ? styles.cell : undefined}>
              <CardCombos entry={c} combinedWith={data.copy.combinedWith} viewArticle={data.copy.viewArticle} open={open === c.cardId} onToggle={() => setOpen(open === c.cardId ? null : c.cardId)} />
            </Appear>
          ))}
        </View>
      )}
    </>
  );
}

function CardCombos({
  entry,
  combinedWith,
  viewArticle,
  open,
  onToggle,
}: {
  entry: Combinations['cards'][number];
  combinedWith: string;
  viewArticle: string;
  open: boolean;
  onToggle: () => void;
}) {
  const styles = useStyles();
  const { t } = useSettings();
  const { card } = useContent();
  const info = card(entry.cardId);
  return (
    <Animate style={[styles.entry, open && styles.entryOpen]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${entry.cardName}. ${t('library.combinations.count', { count: entry.combinations.length })}`}
        onPress={() => {
          haptics.select();
          onToggle();
        }}
        style={({ pressed }) => [styles.head, pressed && styles.pressed]}
      >
        {info ? <CardImage cardKey={info.key} width={52} /> : null}
        <View style={styles.flex}>
          <AppText variant="subheading">{entry.cardName}</AppText>
          <AppText variant="caption">{t('library.combinations.count', { count: entry.combinations.length })}</AppText>
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={20} />
      </Pressable>
      {open ? (
        <View style={styles.body}>
          {entry.combinations.map((combo) => {
            const other = card(combo.cardId);
            return (
              <Pressable
                key={combo.cardId}
                accessibilityRole="button"
                accessibilityLabel={`${entry.cardName} ${combinedWith} ${combo.cardName}. ${combo.description}`}
                onPress={() => {
                  haptics.tap();
                  router.push(`/card/${combo.cardId}` as Href);
                }}
                style={({ pressed }) => [styles.combo, pressed && styles.pressed]}
              >
                {other ? <CardImage cardKey={other.key} width={36} /> : null}
                <View style={styles.flex}>
                  <AppText variant="caption">{combinedWith}</AppText>
                  <AppText variant="bodyStrong">{combo.cardName}</AppText>
                  <AppText variant="small" muted>
                    {combo.description}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
          <Button kind="secondary" small trailingIcon="arrow-forward" label={viewArticle} onPress={() => router.push(`/articles/card/${encodeURIComponent(entry.articleSlug)}` as Href)} />
        </View>
      ) : null}
    </Animate>
  );
}

const useStyles = makeStyles((c) => ({
  chips: { gap: space.sm, paddingRight: space.lg },
  list: { gap: space.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start' },
  cell: { width: '48.8%' },
  entry: { borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, overflow: 'hidden' },
  entryOpen: { borderColor: c.lineStrong },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  body: { gap: space.sm, paddingHorizontal: space.md, paddingBottom: space.md },
  combo: { flexDirection: 'row', gap: space.md, padding: space.sm, borderRadius: radius.control, backgroundColor: c.surfaceSunken, alignItems: 'flex-start' },
  flex: { flex: 1, gap: 2 },
  pressed: { opacity: 0.8 },
}));
