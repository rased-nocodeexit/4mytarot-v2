import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { SpreadRow } from '@/features/SpreadRow';
import { spreadAccess } from '@/lib/access';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

/** Draw: the spreads this account can lay now (free ones, and premium ones with premium). */
export default function Draw() {
  const t = useT();
  const { content } = useContent();
  const { entitlements } = useAuth();
  const free = content.spreads.filter((s) => s.access === 'free');
  const premium = content.spreads.filter((s) => s.access === 'premium' && spreadAccess(s, entitlements).open);
  const open = (id: string) => router.push({ pathname: '/draw/[spread]', params: { spread: id } });
  return (
    <Screen>
      <View style={styles.head}>
        <AppText variant="display">{t('draw.title')}</AppText>
        <AppText muted>{t('draw.intro')}</AppText>
      </View>
      <AppText variant="eyebrow">{t('draw.freeSpreads')}</AppText>
      {free.map((spread) => (
        <SpreadRow key={spread.id} spread={spread} locked={false} onPress={() => open(spread.id)} />
      ))}
      {premium.length > 0 && <AppText variant="eyebrow">{t('common.premium')}</AppText>}
      {premium.map((spread) => (
        <SpreadRow key={spread.id} spread={spread} locked={false} onPress={() => open(spread.id)} />
      ))}
      <Button kind="secondary" label={t('draw.allSpreads')} onPress={() => router.navigate('/spreads')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.sm },
});
