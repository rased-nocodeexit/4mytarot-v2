import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

import { useTheme } from './ThemeProvider';
import { motion } from './theme';

/**
 * Entrance of a list item or section: fades and rises a little, `index` staggers siblings.
 * With reduced motion it only fades (no movement), and the stagger is dropped.
 */
export function Appear({ children, index = 0, style, delay = 0 }: { children: ReactNode; index?: number; style?: StyleProp<ViewStyle>; delay?: number }) {
  const { reduceMotion } = useTheme();
  const wait = delay + Math.min(index, 10) * motion.stagger;
  const entering = reduceMotion ? FadeIn.duration(motion.fast) : FadeInDown.duration(motion.slow).delay(wait).springify().damping(22).stiffness(180);
  return (
    <Animated.View entering={entering} exiting={reduceMotion ? undefined : FadeOut.duration(motion.fast)} style={style}>
      {children}
    </Animated.View>
  );
}

/** Smooth size changes of a container whose content grows (expanding sections). */
export function Animate({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { reduceMotion } = useTheme();
  return (
    <Animated.View layout={reduceMotion ? undefined : LinearTransition.duration(motion.base)} style={style}>
      {children}
    </Animated.View>
  );
}
