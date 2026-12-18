import { View } from 'react-native';

import { SIGN_GLYPHS, type Sign } from '@/lib/astro';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';

/** A sign glyph in a gold-rimmed disc (decorative: the name is always shown next to it). */
export function SignGlyph({ sign, size = 48, solid }: { sign: Sign; size?: number; solid?: boolean }) {
  const styles = useStyles();
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.disc, solid && styles.solid, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <AppText maxFontSizeMultiplier={1} style={[styles.glyph, solid && styles.solidGlyph, { fontSize: size * 0.48, lineHeight: size * 0.6 }]}>
        {SIGN_GLYPHS[sign]}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  disc: { alignItems: 'center', justifyContent: 'center', backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong },
  solid: { backgroundColor: c.accent, borderColor: c.accent },
  glyph: { color: c.accent, textAlign: 'center' },
  solidGlyph: { color: c.accentInk },
}));
