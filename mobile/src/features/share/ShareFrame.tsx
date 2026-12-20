import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { useT } from '@/state/settings';
import { useDialog } from '@/ui/Dialog';
import { AppText } from '@/ui/Text';
import { makeStyles, ThemeOverride } from '@/ui/ThemeProvider';
import { darkPalette, fonts, radius, space } from '@/ui/theme';

import { shareImage, shareText, type SharePayload } from './share';

type ViewRef = ComponentRef<typeof View>;

/**
 * The picture that is shared: always the night palette (it travels outside the app), a gold
 * hairline frame, the wordmark on top and the link at the bottom. Render it off-screen or
 * inline and pass its ref to `useShareImage`.
 */
export function ShareFrame({ children, url, frameRef, width = 360 }: { children: ReactNode; url: string; frameRef: RefObject<ViewRef | null>; width?: number }) {
  const styles = useStyles();
  return (
    <View ref={frameRef} collapsable={false} style={[styles.frame, { width }]}>
      <LinearGradient colors={['rgba(224, 179, 82, 0.20)', 'rgba(224, 179, 82, 0.03)', 'rgba(7, 7, 6, 0)']} style={styles.aura} />
      <AppText style={styles.brand} maxFontSizeMultiplier={1}>
        4MYTAROT
      </AppText>
      <View style={styles.body}>
        <ThemeOverride scheme="dark">{children}</ThemeOverride>
      </View>
      <View style={styles.rule} />
      <AppText style={styles.url} maxFontSizeMultiplier={1} numberOfLines={1}>
        {url.replace(/^https?:\/\//, '')}
      </AppText>
    </View>
  );
}

/** Captures a ShareFrame and opens the share sheet; reports failures politely. */
export function useShareImage() {
  const ref = useRef<ViewRef | null>(null);
  const t = useT();
  const [busy, setBusy] = useState(false);
  const dialog = useDialog();
  const share = useCallback(
    async (payload: SharePayload, mode: 'image' | 'text' = 'image') => {
      setBusy(true);
      haptics.select();
      try {
        if (mode === 'image') await shareImage(ref, payload);
        else await shareText(payload);
      } catch {
        haptics.error();
        dialog.toast(t('dialog.shareFailed'), { tone: 'error' });
      } finally {
        setBusy(false);
      }
    },
    [t, dialog],
  );
  return { ref, share, busy };
}

// The shared picture keeps the brand's night palette whatever the app theme is.
const useStyles = makeStyles(() => ({
  frame: {
    backgroundColor: darkPalette.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: darkPalette.lineStrong,
    padding: space.xl,
    gap: space.lg,
    overflow: 'hidden',
  },
  aura: { position: 'absolute', top: 0, left: 0, right: 0, height: 260 },
  brand: { fontFamily: fonts.bodyMedium, fontSize: 12, letterSpacing: 3, color: darkPalette.accent, textAlign: 'center' },
  body: { gap: space.md, alignItems: 'center' },
  rule: { height: 1, backgroundColor: darkPalette.lineStrong, marginHorizontal: space.xl },
  url: { fontFamily: fonts.body, fontSize: 12, color: darkPalette.inkMuted, textAlign: 'center' },
}));
