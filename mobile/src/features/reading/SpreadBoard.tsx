import { Pressable, View } from 'react-native';

import type { SpreadDiagram } from '@/content/types';
import { CardImage, FlipCard } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { fonts } from '@/ui/theme';

import { boardLayout, type BoardSlot } from './logic';

export interface BoardCard {
  /** Image key of the card (null: no card there yet). */
  cardKey: string | null;
  reversed: boolean;
  revealed: boolean;
  /** Screen-reader text of the face-down / revealed card. */
  hiddenLabel: string;
  revealedLabel: string;
  hiddenHint?: string;
  onReveal?: () => void;
  onPress?: () => void;
}

/**
 * The spread laid out as on the website's spread pages (diagram geometry from the content):
 * cards at their places, the crossing card of the Celtic Cross laid across, numbered badges in
 * reading order. Without `cards` it draws the empty diagram (outlines and numbers).
 */
export function SpreadBoard({
  diagram,
  width,
  cards,
  label,
  showOptional = true,
}: {
  diagram: SpreadDiagram;
  width: number;
  cards?: readonly (BoardCard | null)[];
  /** Screen-reader name of the board. */
  label: string;
  showOptional?: boolean;
}) {
  const styles = useStyles();
  const layout = boardLayout(diagram, width);
  const badge = Math.max(18, Math.min(26, Math.round(layout.cardWidth * 0.36)));
  return (
    <View accessibilityLabel={label} style={[styles.board, { width: layout.width, height: layout.height }]}>
      {layout.slots.map((slot) => {
        if (slot.optional && !showOptional) return null;
        const card = cards?.[slot.index] ?? null;
        return <Slot key={slot.index} slot={slot} card={card} />;
      })}
      {layout.slots.map((slot) =>
        slot.optional && !showOptional ? null : (
          <View
            key={`b${slot.index}`}
            pointerEvents="none"
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
            style={[
              styles.badge,
              cards?.[slot.index]?.cardKey ? styles.badgeOnCard : null,
              {
                width: badge,
                height: badge,
                borderRadius: badge / 2,
                left: badgeLeft(slot, !!cards?.[slot.index]?.cardKey, badge),
                top: badgeTop(slot, !!cards?.[slot.index]?.cardKey, badge),
              },
            ]}
          >
            <AppText
              style={[styles.badgeText, cards?.[slot.index]?.cardKey ? styles.badgeTextOnCard : null, { fontSize: badge * 0.5, lineHeight: badge * 0.62 }]}
              maxFontSizeMultiplier={1}
            >
              {slot.index + 1}
            </AppText>
          </View>
        ),
      )}
    </View>
  );
}

/** On an empty diagram the number sits at the diagram's label point; on a card face, at its top corner. */
function badgeLeft(slot: BoardSlot, onCard: boolean, size: number) {
  if (!onCard || slot.rotation === 90 || slot.badgeY !== slot.top + slot.height / 2) return slot.badgeX - size / 2;
  return slot.left - size * 0.3;
}

function badgeTop(slot: BoardSlot, onCard: boolean, size: number) {
  if (!onCard || slot.rotation === 90 || slot.badgeY !== slot.top + slot.height / 2) return slot.badgeY - size / 2;
  return slot.top - size * 0.3;
}

function Slot({ slot, card }: { slot: BoardSlot; card: BoardCard | null }) {
  const styles = useStyles();
  const frame = {
    left: slot.left,
    top: slot.top,
    width: slot.width,
    height: slot.height,
    transform: slot.rotation === 90 ? [{ rotate: '90deg' }] : undefined,
  };
  if (!card?.cardKey) {
    return <View style={[styles.slot, slot.optional && styles.optional, frame]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden />;
  }
  if (card.onReveal || !card.revealed) {
    return (
      <View style={[styles.place, frame]}>
        <FlipCard
          cardKey={card.cardKey}
          reversed={card.reversed}
          revealed={card.revealed}
          width={slot.width}
          onReveal={card.onReveal}
          hiddenLabel={card.hiddenLabel}
          hiddenHint={card.hiddenHint}
          revealedLabel={card.revealedLabel}
        />
      </View>
    );
  }
  const image = <CardImage cardKey={card.cardKey} reversed={card.reversed} width={slot.width} label={card.revealedLabel} />;
  return (
    <View style={[styles.place, frame]}>
      {card.onPress ? (
        <Pressable accessibilityRole="button" accessibilityLabel={card.revealedLabel} onPress={card.onPress} style={({ pressed }) => pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] }}>
          {image}
        </Pressable>
      ) : (
        image
      )}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  board: { alignSelf: 'center' },
  slot: {
    position: 'absolute',
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: c.lineStrong,
    backgroundColor: c.accentSoft,
  },
  optional: { opacity: 0.6 },
  place: { position: 'absolute' },
  badge: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.surfaceFloat,
    borderWidth: 1,
    borderColor: c.lineStrong,
  },
  badgeOnCard: { backgroundColor: c.accent, borderColor: c.accent },
  badgeText: { fontFamily: fonts.bodySemiBold, color: c.accent, textAlign: 'center', fontVariant: ['tabular-nums'] },
  badgeTextOnCard: { color: c.accentInk },
}));
