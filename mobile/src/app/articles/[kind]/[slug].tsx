import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import type { Article, ArticleKind } from '@/api/libraryTypes';
import { isLang, type Lang } from '@/content/types';
import { Blocks } from '@/features/blocks/Blocks';
import { otherAreas } from '@/features/library/articles';
import { articleHref, useArticleMeta, useCardKey } from '@/features/library/ArticleTile';
import { Faq } from '@/features/library/Faq';
import { refreshProps, useArticle, useArticles } from '@/features/library/hooks';
import { shareMessage, shareText } from '@/features/share/share';
import { haptics } from '@/lib/haptics';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button, IconButton } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Icon } from '@/ui/Icon';
import { HeaderTitleAnchor } from '@/ui/LargeTitle';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { ErrorState, Skeleton, SkeletonCard } from '@/ui/states';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

const KINDS: readonly ArticleKind[] = ['guide', 'card', 'blog'];

/** The native article reader: hero, long-form text, the page's modules, FAQ, related cards, CTA. */
export default function ArticleScreen() {
  const params = useLocalSearchParams<{ kind: string; slug: string; lang?: string }>();
  const { kind, slug } = params;
  const settings = useSettings();
  const { t } = settings;
  // Articles exist per language: a website link to another language's article opens it in that one.
  const lang = isLang(params.lang) ? params.lang : settings.lang;
  const valid = KINDS.includes(kind as ArticleKind);
  const state = useArticle(lang, (valid ? kind : 'guide') as ArticleKind, valid ? decodeURIComponent(slug ?? '') : '');
  const title = state.data?.title ?? '';
  return (
    <Screen underHeader {...refreshProps(state)}>
      <Stack.Screen
        options={{
          title: '',
          headerRight: state.data
            ? () => (
                <IconButton
                  icon="share-outline"
                  label={t('ui.share')}
                  onPress={() => void shareText({ title, message: shareMessage(title, state.data!.url ?? ''), url: state.data!.url ?? '' }).catch(() => undefined)}
                />
              )
            : undefined,
        }}
      />
      {!valid ? (
        <ErrorState code="not_found" />
      ) : (
        <RemoteView state={state} skeleton={<ReaderSkeleton />}>
          {(article) => <Reader article={article} lang={lang} />}
        </RemoteView>
      )}
    </Screen>
  );
}

function ReaderSkeleton() {
  const styles = useStyles();
  return (
    <View style={styles.stack}>
      <Skeleton width="40%" height={12} />
      <Skeleton width="90%" height={34} />
      <Skeleton width="70%" height={34} />
      <Skeleton height={180} style={styles.skeletonArt} />
      <SkeletonCard lines={6} />
    </View>
  );
}

function Reader({ article, lang }: { article: Article; lang: Lang }) {
  const { t } = useSettings();
  const styles = useStyles();
  const list = useArticles(lang);
  const labels = list.data?.labels;
  const meta = useArticleMeta(article, labels?.readTime ?? 'min');
  const date = article.date ? new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(article.date)) : null;
  // Guides repeat their FAQ inside the text: list only the questions the text does not already have.
  const faq = useMemo(() => {
    const inText = new Set(article.blocks.map((b) => ('text' in b ? b.text.trim() : '')));
    return article.faq.filter((q) => !inText.has(q.question.trim()));
  }, [article]);
  const others = otherAreas(list.data, article);

  return (
    <>
      <Appear style={styles.hero}>
        {meta ? <AppText variant="eyebrow">{meta}</AppText> : null}
        <HeaderTitleAnchor title={article.title}>
          <AppText variant="display">{article.title}</AppText>
        </HeaderTitleAnchor>
        {article.summary ? (
          <AppText muted style={styles.lead}>
            {article.summary}
          </AppText>
        ) : null}
        {date ? (
          <View style={styles.dateRow}>
            <Icon name="calendar-outline" size={14} />
            <AppText variant="caption">{article.kind === 'blog' ? t('library.articles.published', { date }) : t('library.articles.updated', { date })}</AppText>
          </View>
        ) : null}
      </Appear>

      <HeroArt article={article} contextLabel={article.context ? labels?.contexts[article.context] : undefined} />

      <Appear index={1}>
        <Blocks blocks={article.blocks} />
      </Appear>

      <Modules article={article} />

      {faq.length ? (
        <View style={styles.stack}>
          <SectionHeader title={t('library.articles.faq')} />
          <Faq items={faq} />
        </View>
      ) : null}

      {others.length && labels ? (
        <View style={styles.stack}>
          <SectionHeader title={t('library.articles.otherAreas')} />
          <View style={styles.chips}>
            {others.map((o) => (
              <Chip key={o.slug} label={(o.context && labels.contexts[o.context]) || o.category || o.title} selected={false} onPress={() => router.push(articleHref(o))} />
            ))}
          </View>
        </View>
      ) : null}

      {article.cta ? (
        <Panel tone="feature" style={styles.cta}>
          <AppText variant="heading">{article.cta.title}</AppText>
          <AppText muted>{article.cta.text}</AppText>
          <Button icon="sparkles-outline" label={article.cta.button} onPress={() => router.push('/reading/new' as Href)} />
        </Panel>
      ) : null}
    </>
  );
}

function HeroArt({ article, contextLabel }: { article: Article; contextLabel?: string }) {
  const styles = useStyles();
  const { t } = useSettings();
  const { card } = useContent();
  const cardKey = useCardKey(article.cardId);
  if (article.kind === 'card' && cardKey && article.cardId != null) {
    const info = card(article.cardId);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={info?.name}
        onPress={() => {
          haptics.tap();
          router.push(`/card/${article.cardId}` as Href);
        }}
        style={({ pressed }) => [styles.cardHero, pressed && styles.pressed]}
      >
        <CardImage cardKey={cardKey} width={150} />
        <View style={styles.cardHeroText}>
          {contextLabel ? <Badge label={contextLabel} tone="premium" /> : null}
          <AppText variant="heading">{info?.name}</AppText>
          {info ? (
            <AppText variant="small" muted>
              {info.keywords.upright.slice(0, 3).join(' · ')}
            </AppText>
          ) : null}
          <View style={styles.dateRow}>
            <AppText variant="smallStrong" accent>
              {t('ui.readMore')}
            </AppText>
            <Icon name="chevron-forward" size={14} />
          </View>
        </View>
      </Pressable>
    );
  }
  if (article.image) {
    return <Image source={{ uri: article.image }} accessible={false} contentFit="cover" transition={250} style={styles.heroImage} />;
  }
  const related = (article.cards ?? []).map((id) => ({ id, info: card(id) })).filter((c) => c.info);
  if (!related.length) return null;
  return (
    <View style={styles.stack}>
      <AppText variant="eyebrow">{t('library.articles.cardsInArticle')}</AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
        {related.map(({ id, info }) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={info!.name}
            onPress={() => {
              haptics.tap();
              router.push(`/card/${id}` as Href);
            }}
            style={({ pressed }) => [styles.relatedCard, pressed && styles.pressed]}
          >
            <CardImage cardKey={info!.key} width={84} />
            <AppText variant="caption" center numberOfLines={2}>
              {info!.name}
            </AppText>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function Modules({ article }: { article: Article }) {
  const styles = useStyles();
  const { card } = useContent();
  const m = article.modules;
  if (!m) return null;
  return (
    <>
      {m.reflectionQuestions ? (
        <Panel tone="accent">
          <AppText variant="heading">{m.reflectionQuestions.title}</AppText>
          {m.reflectionQuestions.items.map((q, i) => (
            <View key={i} style={styles.numbered}>
              <View style={styles.number}>
                <AppText variant="smallStrong" accent>
                  {i + 1}
                </AppText>
              </View>
              <AppText italic style={styles.flex}>
                {q}
              </AppText>
            </View>
          ))}
        </Panel>
      ) : null}
      {[m.notMeanings, m.lifeSituations].map((mod, k) =>
        mod ? (
          <Panel key={k}>
            <AppText variant="heading">{mod.title}</AppText>
            {mod.items.map((item, i) => (
              <View key={i} style={styles.numbered}>
                <Icon name={k === 0 ? 'close-circle-outline' : 'leaf-outline'} size={18} />
                <AppText style={styles.flex}>{item}</AppText>
              </View>
            ))}
          </Panel>
        ) : null,
      )}
      {m.combinations ? (
        <View style={styles.stack}>
          <SectionHeader title={m.combinations.title} />
          {m.combinations.items.map((c) => {
            const info = card(c.cardId);
            return (
              <Panel key={c.cardId} dense onPress={() => router.push(`/card/${c.cardId}` as Href)} accessibilityLabel={`${c.cardName}. ${c.description}`}>
                <View style={styles.combo}>
                  {info ? <CardImage cardKey={info.key} width={46} /> : null}
                  <View style={styles.flex}>
                    <AppText variant="bodyStrong">{c.cardName}</AppText>
                    <AppText variant="small" muted>
                      {c.description}
                    </AppText>
                  </View>
                </View>
              </Panel>
            );
          })}
        </View>
      ) : null}
    </>
  );
}

const useStyles = makeStyles((c) => ({
  hero: { gap: space.sm },
  lead: { fontSize: 18, lineHeight: 28 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  stack: { gap: space.md },
  skeletonArt: { borderRadius: radius.card },
  cardHero: {
    flexDirection: 'row',
    gap: space.lg,
    alignItems: 'center',
    padding: space.lg,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.lineStrong,
    backgroundColor: c.accentSoft,
  },
  cardHeroText: { flex: 1, gap: space.sm },
  heroImage: { width: '100%', aspectRatio: 1.91, borderRadius: radius.card, backgroundColor: c.surfaceSunken },
  rail: { gap: space.md, paddingRight: space.lg },
  relatedCard: { width: 90, gap: space.xs, alignItems: 'center' },
  pressed: { opacity: 0.8 },
  numbered: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  number: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  combo: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  cta: { marginTop: space.md },
}));
