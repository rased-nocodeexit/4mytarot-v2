import { useNavigation } from 'expo-router';
import { createContext, useCallback, type ComponentRef, useContext, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useWindowDimensions, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { useTheme } from './ThemeProvider';
import { fonts } from './theme';

/**
 * Large title → header title, the iOS large-title pattern for pushed screens.
 *
 * A pushed screen shows its title once, large, at the top of its content (PageTitle, a hero,
 * the title of a document). The native header keeps its back button but its own title stays
 * invisible while that large title is on screen and fades in once it has scrolled away
 * underneath the header. Reduced motion: the title switches without the cross-fade.
 *
 * Wiring: the scrolling container (Screen, or a screen's own Animated.ScrollView via
 * `useLargeTitleScroll`) provides the scroll position; `HeaderTitleAnchor` wraps the large
 * title, measures where it ends and hands the native header a title that follows the scroll.
 * Without a provider (or before the anchor has mounted, e.g. while loading) the header shows
 * its normal title.
 */
/** Anything that can say where it is on screen (a View or a ScrollView). */
export interface Measurable {
  measureInWindow: ComponentRef<typeof View>['measureInWindow'];
}

export interface LargeTitleScroll {
  scrollY: SharedValue<number>;
  /** Top of the scroll view in window coordinates (to measure the anchor against); false while it is not mounted. */
  measureHost: (done: (top: number) => void) => boolean;
}

const LargeTitleContext = createContext<LargeTitleScroll | null>(null);

export function LargeTitleProvider({ value, children }: { value: LargeTitleScroll; children: ReactNode }) {
  return <LargeTitleContext.Provider value={value}>{children}</LargeTitleContext.Provider>;
}

/** Scroll state for a screen's own scroll view: pass `onScroll` (and `scrollEventThrottle={16}`) to an Animated.ScrollView / FlatList and wrap its content in `LargeTitleProvider`. */
export function useLargeTitleScroll() {
  const scrollY = useSharedValue(0);
  const host = useRef<Measurable | null>(null);
  /** Ref callback for the scroll view. */
  const setHost = useCallback((node: Measurable | null) => {
    host.current = node;
  }, []);
  const measureHost = useCallback((done: (top: number) => void) => {
    const node = host.current;
    if (!node) return false;
    node.measureInWindow((_x, y) => done(y));
    return true;
  }, []);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });
  const value = useMemo<LargeTitleScroll>(() => ({ scrollY, measureHost }), [scrollY, measureHost]);
  return { value, onScroll, setHost };
}

/** Header title that is hidden until the large title has scrolled under the header. */
export function FadingHeaderTitle({ title, scrollY, threshold }: { title: string; scrollY: SharedValue<number>; threshold: SharedValue<number> }) {
  const { colors, reduceMotion } = useTheme();
  const { width } = useWindowDimensions();
  const style = useAnimatedStyle(() => {
    // Not measured yet: hidden (the large title is at the top when a screen opens).
    if (threshold.value <= 0) return { opacity: 0 };
    if (reduceMotion) return { opacity: scrollY.value >= threshold.value ? 1 : 0 };
    // Fades in over the last 28 points before the large title disappears under the header,
    // and moves up a little, like the iOS large title handing over to the inline one.
    const progress = interpolate(scrollY.value, [threshold.value - 28, threshold.value], [0, 1], 'clamp');
    return { opacity: progress, transform: [{ translateY: (1 - progress) * 6 }] };
  });
  return (
    <Animated.Text
      numberOfLines={1}
      maxFontSizeMultiplier={1.3}
      // The page shows the same title as a heading; screen readers read that one.
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ fontFamily: fonts.display, fontSize: 21, color: colors.ink, maxWidth: width - 136 }, style]}
    >
      {title}
    </Animated.Text>
  );
}

/**
 * Wraps the large title of a pushed screen (see the module comment). `title` is what the
 * header shows once the large title has scrolled away (usually the same text, shortened).
 */
export function HeaderTitleAnchor({ title, children, style }: { title: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const scroll = useContext(LargeTitleContext);
  const navigation = useNavigation();
  const threshold = useSharedValue(0);
  const ref = useRef<ComponentRef<typeof View>>(null);

  useLayoutEffect(() => {
    if (!scroll) return;
    const { scrollY } = scroll;
    navigation.setOptions({ headerTitle: () => <FadingHeaderTitle title={title} scrollY={scrollY} threshold={threshold} /> });
  }, [navigation, scroll, threshold, title]);

  // Gone (e.g. replaced by an error state): the header shows its normal title again.
  useLayoutEffect(() => {
    if (!scroll) return;
    return () => navigation.setOptions({ headerTitle: undefined });
  }, [navigation, scroll]);

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (!scroll) return;
      const { y, height } = event.nativeEvent.layout;
      // Rough value at once (the title is near the top of the content), exact one after measuring.
      threshold.set(Math.max(1, y + height));
      const node = ref.current;
      if (!node) return;
      scroll.measureHost((top) => {
        node.measureInWindow((_x, ny, _w, nh) => {
          if (nh > 0) threshold.set(Math.max(1, ny + nh - top + scroll.scrollY.get()));
        });
      });
    },
    [scroll, threshold],
  );

  return (
    <View ref={ref} onLayout={onLayout} style={style} collapsable={false}>
      {children}
    </View>
  );
}
