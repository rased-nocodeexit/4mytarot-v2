import { Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { LegalDoc, LegalPageId } from '@/api/libraryTypes';
import { Blocks } from '@/features/blocks/Blocks';
import { useLegal } from '@/features/library/hooks';
import { LEGAL_PAGE_IDS, legalTitleKey } from '@/features/library/legal';
import { haptics } from '@/lib/haptics';
import { useSettings } from '@/state/settings';
import { Icon } from '@/ui/Icon';
import { HeaderTitleAnchor, LargeTitleProvider, useLargeTitleScroll } from '@/ui/LargeTitle';
import { Animate, Appear } from '@/ui/motion';
import { RemoteView } from '@/ui/RemoteView';
import { MAX_WIDTH } from '@/ui/Screen';
import { ErrorState, SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

/** A legal page rendered natively (same text as 4mytarot.com), with a table of contents that jumps. */
export default function LegalScreen() {
  const { page } = useLocalSearchParams<{ page: string }>();
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const valid = (LEGAL_PAGE_IDS as readonly string[]).includes(page ?? '');
  const id = (valid ? page : 'privacy') as LegalPageId;
  const state = useLegal(lang, id);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { value: largeTitle, onScroll, setHost } = useLargeTitleScroll();
  const offsets = useRef<Record<string, number>>({});
  const title = valid ? t(legalTitleKey(id)) : '';

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ title: state.data?.title ?? title }} />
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

function Document({ doc, onSectionLayout, onJump }: { doc: LegalDoc; onSectionLayout: (id: string, y: number) => void; onJump: (id: string) => void }) {
  const styles = useStyles();
  const { t } = useSettings();
  const [tocOpen, setTocOpen] = useState(false);
  const titled = doc.sections.filter((s) => s.title);
  return (
    <>
      <Appear style={styles.head}>
        <HeaderTitleAnchor title={doc.title}>
          <AppText variant="display">{doc.title}</AppText>
        </HeaderTitleAnchor>
        {doc.asOf ? <AppText variant="caption">{doc.asOf}</AppText> : null}
        {doc.intro ? (
          <AppText muted style={styles.intro}>
            {doc.intro}
          </AppText>
        ) : null}
      </Appear>

      {titled.length > 2 ? (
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
          {s.title ? <AppText variant="heading">{s.title}</AppText> : null}
          <Blocks blocks={s.blocks} dense />
        </View>
      ))}
    </>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  content: { paddingHorizontal: space.xl - 4, paddingTop: space.lg, gap: space.xl, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  head: { gap: space.sm },
  intro: { fontSize: 17, lineHeight: 27 },
  toc: { borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, overflow: 'hidden' },
  tocHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: HIT + 4, paddingHorizontal: space.lg },
  tocItem: { minHeight: HIT, justifyContent: 'center', paddingHorizontal: space.lg, borderTopWidth: 1, borderTopColor: c.line },
  tocText: { color: c.link },
  flex: { flex: 1 },
  section: { gap: space.md },
  pressed: { opacity: 0.7 },
}));
