import { router } from 'expo-router';
import { View } from 'react-native';

import type { Sign } from '@/lib/astro';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Skeleton } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

import { useHoroscope } from './hooks';

/** The first lines of today's horoscope for a sign, with a link to the full text. */
export function HoroscopeTeaser({ sign, button = true }: { sign: Sign; button?: boolean }) {
  const t = useT();
  const styles = useStyles();
  const day = useHoroscope(sign, 'day');
  const first = day.data?.sections[0]?.paragraphs[0] ?? null;
  return (
    <View style={styles.wrap}>
      {first ? (
        <AppText numberOfLines={4}>{first}</AppText>
      ) : day.status === 'loading' ? (
        <View style={styles.lines}>
          <Skeleton height={13} />
          <Skeleton height={13} />
          <Skeleton width="70%" height={13} />
        </View>
      ) : (
        <AppText variant="small" muted>
          {t('explore.offlineNote')}
        </AppText>
      )}
      {button ? (
        <Button kind="secondary" small trailingIcon="arrow-forward" label={t('explore.openHoroscope')} onPress={() => router.push(`/horoscope/${sign}`)} />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  wrap: { gap: space.md },
  lines: { gap: space.sm },
}));
