import { useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';

import { SIGN_GLYPHS, SIGNS, type Sign } from '@/lib/astro';
import { useT } from '@/state/settings';
import { Chip } from '@/ui/Chip';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** The twelve signs as a horizontal row of chips (glyph + name); the chosen one is scrolled into view. */
export function SignPicker({ value, onChange }: { value: Sign; onChange: (sign: Sign) => void }) {
  const t = useT();
  const styles = useStyles();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrolled = useRef(false);
  return (
    <ScrollView
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bar}
      contentContainerStyle={styles.row}
      accessibilityLabel={t('horoscope.pickSign')}
    >
      {SIGNS.map((s) => (
        <View
          key={s}
          onLayout={(e) => {
            if (s !== value || scrolled.current) return;
            scrolled.current = true;
            scroller.current?.scrollTo({ x: Math.max(0, e.nativeEvent.layout.x - space.xl), animated: false });
          }}
        >
          <Chip
            label={`${SIGN_GLYPHS[s]} ${t(`signNames.${s}`)}`}
            accessibilityLabel={t(`signNames.${s}`)}
            selected={s === value}
            onPress={() => onChange(s)}
          />
        </View>
      ))}
    </ScrollView>
  );
}

const useStyles = makeStyles(() => ({
  bar: { marginHorizontal: -(space.xl - 4), flexGrow: 0 },
  row: { gap: space.sm, paddingHorizontal: space.xl - 4 },
}));
