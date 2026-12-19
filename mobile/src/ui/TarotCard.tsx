import { Image } from 'expo-image';
import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { CARD_BACK, cardImage } from '@/content/cardImages';

import { makeStyles, useTheme } from './ThemeProvider';
import { CARD_ASPECT, radius } from './theme';

const cardRadius = (width: number) => Math.max(6, Math.round(width * 0.06));

/** A card face (or the back when `cardKey` is null), upside down when reversed. */
export function CardImage({
  cardKey,
  width,
  reversed,
  label,
  style,
}: {
  cardKey: string | null;
  width: number;
  reversed?: boolean;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const styles = useStyles();
  const height = width / CARD_ASPECT;
  return (
    <View
      accessible={!!label}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      style={[styles.frame, { width, height, borderRadius: cardRadius(width) }, style]}
    >
      <Image
        source={cardKey ? cardImage(cardKey) : CARD_BACK}
        style={[styles.image, reversed && styles.reversed]}
        contentFit="cover"
        transition={0}
        accessible={false}
      />
    </View>
  );
}

/**
 * Showcase frame for a large card (the day's card, the lexicon hero, the ritual's revealed
 * cards): a soft gold halo and a deep drop shadow, so the paper-toned 1909 scans sit on the
 * night canvas like a card on a table rather than a flat picture. Ivory: a quieter shadow.
 */
export function CardHalo({ width, children, style }: { width: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { scheme } = useTheme();
  const glow =
    scheme === 'dark'
      ? `0 0 ${Math.round(width * 0.28)}px ${Math.round(width * 0.02)}px rgba(234, 200, 113, 0.20), 0 ${Math.round(width * 0.08)}px ${Math.round(width * 0.22)}px rgba(0, 0, 0, 0.6)`
      : `0 ${Math.round(width * 0.06)}px ${Math.round(width * 0.18)}px rgba(92, 66, 16, 0.22)`;
  return <View style={[{ borderRadius: cardRadius(width), boxShadow: glow }, style]}>{children}</View>;
}

export interface FlipCardProps {
  cardKey: string;
  reversed: boolean;
  revealed: boolean;
  width: number;
  onReveal?: () => void;
  /** Screen reader text while face down / once revealed. */
  hiddenLabel: string;
  hiddenHint?: string;
  revealedLabel: string;
}

/** A card that turns over (rotateY) on tap; with reduced motion it simply appears. */
export function FlipCard({ cardKey, reversed, revealed, width, onReveal, hiddenLabel, hiddenHint, revealedLabel }: FlipCardProps) {
  const reduceMotion = useReducedMotion();
  const styles = useStyles();
  const turn = useSharedValue(revealed ? 180 : 0);

  useEffect(() => {
    turn.value = reduceMotion
      ? revealed
        ? 180
        : 0
      : withTiming(revealed ? 180 : 0, { duration: 650, easing: Easing.bezier(0.2, 0.7, 0.2, 1) });
  }, [revealed, reduceMotion, turn]);

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${turn.value}deg` }],
    opacity: turn.value < 90 ? 1 : 0,
  }));
  const faceStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${turn.value - 180}deg` }],
    opacity: turn.value >= 90 ? 1 : 0,
  }));

  const height = width / CARD_ASPECT;
  return (
    <Pressable
      accessibilityRole={revealed ? 'image' : 'button'}
      accessibilityLabel={revealed ? revealedLabel : hiddenLabel}
      accessibilityHint={revealed ? undefined : hiddenHint}
      disabled={revealed || !onReveal}
      onPress={onReveal}
      style={({ pressed }) => [{ width, height }, pressed && !revealed && { transform: [{ scale: 0.98 }] }]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, styles.side, backStyle]}>
        <CardImage cardKey={null} width={width} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, styles.side, faceStyle]}>
        <CardImage cardKey={cardKey} width={width} reversed={reversed} />
      </Animated.View>
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  frame: {
    overflow: 'hidden',
    backgroundColor: c.surfaceSunken,
    borderWidth: 1,
    borderColor: c.cardFrame,
  },
  image: { width: '100%', height: '100%' },
  reversed: { transform: [{ rotate: '180deg' }] },
  side: { backfaceVisibility: 'hidden', borderRadius: radius.control },
}));
