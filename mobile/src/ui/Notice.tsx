import { View } from 'react-native';

import { Icon } from './Icon';
import { AppText } from './Text';
import { makeStyles, useTheme } from './ThemeProvider';
import { radius, space } from './theme';

/** Inline message (errors, confirmations), announced by screen readers. */
export function Notice({ text, tone = 'info', title }: { text: string; tone?: 'info' | 'error' | 'success'; title?: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const color = tone === 'error' ? colors.danger : tone === 'success' ? colors.success : colors.accent;
  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : 'text'}
      accessibilityLiveRegion="polite"
      style={[styles.box, tone === 'error' && styles.error, tone === 'success' && styles.success]}
    >
      <Icon name={tone === 'error' ? 'alert-circle-outline' : tone === 'success' ? 'checkmark-circle-outline' : 'information-circle-outline'} size={20} color={color} />
      <View style={styles.body}>
        {title ? <AppText variant="smallStrong" style={tone !== 'info' ? { color } : undefined}>{title}</AppText> : null}
        <AppText variant="small" style={tone !== 'info' ? { color } : undefined}>
          {text}
        </AppText>
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  box: {
    flexDirection: 'row',
    gap: space.sm + 2,
    alignItems: 'flex-start',
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceSunken,
    padding: space.md,
  },
  body: { flex: 1, gap: 2 },
  error: { borderColor: c.dangerLine, backgroundColor: c.dangerSoft },
  success: { borderColor: c.successLine, backgroundColor: c.successSoft },
}));
