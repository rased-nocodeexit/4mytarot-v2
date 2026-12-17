import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import type { AppBlock, AppLink } from '@/api/blocks';
import { hrefForTarget } from '@/lib/appLinks';
import { splitLinks } from '@/lib/blocks';
import { openExternal } from '@/lib/external';
import { haptics } from '@/lib/haptics';
import { useT } from '@/state/settings';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { fonts, radius, space } from '@/ui/theme';

/** Follows a link: the app's own screen when there is one, else the website in the browser. */
export function followLink(link: AppLink) {
  haptics.tap();
  const href = hrefForTarget(link.app);
  if (href) router.push(href as Href);
  else void openExternal(link.url);
}

/**
 * Native reader for long-form blocks (articles, essays, legal pages): serif headings, calm body
 * text, lists, quotes, images and definition lists; in-text links open app screens.
 */
export function Blocks({ blocks, dense }: { blocks: readonly AppBlock[]; dense?: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.wrap, dense && styles.dense]}>
      {blocks.map((block, i) => (
        <Block key={i} block={block} first={i === 0} />
      ))}
    </View>
  );
}

function Block({ block, first }: { block: AppBlock; first: boolean }) {
  const styles = useStyles();
  switch (block.type) {
    case 'heading':
      return (
        <AppText variant={block.level === 2 ? 'heading' : 'subheading'} style={!first && (block.level === 2 ? styles.h2 : styles.h3)}>
          <Linked text={block.text} links={block.links} />
        </AppText>
      );
    case 'paragraph':
      return (
        <AppText style={styles.paragraph}>
          <Linked text={block.text} links={block.links} />
        </AppText>
      );
    case 'quote':
      return (
        <View style={styles.quote}>
          <AppText italic style={styles.quoteText}>
            <Linked text={block.text} links={block.links} />
          </AppText>
        </View>
      );
    case 'list':
      return <List block={block} />;
    case 'image':
      return <BlockImage url={block.url} alt={block.alt} />;
    case 'definitions':
      return (
        <View style={styles.definitions}>
          {block.items.map((item, i) => (
            <View key={i} style={styles.definition}>
              <AppText variant="bodyStrong">{item.term}</AppText>
              <AppText variant="small" muted>
                {item.text}
              </AppText>
            </View>
          ))}
        </View>
      );
    default:
      return null;
  }
}

function List({ block }: { block: Extract<AppBlock, { type: 'list' }> }) {
  const styles = useStyles();
  const used = new Set<AppLink>();
  return (
    <View style={styles.list} accessibilityRole="list">
      {block.items.map((item, i) => (
        <View key={i} style={styles.item}>
          <AppText style={styles.marker} importantForAccessibility="no">
            {block.ordered ? `${i + 1}.` : '•'}
          </AppText>
          <AppText style={styles.itemText}>
            <Linked text={item} links={block.links} used={used} />
          </AppText>
        </View>
      ))}
    </View>
  );
}

/** Text with its links underlined and tappable (nested Text, so it wraps naturally). */
function Linked({ text, links, used }: { text: string; links?: AppLink[]; used?: Set<AppLink> }) {
  const styles = useStyles();
  const t = useT();
  const runs = splitLinks(text, links, used);
  return (
    <>
      {runs.map((run, i) =>
        run.link ? (
          <Text
            key={i}
            accessibilityRole="link"
            accessibilityHint={hrefForTarget(run.link.app) ? undefined : t('ui.externalHint')}
            onPress={() => followLink(run.link!)}
            style={styles.link}
            suppressHighlighting={false}
          >
            {run.text}
          </Text>
        ) : (
          <Text key={i}>{run.text}</Text>
        ),
      )}
    </>
  );
}

function BlockImage({ url, alt }: { url: string; alt: string }) {
  const styles = useStyles();
  const [ratio, setRatio] = useState(16 / 9);
  return (
    <View style={styles.figure}>
      <Image
        source={{ uri: url }}
        accessibilityLabel={alt || undefined}
        accessible={!!alt}
        contentFit="cover"
        transition={200}
        onLoad={(e) => e.source.width && e.source.height && setRatio(e.source.width / e.source.height)}
        style={[styles.image, { aspectRatio: ratio }]}
      />
      {alt ? <AppText variant="caption">{alt}</AppText> : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: { gap: space.md },
  dense: { gap: space.sm },
  h2: { marginTop: space.lg },
  h3: { marginTop: space.sm },
  paragraph: { fontSize: 17, lineHeight: 27 },
  link: { color: c.link, textDecorationLine: 'underline', textDecorationColor: c.lineStrong },
  quote: { borderLeftWidth: 2, borderLeftColor: c.accent, paddingLeft: space.lg, paddingVertical: space.xs },
  quoteText: { fontFamily: fonts.displayItalic, fontSize: 21, lineHeight: 29 },
  list: { gap: space.sm },
  item: { flexDirection: 'row', gap: space.sm },
  marker: { color: c.accent, minWidth: 18, fontSize: 17, lineHeight: 27 },
  itemText: { flex: 1, fontSize: 17, lineHeight: 27 },
  figure: { gap: space.xs, marginVertical: space.xs },
  image: { width: '100%', borderRadius: radius.control, backgroundColor: c.surfaceSunken },
  definitions: { gap: space.md },
  definition: { gap: 2, paddingLeft: space.md, borderLeftWidth: 1, borderLeftColor: c.line },
}));
