import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import type { ArticleList } from '@/api/libraryTypes';
import { sectionItems, type ArticleSection } from '@/features/library/articles';
import { ArticleRow, ArticleTile } from '@/features/library/ArticleTile';
import { refreshProps, useArticles } from '@/features/library/hooks';
import { useSettings } from '@/state/settings';
import { Chip } from '@/ui/Chip';
import { Field } from '@/ui/Field';
import { Appear } from '@/ui/motion';
import { RemoteView, StaleNote } from '@/ui/RemoteView';
import { Screen, ScreenList } from '@/ui/Screen';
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
  const initial = isSection(params.section) ? params.section : 'guides';
  // Loaded: the directory is one virtualized list (hundreds of card articles).
  if (state.status === 'ready' && state.data) {
    return (
      <Directory
        list={state.data}
        initial={initial}
        refresh={refreshProps(state)}
        stale={state.error && state.cachedAt ? <StaleNote at={state.cachedAt} onRetry={state.reload} /> : null}
      />
    );
  }
  return (
    <Screen underHeader wide {...refreshProps(state)}>
      <Stack.Screen options={{ title: t('library.title') }} />
      <PageTitle title={t('library.title')} lead={t('library.lead')} />
      <RemoteView state={state} skeleton={<SkeletonList count={4} />}>
        {() => null}
      </RemoteView>
    </Screen>
  );
}

function Directory({ list, initial, refresh, stale }: { list: ArticleList; initial: ArticleSection; refresh: ReturnType<typeof refreshProps>; stale: ReactNode }) {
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
    <ScreenList
      underHeader
      wide
      {...refresh}
      data={items}
      columns={tablet ? 2 : 1}
      rowGap={space.md}
      keyExtractor={(item) => `${item.kind}-${item.slug}`}
      renderItem={(item, i) => {
        const row = <ArticleRow item={item} readTime={list.labels.readTime} />;
        return i < 8 ? <Appear index={i}>{row}</Appear> : row;
      }}
      empty={<EmptyState icon="search-outline" title={query.trim() ? t('library.articles.noResults') : t('library.articles.empty')} />}
      top={
    <>
      <Stack.Screen options={{ title: t('library.title') }} />
      <PageTitle title={t('library.title')} lead={t('library.lead')} />
      {stale}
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
    </>
      }
    />
  );
}

const useStyles = makeStyles(() => ({
  chips: { gap: space.sm, paddingRight: space.lg },
  block: { gap: space.md },
  rail: { gap: space.md, paddingRight: space.lg },
}));
