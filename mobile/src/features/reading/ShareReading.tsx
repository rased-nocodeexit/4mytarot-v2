import { useState } from 'react';
import { Alert, Platform, View } from 'react-native';

import type { SpreadDiagram } from '@/content/types';
import { ShareFrame, useShareImage } from '@/features/share/ShareFrame';
import { printHtml, shareMessage, sharePdf } from '@/features/share/share';
import { siteUrl } from '@/i18n/links';
import { haptics } from '@/lib/haptics';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { darkPalette, space } from '@/ui/theme';
import { quoteText } from '@/i18n/quotes';

import { readingShareLine } from './logic';
import { SpreadBoard } from './SpreadBoard';

export interface ShareableReading {
  spreadName: string;
  question?: string | null;
  diagram?: SpreadDiagram;
  cards: { cardKey: string; reversed: boolean; name: string }[];
  /** Builds the printable HTML (only when the PDF is asked for). */
  html: () => string;
}

/**
 * Share a reading as a picture (the board with the cards, the question and the link), save it as
 * a PDF, or print it. The picture is rendered off-screen in the brand's night palette.
 */
export function ShareReading({ reading }: { reading: ShareableReading }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { ref, share, busy } = useShareImage();
  const [pdfBusy, setPdfBusy] = useState<'pdf' | 'print' | null>(null);
  const url = siteUrl(lang, 'reading');
  const names = reading.cards.map((c) => c.name);
  const payload = { title: t('readingFlow.shareTitle'), message: shareMessage(readingShareLine(lang, { spread: reading.spreadName, question: reading.question, cards: names }), url), url };

  const runPdf = async (mode: 'pdf' | 'print') => {
    setPdfBusy(mode);
    haptics.select();
    try {
      const html = reading.html();
      if (mode === 'pdf') await sharePdf(html, reading.spreadName);
      else await printHtml(html);
    } catch {
      haptics.error();
      Alert.alert(t('ui.share'), t('ui.shareFailed'));
    } finally {
      setPdfBusy(null);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.offscreen} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <ShareFrame frameRef={ref} url={url} width={380}>
          <AppText style={styles.title} maxFontSizeMultiplier={1}>
            {reading.spreadName}
          </AppText>
          {reading.question ? (
            <AppText style={styles.question} maxFontSizeMultiplier={1}>
              {quoteText(lang, reading.question)}
            </AppText>
          ) : null}
          {reading.diagram ? (
            <SpreadBoard
              diagram={reading.diagram}
              width={330}
              label=""
              cards={reading.cards.map((c) => ({ cardKey: c.cardKey, reversed: c.reversed, revealed: true, hiddenLabel: '', revealedLabel: c.name }))}
            />
          ) : null}
          <AppText style={styles.names} maxFontSizeMultiplier={1}>
            {names.map((n, i) => `${i + 1}. ${n}`).join('   ')}
          </AppText>
        </ShareFrame>
      </View>
      <View style={styles.row}>
        <Button kind="secondary" small icon="share-outline" label={t('ui.shareImage')} busy={busy} onPress={() => void share(payload)} style={styles.flex} />
        <Button kind="secondary" small icon="document-outline" label={t('ui.sharePdf')} busy={pdfBusy === 'pdf'} onPress={() => void runPdf('pdf')} style={styles.flex} />
      </View>
      {Platform.OS !== 'web' ? (
        <Button kind="ghost" small icon="print-outline" label={t('ui.print')} busy={pdfBusy === 'print'} onPress={() => void runPdf('print')} />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  wrap: { gap: space.sm },
  offscreen: { position: 'absolute', left: -10000, top: 0 },
  row: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  flex: { flexGrow: 1, flexBasis: 140 },
  title: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 30, lineHeight: 34, color: darkPalette.ink, textAlign: 'center' },
  question: { fontFamily: 'InstrumentSerif_400Regular_Italic', fontSize: 18, lineHeight: 24, color: darkPalette.inkMuted, textAlign: 'center' },
  names: { fontSize: 12, lineHeight: 18, color: darkPalette.ink, textAlign: 'center' },
}));
