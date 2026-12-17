import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { PURCHASES_ENABLED } from '@/config';
import type { ContentSpread } from '@/content/types';
import { useT } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { colors, radius, space } from '@/ui/theme';

/** One spread in a list: name, short description, card count and Free/Premium (a lock while it is closed for this account). */
export function SpreadRow({ spread, onPress, expanded, locked }: { spread: ContentSpread; onPress: () => void; expanded?: boolean; locked: boolean }) {
  const t = useT();
  const premium = spread.access === 'premium';
  const accessLabel = !premium ? t('common.free') : !locked ? t('spreads.unlockedA11y') : PURCHASES_ENABLED ? t('spreads.lockedA11yPremium') : t('spreads.lockedA11y');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${spread.name}, ${t('common.cards', { count: spread.cardCount })}, ${accessLabel}`}
      accessibilityHint={spread.description}
      accessibilityState={locked ? { expanded: !!expanded } : undefined}
      onPress={onPress}
      style={({ pressed }) => [styles.row, locked && styles.locked, pressed && styles.pressed]}
    >
      <View style={styles.stack} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <CardImage cardKey={null} width={34} style={styles.back2} />
        <CardImage cardKey={null} width={34} style={styles.back1} />
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="bodyStrong" style={styles.name}>
            {spread.name}
          </AppText>
          {locked ? <Ionicons name="lock-closed" size={16} color={colors.accent} /> : null}
        </View>
        <AppText variant="small" muted numberOfLines={3}>
          {spread.description}
        </AppText>
        <View style={styles.meta}>
          <Badge label={premium ? t('common.premium') : t('common.free')} tone={premium ? 'premium' : 'free'} />
          <AppText variant="caption">{t('common.cards', { count: spread.cardCount })}</AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: space.lg,
    padding: space.lg,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  locked: { backgroundColor: colors.surface },
  pressed: { opacity: 0.85 },
  stack: { width: 50, height: 60, marginTop: 2 },
  back1: { position: 'absolute', left: 0, top: 4, transform: [{ rotate: '-8deg' }] },
  back2: { position: 'absolute', left: 14, top: 0, transform: [{ rotate: '8deg' }] },
  body: { flex: 1, gap: space.xs + 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { flexShrink: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: 2 },
});
