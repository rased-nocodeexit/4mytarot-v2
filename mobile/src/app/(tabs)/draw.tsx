import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { PURCHASES_ENABLED } from '@/config';
import { SpreadRow } from '@/features/SpreadRow';
import type { StringKey } from '@/i18n/types';
import { spreadAccess } from '@/lib/access';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useT } from '@/state/settings';
import { Chip } from '@/ui/Chip';
import { NavRow } from '@/ui/NavRow';
import { Button } from '@/ui/Button';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

const CATEGORY_ORDER = ['love', 'career', 'decision', 'personal', 'spiritual', 'annual'];

/**
 * Draw: the quick card tools (yes/no, love tarot) and all spreads with a category filter. Premium spreads open for accounts with premium (from the
 * website or a store); otherwise they show what Premium is and lead to the paywall, or, while
 * in-app purchases are off, the "coming soon in the app" note.
 */
export default function Draw() {
  const t = useT();
  const { content } = useContent();
  const { entitlements } = useAuth();
  const [category, setCategory] = useState<string | null>(null);
  const [openLocked, setOpenLocked] = useState<string | null>(null);

  const categories = useMemo(() => {
    const present = new Set(content.spreads.flatMap((s) => s.categories));
    return CATEGORY_ORDER.filter((c) => present.has(c));
  }, [content.spreads]);

  const list = category ? content.spreads.filter((s) => s.categories.includes(category)) : content.spreads;

  return (
    <Screen>
      <View style={styles.head}>
        <AppText variant="display">{t('draw.title')}</AppText>
        <AppText muted>{t('draw.intro')}</AppText>
      </View>

      <View style={styles.item}>
        <NavRow icon="help-circle-outline" title={t('explore.yesNo')} text={t('explore.yesNoText')} onPress={() => router.push('/tools/yes-no')} />
        <NavRow icon="heart-outline" title={t('explore.love')} text={t('explore.loveText')} onPress={() => router.push('/tools/love')} />
      </View>

      <AppText variant="eyebrow" accessibilityRole="header">
        {t('spreads.title')}
      </AppText>
      <AppText variant="small" muted>
        {t('spreads.intro')}
      </AppText>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} style={styles.filterBar}>
        <Chip label={t('spreads.all')} selected={category === null} onPress={() => setCategory(null)} />
        {categories.map((c) => (
          <Chip key={c} label={t(`spreads.categories.${c}` as StringKey)} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>

      {list.map((spread) => {
        const access = spreadAccess(spread, entitlements);
        return (
          <View key={spread.id} style={styles.item}>
            <SpreadRow
              spread={spread}
              locked={!access.open}
              expanded={openLocked === spread.id}
              onPress={() =>
                access.open
                  ? router.push({ pathname: '/draw/[spread]', params: { spread: spread.id } })
                  : setOpenLocked(openLocked === spread.id ? null : spread.id)
              }
            />
            {openLocked === spread.id && !access.open && (
              <Panel tone="accent">
                {PURCHASES_ENABLED ? (
                  <>
                    <AppText variant="bodyStrong">{t('spreads.premiumTitle')}</AppText>
                    <AppText variant="small">{access.needs === 'subscription' ? t('spreads.subscriptionText') : t('spreads.premiumText')}</AppText>
                    <Button label={t('spreads.unlockButton')} onPress={() => router.push({ pathname: '/paywall', params: { spread: spread.id } })} />
                  </>
                ) : (
                  <>
                    <AppText variant="bodyStrong">{t('spreads.lockedTitle')}</AppText>
                    <AppText variant="small">{t('spreads.lockedText')}</AppText>
                  </>
                )}
              </Panel>
            )}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.sm },
  filterBar: { marginHorizontal: -space.xl, flexGrow: 0 },
  filters: { gap: space.sm, paddingHorizontal: space.xl },
  item: { gap: space.sm },
});
