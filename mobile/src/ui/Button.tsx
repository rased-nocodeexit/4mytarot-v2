import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { haptics } from '@/lib/haptics';

import { Icon, type IconName } from './Icon';
import { AppText } from './Text';
import { makeStyles, useTheme } from './ThemeProvider';
import { fonts, HIT, radius, space } from './theme';

/** danger: a soft red outline (inline); destructive: solid red, the confirming button of a destructive dialog. */
type Kind = 'primary' | 'secondary' | 'ghost' | 'danger' | 'destructive';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  kind?: Kind;
  disabled?: boolean;
  busy?: boolean;
  /** An Ionicons name (preferred) or any node. */
  icon?: IconName | ReactNode;
  /** Icon after the label (e.g. a chevron). */
  trailingIcon?: IconName;
  accessibilityHint?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Shrinks to its content instead of filling the row. */
  compact?: boolean;
  /** Smaller height (inline actions). */
  small?: boolean;
  /** No haptic tick (e.g. the button already triggers its own feedback). */
  silent?: boolean;
}

/** Main button: the website's gold-foil pill; secondary: a gold hairline; ghost: text only. */
export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
  busy,
  icon,
  trailingIcon,
  accessibilityHint,
  accessibilityLabel,
  style,
  compact,
  small,
  silent,
}: ButtonProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const inactive = disabled || busy;
  const textColor = kind === 'primary' ? colors.accentInk : kind === 'destructive' ? colors.dangerInk : kind === 'danger' ? colors.danger : colors.accent;
  const iconNode = typeof icon === 'string' ? <Icon name={icon as IconName} size={small ? 16 : 18} color={textColor} /> : icon;
  const content = (
    <View style={styles.row}>
      {busy ? <ActivityIndicator color={textColor} /> : iconNode}
      <AppText style={[styles.label, small && styles.labelSmall, { color: textColor }]} numberOfLines={2}>
        {label}
      </AppText>
      {trailingIcon && !busy ? <Icon name={trailingIcon} size={small ? 16 : 18} color={textColor} /> : null}
    </View>
  );
  const fill = [styles.fill, compact && styles.compactFill, small && styles.smallFill];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!busy }}
      disabled={inactive}
      onPress={() => {
        if (!silent) haptics.select();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        compact && styles.compact,
        kind === 'secondary' && styles.secondary,
        kind === 'danger' && styles.danger,
        kind === 'destructive' && styles.destructive,
        kind === 'ghost' && styles.ghost,
        pressed && styles.pressed,
        inactive && styles.disabled,
        style,
      ]}
    >
      {kind === 'primary' ? (
        <LinearGradient colors={colors.foil} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={fill}>
          {content}
        </LinearGradient>
      ) : (
        <View style={fill}>{content}</View>
      )}
    </Pressable>
  );
}

/** A round icon-only button (header actions, share, close). */
export function IconButton({
  icon,
  label,
  onPress,
  tone = 'plain',
  size = HIT,
  disabled,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  tone?: 'plain' | 'soft' | 'solid';
  size?: number;
  disabled?: boolean;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      hitSlop={6}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [
        styles.iconButton,
        { width: size, height: size },
        tone === 'soft' && styles.iconSoft,
        tone === 'solid' && styles.iconSolid,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Icon name={icon} size={Math.round(size * 0.48)} color={tone === 'solid' ? colors.accentInk : colors.accent} />
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  base: { borderRadius: radius.pill, overflow: 'hidden', minHeight: HIT + 4, alignSelf: 'stretch' },
  small: { minHeight: HIT - 4 },
  compact: { alignSelf: 'flex-start' },
  fill: { minHeight: HIT + 4, paddingHorizontal: space.xl, paddingVertical: space.md, justifyContent: 'center', alignItems: 'center' },
  compactFill: { paddingHorizontal: space.lg + 2 },
  smallFill: { minHeight: HIT - 4, paddingVertical: space.sm, paddingHorizontal: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 16, lineHeight: 22, textAlign: 'center', flexShrink: 1 },
  labelSmall: { fontSize: 14, lineHeight: 19 },
  secondary: { borderWidth: 1, borderColor: c.lineStrong, backgroundColor: c.accentSoft },
  danger: { borderWidth: 1, borderColor: c.dangerLine, backgroundColor: c.dangerSoft },
  destructive: { backgroundColor: c.danger },
  ghost: { backgroundColor: 'transparent' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.45 },
  iconButton: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  iconSoft: { backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.line },
  iconSolid: { backgroundColor: c.accent },
}));
