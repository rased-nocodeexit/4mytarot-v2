import { StyleSheet, View } from 'react-native';

import { AppText } from './Text';
import { colors, radius, space } from './theme';

/** Inline message (errors, confirmations), announced by screen readers. */
export function Notice({ text, tone = 'info' }: { text: string; tone?: 'info' | 'error' | 'success' }) {
  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : 'text'}
      accessibilityLiveRegion="polite"
      style={[styles.box, tone === 'error' && styles.error, tone === 'success' && styles.success]}
    >
      <AppText variant="small" style={tone === 'error' ? styles.errorText : tone === 'success' ? styles.successText : undefined}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.control, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceSunken, padding: space.md },
  error: { borderColor: 'rgba(242, 160, 143, 0.45)', backgroundColor: colors.dangerSoft },
  success: { borderColor: 'rgba(169, 216, 160, 0.45)', backgroundColor: 'rgba(169, 216, 160, 0.08)' },
  errorText: { color: colors.danger },
  successText: { color: colors.success },
});
