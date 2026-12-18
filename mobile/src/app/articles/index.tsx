import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import type { ArticleList } from '@/api/libraryTypes';
import { sectionItems, type ArticleSection } from '@/features/library/articles';
import { ArticleRow, ArticleTile } from '@/features/library/ArticleTile';
import { refreshProps, useArticles } from '@/features/library/hooks';
import { useSettings } from '@/state/settings';
import { Chip } from '@/ui/Chip';
import { Field } from '@/ui/Field';
import { Appear } from '@/ui/motion';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { PageTitle, SectionHeader } from '@/ui/SectionHeader';
import { Segmented } from '@/ui/Segmented';
import { EmptyState, SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

const isSection = (v: unknown): v is ArticleSection => v === 'guides' || v === 'cards' || v === 'blog';

/** The library: guides, card meanings per life area and the blog, with search and filters. */
export default function Articles() {
  const { lang, t } = useSettings();
  const params = useLocalSearchParams<{ section?: string }>();
  const state = useArticles(lang);
  return (
    <Screen underHeader wide {...refreshProps(state)}>
      <Stack.Screen options={{ title: t('library.title') }} />
      <PageTitle title={t('library.title')} lead={t('library.lead')} />
      <RemoteView state={state} skeleton={<SkeletonList count={4} />}>
        {(list) => <Directory list={list} initial={isSection(params.section) ? params.section : 'guides'} />}
      </RemoteView>
    </Screen>
  );
}

function Directory({ list, initial }: { list: ArticleList; initial: ArticleSection }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const [section, setSection] = useState<ArticleSection>(initial);
  const [filter, setFilter] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const sections = useMemo(
    () =>
      [
        { value: 'guides' as const, label: list.labels.guide },
        { value: 'cards' as const, label: list.labels.cardArticles },
        ...(list.blog.length ? [{ value: 'blog' as const, label: list.labels.blog }] : []),
      ] satisfies { value: ArticleSection; label: string }[],
    [list],
  );
  const filters = useMemo(() => {
    if (section === 'guides') return [...new Set(list.guides.map((g) => g.category).filter((c): c is string => !!c))].map((c) => ({ key: c, label: c }));
    if (section === 'cards') return Object.entries(list.labels.contexts).map(([key, label]) => ({ key, label }));
    return [];
  }, [list, section]);
  const items = useMemo(() => sectionItems(list, section, filter, query, lang), [list, section, filter, query, lang]);
  const featured = useMemo(
    () => (section === 'cards' && !query.trim() && !filter ? list.featured.map((slug) => list.cards.find((c) => c.slug === slug)).filter((c) => !!c) : []),
    [list, section, query, filter],
  );

  return (
    <>
      <Segmented
        label={t('library.title')}
        options={sections}
        value={section}
        onChange={(v) => {
          setSection(v);
          setFilter(null);
        }}
      />
      <Field
        label={t('library.articles.search')}
        placeholder={t('library.articles.search')}
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
      {filters.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip small label={t('library.articles.all')} selected={filter === null} onPress={() => setFilter(null)} />
          {filters.map((f) => (
            <Chip key={f.key} small label={f.label} selected={filter === f.key} onPress={() => setFilter(filter === f.key ? null : f.key)} />
          ))}
        </ScrollView>
      ) : null}

      {featured.length ? (
        <View style={styles.block}>
          <SectionHeader title={t('library.articles.featured')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
            {featured.map((item) => (
              <ArticleTile key={item!.slug} item={item!} readTime={list.labels.readTime} width={150} />
            ))}
          </ScrollView>
          <SectionHeader title={t('library.articles.allCards')} />
        </View>
      ) : null}

      <AppText variant="caption" accessibilityLiveRegion="polite">
        {t('library.articles.count', { count: items.length })}
      </AppText>
      {items.length === 0 ? (
        <EmptyState icon="search-outline" title={query.trim() ? t('library.articles.noResults') : t('library.articles.empty')} />
      ) : (
        <View style={[styles.list, tablet && styles.grid]}>
          {items.map((item, i) => (
            <Appear key={`${item.kind}-${item.slug}`} index={i} style={tablet ? styles.cell : undefined}>
              <ArticleRow item={item} readTime={list.labels.readTime} />
            </Appear>
          ))}
        </View>
      )}
    </>
  );
}

const useStyles = makeStyles(() => ({
  chips: { gap: space.sm, paddingRight: space.lg },
  block: { gap: space.md },
  rail: { gap: space.md, paddingRight: space.lg },
  list: { gap: space.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '48.8%' },
}));
