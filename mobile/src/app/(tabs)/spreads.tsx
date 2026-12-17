import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { SpreadRow } from '@/features/SpreadRow';
import type { StringKey } from '@/i18n/types';
import { useContent } from '@/state/content';
import { useT } from '@/state/settings';
import { Chip } from '@/ui/Chip';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

const CATEGORY_ORDER = ['love', 'career', 'decision', 'personal', 'spiritual', 'annual'];

/** All spreads with a category filter; premium ones are shown, locked ("coming soon in the app"). */
export default function Spreads() {
  const t = useT();
  const { content } = useContent();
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
        <AppText variant="display">{t('spreads.title')}</AppText>
        <AppText muted>{t('spreads.intro')}</AppText>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} style={styles.filterBar}>
        <Chip label={t('spreads.all')} selected={category === null} onPress={() => setCategory(null)} />
        {categories.map((c) => (
          <Chip key={c} label={t(`spreads.categories.${c}` as StringKey)} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>

      {list.map((spread) => (
        <View key={spread.id} style={styles.item}>
          <SpreadRow
            spread={spread}
            expanded={openLocked === spread.id}
            onPress={() =>
              spread.access === 'free'
                ? router.push({ pathname: '/draw/[spread]', params: { spread: spread.id } })
                : setOpenLocked(openLocked === spread.id ? null : spread.id)
            }
          />
          {openLocked === spread.id && (
            <Panel tone="accent">
              <AppText variant="bodyStrong">{t('spreads.lockedTitle')}</AppText>
              <AppText variant="small">{t('spreads.lockedText')}</AppText>
            </Panel>
          )}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.sm },
  filterBar: { marginHorizontal: -space.xl, flexGrow: 0 },
  filters: { gap: space.sm, paddingHorizontal: space.xl },
  item: { gap: space.sm },
});
