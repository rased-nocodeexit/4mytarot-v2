import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import type { ArticleItem } from '@/api/libraryTypes';
import { haptics } from '@/lib/haptics';
import { useContent } from '@/state/content';
import { Icon } from '@/ui/Icon';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

export const articleHref = (item: Pick<ArticleItem, 'kind' | 'slug'>) => `/articles/${item.kind}/${encodeURIComponent(item.slug)}` as Href;

/** Local card face for a card id (bundled images: instant and offline), else null. */
export function useCardKey(cardId: number | null | undefined): string | null {
  const { card } = useContent();
  return cardId == null ? null : (card(cardId)?.key ?? null);
}

/** Meta line: category · reading time. */
export function useArticleMeta(item: ArticleItem, readTime: string): string {
  const parts = [item.category, item.readMinutes ? `${item.readMinutes} ${readTime}` : null].filter(Boolean);
  return parts.join(' · ');
}

/** A row of the directory: art on the left (card, image or the guide's card fan), title, summary, meta. */
export function ArticleRow({ item, readTime }: { item: ArticleItem; readTime: string }) {
  const styles = useStyles();
  const meta = useArticleMeta(item, readTime);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[item.title, meta].filter(Boolean).join('. ')}
      onPress={() => {
        haptics.tap();
        router.push(articleHref(item));
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <ArticleArt item={item} width={64} />
      <View style={styles.body}>
        {meta ? (
          <AppText variant="eyebrow" numberOfLines={1}>
            {meta}
          </AppText>
        ) : null}
        <AppText variant="subheading" numberOfLines={3}>
          {item.title}
        </AppText>
        {item.summary ? (
          <AppText variant="small" muted numberOfLines={2}>
            {item.summary}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

/** A large tile for horizontal rails (featured card articles, blog). */
export function ArticleTile({ item, readTime, width = 200 }: { item: ArticleItem; readTime: string; width?: number }) {
  const styles = useStyles();
  const meta = useArticleMeta(item, readTime);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[item.title, meta].filter(Boolean).join('. ')}
      onPress={() => {
        haptics.tap();
        router.push(articleHref(item));
      }}
      style={({ pressed }) => [styles.tile, { width }, pressed && styles.pressed]}
    >
      <View style={[styles.tileArt, item.kind === 'card' && styles.tileArtCard]}>
        <ArticleArt item={item} width={item.kind === 'card' ? Math.round(width * 0.42) : width - 2} wide={item.kind !== 'card'} />
      </View>
      <View style={styles.tileBody}>
        {meta ? (
          <AppText variant="eyebrow" numberOfLines={1}>
            {meta}
          </AppText>
        ) : null}
        <AppText variant="bodyStrong" numberOfLines={3}>
          {item.title}
        </AppText>
      </View>
    </Pressable>
  );
}

/** The article's picture: the card face, the blog image, or a small fan of the guide's cards. */
export function ArticleArt({ item, width, wide }: { item: ArticleItem; width: number; wide?: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const cardKey = useCardKey(item.cardId);
  const { card } = useContent();
  if (item.kind === 'card' && cardKey) return <CardImage cardKey={cardKey} width={width} />;
  if (item.image) {
    return (
      <Image
        source={{ uri: item.image }}
        accessible={false}
        contentFit="cover"
        transition={200}
        style={[styles.image, wide ? { width, height: Math.round(width * 0.56) } : { width, height: Math.round(width * 1.25) }]}
      />
    );
  }
  const fan = (item.cards ?? []).slice(0, 3).map((id) => card(id)?.key).filter((k): k is string => !!k);
  const h = wide ? Math.round(width * 0.56) : Math.round(width * 1.25);
  return (
    <View style={[styles.fanBox, { width, height: h }]} accessible={false}>
      {fan.length ? (
        fan.map((key, i) => {
          const w = Math.round(Math.min(width * (wide ? 0.22 : 0.5), h * 0.6));
          const offset = (i - (fan.length - 1) / 2) * w * 0.55;
          return (
            <View key={key} style={[styles.fanCard, { transform: [{ translateX: offset }, { rotate: `${(i - (fan.length - 1) / 2) * 9}deg` }] }]}>
              <CardImage cardKey={key} width={w} />
            </View>
          );
        })
      ) : (
        <Icon name="book-outline" size={26} color={colors.accent} />
      )}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  row: {
    flexDirection: 'row',
    gap: space.lg,
    padding: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
    alignItems: 'flex-start',
  },
  body: { flex: 1, gap: space.xs },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  image: { borderRadius: radius.sm, backgroundColor: c.surfaceSunken },
  fanBox: { borderRadius: radius.sm, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  fanCard: { position: 'absolute' },
  tile: { borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, overflow: 'hidden' },
  tileArt: { alignItems: 'center', justifyContent: 'center', minHeight: 110, backgroundColor: c.accentSoft },
  tileArtCard: { paddingVertical: space.md },
  tileBody: { padding: space.md, gap: space.xs },
}));
