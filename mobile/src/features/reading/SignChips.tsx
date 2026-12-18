import { ScrollView, View } from 'react-native';

import { SIGN_GLYPHS, SIGNS, type Sign } from '@/lib/astro';
import { useT } from '@/state/settings';
import { Chip } from '@/ui/Chip';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** A row of the twelve signs (and "none") to pick one; scrolls sideways. */
export function SignChips({ label, value, onChange, noneLabel }: { label: string; value: Sign | null; onChange: (sign: Sign | null) => void; noneLabel: string }) {
  const t = useT();
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <AppText variant="smallStrong">{label}</AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} accessibilityLabel={label}>
        <Chip small label={noneLabel} selected={value === null} onPress={() => onChange(null)} />
        {SIGNS.map((s) => (
          <Chip
            key={s}
            small
            label={`${SIGN_GLYPHS[s]} ${t(`signNames.${s}`)}`}
            accessibilityLabel={t(`signNames.${s}`)}
            selected={value === s}
            onPress={() => onChange(s)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles(() => ({
  wrap: { gap: space.sm },
  row: { gap: space.sm, paddingRight: space.lg },
}));
