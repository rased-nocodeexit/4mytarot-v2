import { useMemo } from 'react';
import { PanResponder, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { useT } from '@/state/settings';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

const LAYERS = 7;
const CARD_W = 150;

/**
 * The deck on the table: tap it or swipe across it and it is cut and riffled (with a light
 * haptic). Screen readers shuffle with the default action.
 */
export function ShuffleStage({ count, onShuffle }: { count: number; onShuffle: () => void }) {
  const t = useT();
  const styles = useStyles();
  const reduceMotion = useReducedMotion();
  const split = useSharedValue(0);
  const direction = useSharedValue(1);

  const shuffle = (dir = 1) => {
    haptics.light();
    onShuffle();
    if (reduceMotion) return;
    direction.value = dir;
    split.value = withSequence(
      withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: 260, easing: Easing.inOut(Easing.quad) }),
    );
  };
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8,
        onPanResponderRelease: (_, g) => shuffle(g.dx < 0 ? -1 : 1),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onShuffle, reduceMotion],
  );

  return (
    <View style={styles.stage}>
      <View
        {...responder.panHandlers}
        accessible
        accessibilityRole="button"
        accessibilityLabel={t('draw.shuffleA11y')}
        accessibilityHint={t('draw.shuffleA11yHint')}
        accessibilityValue={{ text: t('draw.shuffleCount', { count }) }}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={() => shuffle()}
        style={styles.deck}
      >
        {Array.from({ length: LAYERS }, (_, i) => (
          <Layer key={i} index={i} split={split} direction={direction} />
        ))}
      </View>
      <AppText muted center>
        {t('draw.shuffleHint')}
      </AppText>
      <AppText variant="eyebrow" center accessibilityLiveRegion="polite">
        {count > 0 ? t('draw.shuffleCount', { count }) : ' '}
      </AppText>
    </View>
  );
}

function Layer({ index, split, direction }: { index: number; split: SharedValue<number>; direction: SharedValue<number> }) {
  // Alternate layers go to the two hands; the top ones travel furthest.
  const styles = useStyles();
  const side = index % 2 === 0 ? -1 : 1;
  const reach = 30 + index * 9;
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: side * direction.value * split.value * reach },
      { translateY: -index * 1.5 - split.value * (index % 3) * 6 },
      { rotate: `${side * split.value * (4 + index)}deg` },
    ],
  }));
  return (
    <Animated.View style={[styles.layer, style]}>
      <CardImage cardKey={null} width={CARD_W} />
    </Animated.View>
  );
}

const useStyles = makeStyles(() => ({
  stage: { alignItems: 'center', gap: space.lg, paddingVertical: space.xl },
  deck: { width: CARD_W + 120, height: (CARD_W * 3) / 2 + 30, alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute' },
}));
