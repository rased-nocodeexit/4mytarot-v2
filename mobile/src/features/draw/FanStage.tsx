import { useEffect } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import Animated, {
  FadeInDown,
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';

import type { DeckCard } from '@/lib/draw';
import { haptics } from '@/lib/haptics';
import { useT } from '@/state/settings';
import { MAX_WIDTH } from '@/ui/Screen';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { CARD_ASPECT, space } from '@/ui/theme';

const CARD_W = 72;
const CARD_H = CARD_W / CARD_ASPECT;
const STEP = 30;
/** Tilt and drop of the cards at the edges of the screen: the fan turns as it scrolls. */
const MAX_ANGLE = 34;
const DIP = 70;
const LIFT = 22;

/**
 * The shuffled deck spread out as a fan the user scrolls through and picks from. The fan is
 * centred on the screen: the cards in the middle stand upright, those towards the edges tilt
 * away, so scrolling turns the fan like a wheel. A picked card leaves the fan and lands in
 * the tray below, in picking order.
 */
export function FanStage({
  deck,
  picked,
  needed,
  positionLabels,
  onPick,
}: {
  deck: DeckCard[];
  picked: number[];
  needed: number;
  positionLabels: string[];
  onPick: (fanIndex: number) => void;
}) {
  const t = useT();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const ref = useAnimatedRef<Animated.ScrollView>();
  const scrollX = useSharedValue(0);
  const total = deck.length;
  const pad = width / 2 - CARD_W / 2;
  const fanWidth = STEP * (total - 1) + CARD_W + pad * 2;
  const full = picked.length >= needed;

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.value = e.contentOffset.x;
  });

  // Start in the middle of the deck.
  useEffect(() => {
    const x = (STEP * (total - 1)) / 2;
    const id = setTimeout(() => {
      scheduleOnUI(() => {
        'worklet';
        scrollTo(ref, x, 0, false);
      });
      scrollX.value = x;
    }, 0);
    return () => clearTimeout(id);
  }, [ref, scrollX, total]);

  const trayW = Math.min(56, (Math.min(width, MAX_WIDTH) - space.xl * 2 - (needed - 1) * space.sm) / needed);

  return (
    <View style={styles.stage}>
      <AppText muted center>
        {t('draw.pickHint', { count: needed })}
      </AppText>
      <Animated.ScrollView
        ref={ref}
        horizontal
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        style={[styles.scroller, { width }]}
        contentContainerStyle={{ width: fanWidth, height: CARD_H + DIP + LIFT * 2 }}
      >
        {deck.map((_, i) => {
          const taken = picked.includes(i);
          return (
            <FanCard
              key={i}
              index={i}
              left={pad + i * STEP}
              viewport={width}
              scrollX={scrollX}
              flat={reduceMotion}
              hidden={taken}
              disabled={taken || full}
              label={t('draw.cardA11y', { index: i + 1, total })}
              hint={t('draw.cardA11yHint')}
              onPress={() => {
                haptics.select();
                onPick(i);
              }}
            />
          );
        })}
      </Animated.ScrollView>

      <AppText variant="eyebrow" center accessibilityLiveRegion="polite">
        {t('draw.pickProgress', { picked: picked.length, count: needed })}
      </AppText>
      <View style={styles.tray}>
        {Array.from({ length: needed }, (_, slot) => {
          const has = slot < picked.length;
          return (
            <View key={slot} style={[styles.slot, { width: trayW, height: trayW / CARD_ASPECT }]} accessibilityLabel={positionLabels[slot]}>
              {has ? (
                <Animated.View entering={reduceMotion ? undefined : FadeInDown.duration(320)}>
                  <CardImage cardKey={null} width={trayW} />
                </Animated.View>
              ) : (
                <AppText variant="caption" center>
                  {slot + 1}
                </AppText>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

function FanCard({
  index,
  left,
  viewport,
  scrollX,
  flat,
  hidden,
  disabled,
  label,
  hint,
  onPress,
}: {
  index: number;
  left: number;
  viewport: number;
  scrollX: SharedValue<number>;
  flat: boolean;
  hidden: boolean;
  disabled: boolean;
  label: string;
  hint: string;
  onPress: () => void;
}) {
  const styles = useStyles();
  const style = useAnimatedStyle(() => {
    if (flat) return { transform: [{ translateY: LIFT }] };
    const centre = left + CARD_W / 2 - scrollX.value;
    const ratio = Math.max(-1.4, Math.min(1.4, (centre - viewport / 2) / (viewport / 2)));
    return {
      transform: [{ translateY: LIFT + ratio * ratio * (DIP / 2) }, { rotate: `${ratio * MAX_ANGLE * 0.75}deg` }],
    };
  });
  return (
    <Animated.View style={[styles.fanCard, { left, zIndex: index, opacity: hidden ? 0 : 1 }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={hint}
        accessibilityElementsHidden={disabled}
        importantForAccessibility={disabled ? 'no-hide-descendants' : 'auto'}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => (pressed ? styles.pressed : undefined)}
      >
        <CardImage cardKey={null} width={CARD_W} />
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles((c) => ({
  stage: { gap: space.md },
  scroller: { alignSelf: 'center', flexGrow: 0 },
  fanCard: { position: 'absolute', top: 0, transformOrigin: 'center bottom' },
  pressed: { transform: [{ translateY: -LIFT }] },
  tray: { flexDirection: 'row', justifyContent: 'center', gap: space.sm, flexWrap: 'wrap' },
  slot: {
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: c.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
