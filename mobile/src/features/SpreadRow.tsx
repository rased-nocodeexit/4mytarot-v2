import { Pressable, View } from 'react-native';

import { PURCHASES_ENABLED } from '@/config';
import type { ContentSpread } from '@/content/types';
import { SpreadBoard } from '@/features/reading/SpreadBoard';
import { haptics } from '@/lib/haptics';
import { useT } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Icon } from '@/ui/Icon';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

const THUMB = 72;

/**
 * One spread in a list: a small drawing of its layout, name, short description, card count and
 * Free/Premium (a lock while it is closed for this account).
 */
export function SpreadRow({ spread, onPress, locked, badgeLabel }: { spread: ContentSpread; onPress: () => void; locked: boolean; badgeLabel?: string }) {
  const t = useT();
  const styles = useStyles();
  const { colors } = useTheme();
  const premium = spread.access === 'premium';
  const accessLabel = !premium ? t('common.free') : !locked ? t('spreads.unlockedA11y') : PURCHASES_ENABLED ? t('spreads.lockedA11yPremium') : t('spreads.lockedA11y');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${spread.name}, ${t('common.cards', { count: spread.cardCount })}, ${accessLabel}`}
      accessibilityHint={spread.description}
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      style={({ pressed }) => [styles.row, locked && styles.locked, pressed && styles.pressed]}
    >
      <View style={styles.thumb} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {spread.diagram ? (
          <SpreadBoard diagram={spread.diagram} width={THUMB} label="" />
        ) : (
          <>
            <CardImage cardKey={null} width={30} style={styles.back2} />
            <CardImage cardKey={null} width={30} style={styles.back1} />
          </>
        )}
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="bodyStrong" style={styles.name}>
            {spread.name}
          </AppText>
          {locked ? <Icon name="lock-closed" size={15} /> : <Icon name="chevron-forward" size={16} color={colors.inkMuted} />}
        </View>
        <AppText variant="small" muted numberOfLines={2}>
          {spread.description}
        </AppText>
        <View style={styles.meta}>
          <Badge label={badgeLabel ?? (premium ? t('common.premium') : t('common.free'))} tone={premium ? 'premium' : 'free'} />
          <AppText variant="caption">{t('common.cards', { count: spread.cardCount })}</AppText>
        </View>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.md + 2,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
  },
  locked: { backgroundColor: c.surface },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  thumb: { width: THUMB, minHeight: 64, alignItems: 'center', justifyContent: 'center' },
  back1: { position: 'absolute', left: 14, top: 8, transform: [{ rotate: '-8deg' }] },
  back2: { position: 'absolute', left: 28, top: 4, transform: [{ rotate: '8deg' }] },
  body: { flex: 1, gap: space.xs + 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { flexShrink: 1, flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: 2 },
}));
