import { View } from 'react-native';

import { makeStyles } from '@/ui/ThemeProvider';

/**
 * A small Moon: the lit part from the Moon–Sun elongation (0 new, 180 full; waxing lit on the
 * right, waning on the left, as seen from the northern hemisphere). Decorative: the phase is
 * always also given as text next to it.
 */
export function MoonDisc({ elongation, size = 40, glow }: { elongation: number; size?: number; glow?: boolean }) {
  const styles = useStyles();
  const e = ((elongation % 360) + 360) % 360;
  const lit = (1 - Math.cos((e * Math.PI) / 180)) / 2;
  const waxing = e < 180;
  // The shadow is a second disc slid across the lit one.
  const shift = size * lit * (waxing ? -1 : 1);
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.disc, glow && styles.glow, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <View style={[styles.shadow, { width: size, height: size, borderRadius: size / 2, transform: [{ translateX: shift }] }]} />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  disc: { backgroundColor: '#f3e6c0', overflow: 'hidden', borderWidth: 1, borderColor: c.lineStrong },
  glow: { shadowColor: '#f3d98f', shadowOpacity: c.scheme === 'dark' ? 0.55 : 0.3, shadowRadius: 18, shadowOffset: { width: 0, height: 0 } },
  shadow: { position: 'absolute', top: 0, left: 0, backgroundColor: c.scheme === 'dark' ? '#24221d' : '#3a352b' },
}));
