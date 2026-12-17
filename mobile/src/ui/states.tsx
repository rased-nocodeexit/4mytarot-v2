import { useEffect } from 'react';
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import type { ApiErrorCode } from '@/api';
import { useT } from '@/state/settings';

import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { AppText } from './Text';
import { makeStyles, useTheme } from './ThemeProvider';
import { radius, space } from './theme';

/** A shimmering placeholder block while content loads (static with reduced motion). */
export function Skeleton({ width = '100%', height = 16, round, style }: { width?: DimensionValue; height?: number; round?: boolean; style?: StyleProp<ViewStyle> }) {
  const { colors, reduceMotion } = useTheme();
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (!reduceMotion) pulse.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [pulse, reduceMotion]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.55 + pulse.value * 0.45 }));
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: round ? height / 2 : radius.xs, backgroundColor: colors.skeletonHighlight }, animated, style]}
    />
  );
}

/** A card-shaped placeholder: title line and a few text lines. */
export function SkeletonCard({ lines = 3, media }: { lines?: number; media?: boolean }) {
  const styles = useStyles();
  const t = useT();
  return (
    <View style={styles.card} accessible accessibilityLabel={t('ui.loading')} accessibilityRole="progressbar">
      {media ? <Skeleton height={140} style={styles.media} /> : null}
      <Skeleton width="45%" height={12} />
      <Skeleton width="80%" height={22} />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? '60%' : '100%'} height={13} />
      ))}
    </View>
  );
}

/** Several skeleton cards (a list that is still loading). */
export function SkeletonList({ count = 3, lines = 2 }: { count?: number; lines?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} lines={lines} />
      ))}
    </>
  );
}

/** Calm empty state: an icon in a soft disc, a title, a line, an optional action. */
export function EmptyState({
  icon = 'sparkles-outline',
  title,
  text,
  action,
  onAction,
  secondary,
  onSecondary,
}: {
  icon?: IconName;
  title: string;
  text?: string;
  action?: string;
  onAction?: () => void;
  secondary?: string;
  onSecondary?: () => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.empty}>
      <View style={styles.disc}>
        <Icon name={icon} size={30} />
      </View>
      <AppText variant="heading" center>
        {title}
      </AppText>
      {text ? (
        <AppText muted center style={styles.text}>
          {text}
        </AppText>
      ) : null}
      {action && onAction ? <Button label={action} onPress={onAction} compact style={styles.action} /> : null}
      {secondary && onSecondary ? <Button kind="ghost" label={secondary} onPress={onSecondary} compact style={styles.action} /> : null}
    </View>
  );
}

/** A failed load with the reason (API error code) and a retry button. */
export function ErrorState({ code, onRetry, compact }: { code: ApiErrorCode | null; onRetry?: () => void; compact?: boolean }) {
  const styles = useStyles();
  const t = useT();
  const { colors } = useTheme();
  const offline = code === 'offline' || code === 'network' || code === 'timeout';
  return (
    <View style={[styles.empty, compact && styles.compact]} accessibilityRole="alert">
      <View style={[styles.disc, styles.discError]}>
        <Icon name={offline ? 'cloud-offline-outline' : 'alert-circle-outline'} size={28} color={offline ? colors.accent : colors.danger} />
      </View>
      <AppText variant={compact ? 'bodyStrong' : 'heading'} center>
        {offline ? t('ui.offline') : t('ui.errorTitle')}
      </AppText>
      <AppText muted center style={styles.text}>
        {t(`errors.${code ?? 'unknown'}`)}
      </AppText>
      {onRetry ? <Button kind="secondary" icon="refresh" label={t('ui.retry')} onPress={onRetry} compact style={styles.action} /> : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  card: {
    backgroundColor: c.surfaceRaised,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    padding: space.lg + 2,
    gap: space.md,
  },
  media: { borderRadius: radius.control, marginBottom: space.xs },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: space.xxl, paddingHorizontal: space.lg },
  compact: { paddingVertical: space.lg },
  disc: { width: 68, height: 68, borderRadius: 34, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  discError: { backgroundColor: c.surfaceSunken },
  text: { maxWidth: 420 },
  action: { alignSelf: 'center', marginTop: space.xs },
}));
