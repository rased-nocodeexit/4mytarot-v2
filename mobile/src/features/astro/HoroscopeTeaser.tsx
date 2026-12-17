import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { Sign } from '@/lib/astro';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

import { useHoroscope } from './hooks';

/** The first lines of today's horoscope for a sign, with a link to the full text. */
export function HoroscopeTeaser({ sign }: { sign: Sign }) {
  const t = useT();
  const day = useHoroscope(sign, 'day');
  const first = day.data?.sections[0]?.paragraphs[0] ?? null;
  return (
    <View style={styles.wrap}>
      {first ? (
        <AppText variant="small" numberOfLines={4}>
          {first}
        </AppText>
      ) : day.status === 'loading' ? (
        <AppText variant="small" muted>
          {t('common.loading')}
        </AppText>
      ) : (
        <AppText variant="small" muted>
          {t('explore.offlineNote')}
        </AppText>
      )}
      <Button kind="secondary" label={t('explore.openHoroscope')} onPress={() => router.push(`/horoscope/${sign}`)} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.md },
});
