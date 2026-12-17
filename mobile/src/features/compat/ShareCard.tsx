import type { ComponentRef, RefObject } from 'react';
import { View } from 'react-native';

import { ShareFrame } from '@/features/share/ShareFrame';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { darkPalette, fonts, space } from '@/ui/theme';


/**
 * The picture of a compatibility result that is shared: the two people or signs, the score
 * and the dynamics, in the brand's night palette (whatever the app theme). Rendered off-screen.
 */
export function CompatShareCard({
  frameRef,
  url,
  title,
  left,
  right,
  score,
  dynamics,
}: {
  frameRef: RefObject<ComponentRef<typeof View> | null>;
  url: string;
  title: string;
  left: { symbol: string; name: string };
  right: { symbol: string; name: string };
  score: number;
  dynamics: string;
}) {
  const styles = useStyles();
  return (
    <View style={styles.offscreen} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <ShareFrame frameRef={frameRef} url={url}>
        <AppText style={styles.title} maxFontSizeMultiplier={1}>
          {title}
        </AppText>
        <View style={styles.pair}>
          <Side {...left} />
          <AppText style={styles.amp} maxFontSizeMultiplier={1}>
            &
          </AppText>
          <Side {...right} />
        </View>
        <AppText style={styles.score} maxFontSizeMultiplier={1}>
          {Math.round(score)} %
        </AppText>
        <AppText style={styles.dynamics} maxFontSizeMultiplier={1}>
          {dynamics}
        </AppText>
      </ShareFrame>
    </View>
  );
}

function Side({ symbol, name }: { symbol: string; name: string }) {
  const styles = useStyles();
  return (
    <View style={styles.side}>
      <AppText style={styles.symbol} maxFontSizeMultiplier={1}>
        {symbol}
      </AppText>
      <AppText style={styles.name} numberOfLines={2} maxFontSizeMultiplier={1}>
        {name}
      </AppText>
    </View>
  );
}

// Fixed night palette: the picture travels outside the app.
const useStyles = makeStyles(() => ({
  offscreen: { position: 'absolute', left: -10000, top: 0, opacity: 1 },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, color: darkPalette.ink, textAlign: 'center' },
  pair: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  side: { flex: 1, alignItems: 'center', gap: space.xs },
  symbol: { fontSize: 44, lineHeight: 52, color: darkPalette.accent, fontFamily: fonts.display },
  name: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 20, color: darkPalette.ink, textAlign: 'center' },
  amp: { fontFamily: fonts.displayItalic, fontSize: 28, color: darkPalette.inkMuted },
  score: { fontFamily: fonts.display, fontSize: 64, lineHeight: 70, color: darkPalette.accent },
  dynamics: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: darkPalette.ink, textAlign: 'center' },
}));
