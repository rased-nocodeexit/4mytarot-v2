import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from './Text';
import { makeStyles, useTheme } from './ThemeProvider';
import { fonts, HIT, radius, space } from './theme';

export interface FieldProps extends TextInputProps {
  label: string;
  hint?: string;
  error?: string | null;
  /** Shows "n / max" under the field (with maxLength). */
  counter?: boolean;
}

/** Labelled text input; the label is also the accessibility label. */
export function Field({ label, hint, error, style, multiline, counter, onFocus, onBlur, ...rest }: FieldProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const length = typeof rest.value === 'string' ? rest.value.length : 0;
  return (
    <View style={styles.wrap}>
      <AppText variant="small" style={styles.label}>
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholderTextColor={colors.inkFaint}
        selectionColor={colors.accent}
        cursorColor={colors.accent}
        keyboardAppearance={colors.scheme}
        multiline={multiline}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[styles.input, multiline && styles.multiline, focused && styles.focused, !!error && styles.inputError, style]}
        {...rest}
      />
      {error ? (
        <AppText variant="small" style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint || (counter && rest.maxLength) ? (
        <View style={styles.below}>
          <AppText variant="caption" style={styles.hint}>
            {hint ?? ''}
          </AppText>
          {counter && rest.maxLength ? (
            <AppText variant="caption">
              {length} / {rest.maxLength}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: { gap: space.xs + 2 },
  label: { fontFamily: fonts.bodyMedium, color: c.ink },
  input: {
    minHeight: HIT + 6,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: c.lineStrong,
    backgroundColor: c.surfaceSunken,
    paddingHorizontal: space.md + 2,
    paddingVertical: space.md,
    color: c.ink,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  focused: { borderColor: c.accent },
  multiline: { minHeight: 120, textAlignVertical: 'top' },
  inputError: { borderColor: c.danger },
  error: { color: c.danger },
  below: { flexDirection: 'row', gap: space.sm },
  hint: { flex: 1 },
}));
