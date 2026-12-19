import { LinearGradient } from 'expo-linear-gradient';
import { BottomTabBarHeightContext } from 'expo-router/tabs';
import { useContext, type ReactElement, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, View, type ListRenderItemInfo, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LargeTitleProvider, useLargeTitleScroll } from './LargeTitle';
import { makeStyles, useTheme } from './ThemeProvider';
import { MAX_WIDTH, space, WIDE_WIDTH } from './theme';

export { MAX_WIDTH, WIDE_WIDTH };

export interface ScreenProps {
  children: ReactNode;
  /** Scrolls by default; the card ritual lays out its own stage. */
  scroll?: boolean;
  /** Below a native header: no top inset, no aura. */
  underHeader?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  footer?: ReactNode;
  /** Pull to refresh. */
  onRefresh?: () => void;
  refreshing?: boolean;
  /** Wider column on tablets (two-column layouts); phones are unaffected. */
  wide?: boolean;
  /** Pinned above the scrolling content (e.g. a segmented control). */
  header?: ReactNode;
}

/** A screen on the night (or ivory) canvas with a faint gold aura at the top (the website's scene). */
export function Screen({ children, scroll = true, underHeader, contentStyle, footer, onRefresh, refreshing = false, wide, header }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  const { colors } = useTheme();
  // Scroll position for the large title → header title hand-over (LargeTitle.tsx).
  const { value: largeTitle, onScroll, setHost } = useLargeTitleScroll();
  // Inside a tab: the (translucent on iOS) tab bar covers the bottom; else the home indicator.
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const tabBar = Platform.OS === 'ios' ? tabBarHeight : tabBarHeight === undefined ? undefined : 0;
  const bottom = tabBar ?? insets.bottom;
  const padTop = underHeader || header ? space.lg : insets.top + space.lg;
  const column = [styles.content, { maxWidth: wide ? WIDE_WIDTH : MAX_WIDTH }];
  const body = scroll ? (
    <Animated.ScrollView
      ref={setHost}
      onScroll={onScroll}
      scrollEventThrottle={16}
      contentContainerStyle={[column, { paddingTop: padTop, paddingBottom: space.xxxl + (footer ? 0 : bottom) }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentInsetAdjustmentBehavior="never"
      scrollIndicatorInsets={{ bottom: tabBar ?? 0 }}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} colors={[colors.accent]} progressBackgroundColor={colors.surfaceFloat} />
        ) : undefined
      }
    >
      <LargeTitleProvider value={largeTitle}>{children}</LargeTitleProvider>
    </Animated.ScrollView>
  ) : (
    <View style={[column, styles.fill, { paddingTop: padTop, paddingBottom: tabBar ?? 0 }, contentStyle]}>{children}</View>
  );
  return (
    <View style={styles.root}>
      {underHeader ? null : <LinearGradient pointerEvents="none" colors={colors.aura} locations={[0, 0.45, 1]} style={styles.aura} />}
      {header ? <View style={[styles.header, { paddingTop: underHeader ? 0 : insets.top }]}>{header}</View> : null}
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
        {footer ? <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.sm) }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </View>
  );
}

export interface ScreenListProps<T> extends Omit<ScreenProps, 'children' | 'scroll' | 'header'> {
  data: readonly T[];
  renderItem: (item: T, index: number) => ReactElement;
  keyExtractor: (item: T, index: number) => string;
  /** Everything above the list (title, search, filters); scrolls with it. */
  top?: ReactNode;
  /** Below the list (links, notes). */
  bottomContent?: ReactNode;
  /** Shown instead of the rows when `data` is empty. */
  empty?: ReactNode;
  /** Items per row (tablets). */
  columns?: number;
  /** Space between rows (default space.sm). */
  rowGap?: number;
}

/**
 * Screen whose body is a long list (lexicon, journal, articles, archives): the same canvas,
 * column, insets, pull to refresh and large-title hand-over as Screen, but the rows are
 * virtualized (only those near the viewport are mounted), so 78 cards or hundreds of readings
 * cost what a screenful costs.
 */
export function ScreenList<T>({ data, renderItem, keyExtractor, top, bottomContent, empty, columns = 1, rowGap = space.sm, underHeader, contentStyle, footer, onRefresh, refreshing = false, wide }: ScreenListProps<T>) {
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  const { colors } = useTheme();
  const { value: largeTitle, onScroll, setHost } = useLargeTitleScroll();
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const tabBar = Platform.OS === 'ios' ? tabBarHeight : tabBarHeight === undefined ? undefined : 0;
  const bottom = tabBar ?? insets.bottom;
  const padTop = underHeader ? space.lg : insets.top + space.lg;
  const column = [styles.listContent, { maxWidth: wide ? WIDE_WIDTH : MAX_WIDTH }];
  return (
    <View style={styles.root}>
      {underHeader ? null : <LinearGradient pointerEvents="none" colors={colors.aura} locations={[0, 0.45, 1]} style={styles.aura} />}
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <LargeTitleProvider value={largeTitle}>
          {/* The list's viewport, measured for the large title (a FlatList cannot measure itself). */}
          <View ref={setHost} style={styles.fill} collapsable={false}>
            <Animated.FlatList
              data={data as T[]}
              key={columns}
              numColumns={columns}
              keyExtractor={keyExtractor}
              renderItem={({ item, index }: ListRenderItemInfo<T>) => (columns > 1 ? <View style={styles.cell}>{renderItem(item, index)}</View> : renderItem(item, index))}
              columnWrapperStyle={columns > 1 ? { gap: rowGap } : undefined}
              ItemSeparatorComponent={() => <View style={{ height: rowGap }} />}
              ListHeaderComponent={top ? <View style={styles.listTop}>{top}</View> : undefined}
              ListFooterComponent={bottomContent ? <View style={styles.listBottom}>{bottomContent}</View> : undefined}
              ListEmptyComponent={empty ? <View>{empty}</View> : undefined}
              onScroll={onScroll}
              scrollEventThrottle={16}
              contentContainerStyle={[column, { paddingTop: padTop, paddingBottom: space.xxxl + (footer ? 0 : bottom) }, contentStyle]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentInsetAdjustmentBehavior="never"
              scrollIndicatorInsets={{ bottom: tabBar ?? 0 }}
              initialNumToRender={10}
              maxToRenderPerBatch={8}
              windowSize={7}
              removeClippedSubviews={Platform.OS === 'android'}
              refreshControl={
                onRefresh ? (
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} colors={[colors.accent]} progressBackgroundColor={colors.surfaceFloat} />
                ) : undefined
              }
            />
          </View>
        </LargeTitleProvider>
        {footer ? <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.sm) }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  fill: { flex: 1 },
  aura: { position: 'absolute', top: 0, left: 0, right: 0, height: 380 },
  header: { zIndex: 2 },
  content: { paddingHorizontal: space.xl - 4, gap: space.lg, width: '100%', alignSelf: 'center' },
  footer: { borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.surface },
  listContent: { paddingHorizontal: space.xl - 4, width: '100%', alignSelf: 'center' },
  listTop: { gap: space.lg, marginBottom: space.lg },
  listBottom: { gap: space.lg, marginTop: space.lg },
  cell: { flex: 1 },
}));
