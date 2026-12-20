import { useCallback, useState } from 'react';
import { Platform, View, type StyleProp, type ViewStyle } from 'react-native';

import { haptics } from '@/lib/haptics';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { useDialog } from '@/ui/Dialog';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

import { makePdf, printHtml, sharePdfFile } from './share';

/**
 * Makes a PDF (or prints) and reports it: once the file is ready a dialog offers the share
 * sheet (save to Files, mail …); a failure is a short error note. The web preview opens the
 * browser's print dialog, which is its own feedback.
 */
export function usePdfExport() {
  const { t } = useSettings();
  const dialog = useDialog();
  const [busy, setBusy] = useState<'pdf' | 'print' | null>(null);

  const run = useCallback(
    async (mode: 'pdf' | 'print', html: () => string, title: string) => {
      setBusy(mode);
      haptics.select();
      const failed = () => {
        haptics.error();
        dialog.toast(t('dialog.shareFailed'), { tone: 'error' });
      };
      try {
        const doc = html();
        if (mode === 'print') {
          await printHtml(doc);
          return;
        }
        const uri = await makePdf(doc);
        if (!uri) return;
        setBusy(null);
        void dialog.success({
          icon: 'document-text-outline',
          title: t('dialog.pdf.title'),
          message: t('dialog.pdf.text'),
          actions: [
            { label: t('dialog.pdf.share'), icon: 'share-outline', onPress: () => void sharePdfFile(uri, title).catch(failed) },
            { label: t('dialog.done'), kind: 'ghost' },
          ],
        });
      } catch {
        failed();
      } finally {
        setBusy(null);
      }
    },
    [dialog, t],
  );

  return { busy, run };
}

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
  const pdf = usePdfExport();

  return (
    <View style={[styles.row, style]}>
      <Button kind="secondary" small icon="document-outline" label={t('ui.sharePdf')} busy={pdf.busy === 'pdf'} onPress={() => void pdf.run('pdf', html, title)} style={styles.flex} />
      {Platform.OS !== 'web' ? (
        <Button kind="secondary" small icon="print-outline" label={printLabel ?? t('ui.print')} busy={pdf.busy === 'print'} onPress={() => void pdf.run('print', html, title)} style={styles.flex} />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  row: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  flex: { flexGrow: 1, flexBasis: 140 },
}));
