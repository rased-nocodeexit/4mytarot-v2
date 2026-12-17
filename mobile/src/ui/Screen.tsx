import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, space } from './theme';

/** Content width on tablets and the web preview: a phone column. */
export const MAX_WIDTH = 560;

export interface ScreenProps {
  children: ReactNode;
  /** Scrolls by default; the card ritual lays out its own stage. */
  scroll?: boolean;
  /** Below a native header: no top inset. */
  underHeader?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  footer?: ReactNode;
}

/** A screen on the night canvas with a faint gold aura at the top (the website's scene). */
export function Screen({ children, scroll = true, underHeader, contentStyle, footer }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const padTop = underHeader ? space.lg : insets.top + space.lg;
  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: padTop, paddingBottom: space.xxxl }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="never"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.fill, { paddingTop: padTop }, contentStyle]}>{children}</View>
  );
  return (
    <View style={styles.root}>
      {underHeader ? null : (
        <LinearGradient pointerEvents="none" colors={['rgba(224, 179, 82, 0.13)', 'rgba(224, 179, 82, 0.03)', 'rgba(7, 7, 6, 0)']} locations={[0, 0.45, 1]} style={styles.aura} />
      )}
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
        {footer ? <View style={{ paddingBottom: insets.bottom }}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  fill: { flex: 1 },
  aura: { position: 'absolute', top: 0, left: 0, right: 0, height: 360 },
  content: { paddingHorizontal: space.xl, gap: space.lg, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
});
