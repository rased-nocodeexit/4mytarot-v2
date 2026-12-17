import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from './Text';
import { colors, fonts, HIT, radius, space } from './theme';

export interface FieldProps extends TextInputProps {
  label: string;
  hint?: string;
  error?: string | null;
}

/** Labelled text input; the label is also the accessibility label. */
export function Field({ label, hint, error, style, multiline, ...rest }: FieldProps) {
  return (
    <View style={styles.wrap}>
      <AppText variant="small" style={styles.label}>
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholderTextColor={colors.inkMuted}
        selectionColor={colors.accent}
        multiline={multiline}
        style={[styles.input, multiline && styles.multiline, !!error && styles.inputError, style]}
        {...rest}
      />
      {error ? (
        <AppText variant="small" style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption">{hint}</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs + 2 },
  label: { fontFamily: fonts.bodyMedium, color: colors.ink },
  input: {
    minHeight: HIT + 4,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.surfaceSunken,
    paddingHorizontal: space.md + 2,
    paddingVertical: space.md,
    color: colors.ink,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  multiline: { minHeight: 120, textAlignVertical: 'top' },
  inputError: { borderColor: colors.danger },
  error: { color: colors.danger },
});
