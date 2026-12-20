import { View } from 'react-native';

import { SIGN_GLYPHS, SIGNS, type Sign } from '@/lib/astro';
import { useT } from '@/state/settings';
import { Chip } from '@/ui/Chip';
import { Icon, type IconName } from '@/ui/Icon';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/**
 * One sign chosen by hand (the website's sign select of the astro profile's manual mode):
 * "not selected" and the twelve signs as chips that wrap, the chosen one filled.
 */
export function SignChoice({
  label,
  hint,
  icon,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  icon: IconName;
  value: Sign | null;
  onChange: (sign: Sign | null) => void;
}) {
  const t = useT();
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Icon name={icon} size={16} />
        <AppText variant="bodyStrong" accessibilityRole="header">
          {label}
        </AppText>
      </View>
      {hint ? (
        <AppText variant="small" muted>
          {hint}
        </AppText>
      ) : null}
      <View style={styles.chips} accessibilityLabel={label}>
        <Chip small label={t('astroPlus.web.astroProfile.noSelection')} selected={value === null} onPress={() => onChange(null)} accessibilityLabel={`${label}: ${t('astroPlus.web.astroProfile.noSelection')}`} />
        {SIGNS.map((s) => (
          <Chip key={s} small label={`${SIGN_GLYPHS[s]} ${t(`signNames.${s}`)}`} accessibilityLabel={`${label}: ${t(`signNames.${s}`)}`} selected={value === s} onPress={() => onChange(s)} />
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles(() => ({
  wrap: { gap: space.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
}));
