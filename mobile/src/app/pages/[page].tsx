import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { AppPageDoc } from '@/api/libraryTypes';
import { Blocks } from '@/features/blocks/Blocks';
import { Faq } from '@/features/lifePath/Faq';
import { usePage } from '@/features/library/hooks';
import { isAppPageId, pageTitleKey } from '@/features/library/pages';
import { haptics } from '@/lib/haptics';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { HeaderTitleAnchor, LargeTitleProvider, useLargeTitleScroll } from '@/ui/LargeTitle';
import { Animate, Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { RemoteView } from '@/ui/RemoteView';
import { MAX_WIDTH } from '@/ui/Screen';
import { ErrorState, SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

/**
 * About, FAQ and "Why 4mytarot" (routes /pages/about, /pages/faq, /pages/why-us): the website's
 * pages rendered natively (GET /api/app/v1/pages/{lang}/{page}), with a table of contents that
 * jumps, the FAQ as accordions and the page's closing call to action.
 */
export default function PageScreen() {
  const { page } = useLocalSearchParams<{ page: string }>();
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const valid = isAppPageId(page);
  const id = valid ? page : 'about';
  const state = usePage(lang, id);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { value: largeTitle, onScroll, setHost } = useLargeTitleScroll();
  const offsets = useRef<Record<string, number>>({});

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ title: state.data?.title ?? (valid ? t(pageTitleKey(id)) : '') }} />
      <Animated.ScrollView
        ref={(node: ComponentRef<typeof ScrollView> | null) => {
          scroll.current = node;
          setHost(node);
        }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.content, { paddingBottom: space.xxxl + insets.bottom }]}
        refreshControl={<RefreshControl refreshing={state.refreshing && state.status === 'ready'} onRefresh={state.reload} tintColor={colors.accent} colors={[colors.accent]} />}
      >
        <LargeTitleProvider value={largeTitle}>
          {!valid ? (
            <ErrorState code="not_found" />
          ) : (
            <RemoteView state={state} skeleton={<SkeletonList count={4} lines={4} />}>
              {(doc) => (
                <Document
                  doc={doc}
                  onSectionLayout={(sid, y) => {
                    offsets.current[sid] = y;
                  }}
                  onJump={(sid) => {
                    haptics.select();
                    scroll.current?.scrollTo({ y: Math.max(0, (offsets.current[sid] ?? 0) - space.md), animated: true });
                  }}
                />
              )}
            </RemoteView>
          )}
        </LargeTitleProvider>
      </Animated.ScrollView>
    </View>
  );
}

function Document({ doc, onSectionLayout, onJump }: { doc: AppPageDoc; onSectionLayout: (id: string, y: number) => void; onJump: (id: string) => void }) {
  const styles = useStyles();
  const { t } = useSettings();
  const [tocOpen, setTocOpen] = useState(false);
  const titled = doc.sections.filter((s) => s.title);
  return (
    <>
      <Appear style={styles.head}>
        {doc.eyebrow ? <AppText variant="eyebrow">{doc.eyebrow}</AppText> : null}
        <HeaderTitleAnchor title={doc.title}>
          <AppText variant="display">{doc.title}</AppText>
        </HeaderTitleAnchor>
        {doc.intro
          ? doc.intro
              .split(/\n{2,}/)
              .filter((p) => p.trim())
              .map((p, i) => (
                <AppText key={i} muted={i === 0} style={i === 0 ? styles.intro : styles.clarification}>
                  {p.trim()}
                </AppText>
              ))
          : null}
      </Appear>

      {titled.length > 3 ? (
        <Animate style={styles.toc}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: tocOpen }}
            accessibilityLabel={t('library.legal.toc')}
            onPress={() => {
              haptics.select();
              setTocOpen((o) => !o);
            }}
            style={({ pressed }) => [styles.tocHead, pressed && styles.pressed]}
          >
            <Icon name="list-outline" size={18} />
            <AppText variant="bodyStrong" style={styles.flex}>
              {t('library.legal.toc')}
            </AppText>
            <Icon name={tocOpen ? 'chevron-up' : 'chevron-down'} size={18} />
          </Pressable>
          {tocOpen
            ? titled.map((s) => (
                <Pressable
                  key={s.id}
                  accessibilityRole="link"
                  accessibilityLabel={t('library.legal.jump', { section: s.title ?? '' })}
                  onPress={() => onJump(s.id)}
                  style={({ pressed }) => [styles.tocItem, pressed && styles.pressed]}
                >
                  <AppText variant="small" style={styles.tocText}>
                    {s.title}
                  </AppText>
                </Pressable>
              ))
            : null}
        </Animate>
      ) : null}

      {doc.sections.map((s) => (
        <View key={s.id} style={styles.section} onLayout={(e) => onSectionLayout(s.id, e.nativeEvent.layout.y)}>
          {s.eyebrow ? <AppText variant="eyebrow">{s.eyebrow}</AppText> : null}
          {s.title ? (
            <AppText variant="heading" accessibilityRole="header">
              {s.title}
            </AppText>
          ) : null}
          {s.blocks.length ? <Blocks blocks={s.blocks} dense /> : null}
          {s.faq?.length ? <Faq items={s.faq} /> : null}
        </View>
      ))}

      {doc.cta ? (
        <Panel tone="feature" style={styles.cta}>
          <AppText variant="title" center>
            {doc.cta.title}
          </AppText>
          <AppText muted center>
            {doc.cta.text}
          </AppText>
          {doc.page === 'faq' ? (
            <>
              <Button icon="mail-outline" label={t('extras.pages.contact')} onPress={() => router.push('/contact' as Href)} />
              <Button kind="secondary" icon="sparkles" label={t('extras.pages.tryFree')} onPress={() => router.push('/reading/new' as Href)} />
            </>
          ) : (
            <>
              <Button icon="sparkles" label={t('extras.pages.tryNow')} onPress={() => router.push('/reading/new' as Href)} />
              <Button kind="secondary" icon="diamond-outline" label={t('extras.pages.seePremium')} onPress={() => router.push('/paywall' as Href)} />
            </>
          )}
        </Panel>
      ) : null}
    </>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  content: { paddingHorizontal: space.xl - 4, paddingTop: space.lg, gap: space.xl, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  head: { gap: space.sm },
  intro: { fontSize: 17, lineHeight: 27 },
  clarification: { borderLeftWidth: 2, borderLeftColor: c.accent, paddingLeft: space.md },
  toc: { borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, overflow: 'hidden' },
  tocHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: HIT + 4, paddingHorizontal: space.lg },
  tocItem: { minHeight: HIT, justifyContent: 'center', paddingHorizontal: space.lg, borderTopWidth: 1, borderTopColor: c.line },
  tocText: { color: c.link },
  flex: { flex: 1 },
  section: { gap: space.md },
  pressed: { opacity: 0.7 },
  cta: { alignItems: 'stretch', gap: space.md },
}));
