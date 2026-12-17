import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from './Text';
import { colors, fonts, HIT, radius, space } from './theme';

type Kind = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  kind?: Kind;
  disabled?: boolean;
  busy?: boolean;
  icon?: ReactNode;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  /** Shrinks to its content instead of filling the row. */
  compact?: boolean;
}

/** Main button: the website's gold-foil pill; secondary: a gold hairline; ghost: text only. */
export function Button({ label, onPress, kind = 'primary', disabled, busy, icon, accessibilityHint, style, compact }: ButtonProps) {
  const inactive = disabled || busy;
  const textColor = kind === 'primary' ? colors.accentInk : kind === 'danger' ? colors.danger : colors.accent;
  const content = (
    <View style={styles.row}>
      {busy ? <ActivityIndicator color={textColor} /> : icon}
      <AppText style={[styles.label, { color: textColor }]} numberOfLines={2}>
        {label}
      </AppText>
    </View>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!busy }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        compact && styles.compact,
        kind === 'secondary' && styles.secondary,
        kind === 'danger' && styles.danger,
        kind === 'ghost' && styles.ghost,
        pressed && styles.pressed,
        inactive && styles.disabled,
        style,
      ]}
    >
      {kind === 'primary' ? (
        <LinearGradient colors={colors.foil} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.fill, compact && styles.compactFill]}>
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.fill, compact && styles.compactFill]}>{content}</View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.pill, overflow: 'hidden', minHeight: HIT + 4, alignSelf: 'stretch' },
  compact: { alignSelf: 'flex-start' },
  fill: { minHeight: HIT + 4, paddingHorizontal: space.xl, paddingVertical: space.md, justifyContent: 'center', alignItems: 'center' },
  compactFill: { paddingHorizontal: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 16, lineHeight: 22, textAlign: 'center' },
  secondary: { borderWidth: 1, borderColor: colors.lineStrong, backgroundColor: colors.accentSoft },
  danger: { borderWidth: 1, borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  ghost: { backgroundColor: 'transparent' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.45 },
});
