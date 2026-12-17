import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { SpreadRow } from '@/features/SpreadRow';
import { useContent } from '@/state/content';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

/** Draw: the free spreads, ready to lay. */
export default function Draw() {
  const t = useT();
  const { content } = useContent();
  const free = content.spreads.filter((s) => s.access === 'free');
  return (
    <Screen>
      <View style={styles.head}>
        <AppText variant="display">{t('draw.title')}</AppText>
        <AppText muted>{t('draw.intro')}</AppText>
      </View>
      <AppText variant="eyebrow">{t('draw.freeSpreads')}</AppText>
      {free.map((spread) => (
        <SpreadRow key={spread.id} spread={spread} onPress={() => router.push({ pathname: '/draw/[spread]', params: { spread: spread.id } })} />
      ))}
      <Button kind="secondary" label={t('draw.allSpreads')} onPress={() => router.navigate('/spreads')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.sm },
});
