import { useState } from 'react';
import { Alert, Platform, View, type StyleProp, type ViewStyle } from 'react-native';

import { haptics } from '@/lib/haptics';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

import { printHtml, sharePdf } from './share';

/**
 * "Save as PDF" and "Print" for a printable document (expo-print + expo-sharing, never a WebView).
 * `html` is built only when one of them is pressed.
 */
export function PdfActions({
  html,
  title,
  printLabel,
  style,
}: {
  html: () => string;
  /** Title of the share sheet (and the file). */
  title: string;
  /** Label of the print button (default "Print"). */
  printLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useSettings();
  const styles = useStyles();
  const [busy, setBusy] = useState<'pdf' | 'print' | null>(null);

  const run = async (mode: 'pdf' | 'print') => {
    setBusy(mode);
    haptics.select();
    try {
      const doc = html();
      if (mode === 'pdf') await sharePdf(doc, title);
      else await printHtml(doc);
    } catch {
      haptics.error();
      Alert.alert(t('ui.share'), t('ui.shareFailed'));
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={[styles.row, style]}>
      <Button kind="secondary" small icon="document-outline" label={t('ui.sharePdf')} busy={busy === 'pdf'} onPress={() => void run('pdf')} style={styles.flex} />
      {Platform.OS !== 'web' ? (
        <Button kind="secondary" small icon="print-outline" label={printLabel ?? t('ui.print')} busy={busy === 'print'} onPress={() => void run('print')} style={styles.flex} />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  row: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  flex: { flexGrow: 1, flexBasis: 140 },
}));
