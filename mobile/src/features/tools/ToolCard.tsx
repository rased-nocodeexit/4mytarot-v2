import { View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { useContent } from '@/state/content';
import { useT } from '@/state/settings';
import { FlipCard } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** A drawn tool card: face down until tapped (the ritual of the spreads), then its name. */
export function ToolCard({
  cardId,
  revealed,
  onReveal,
  width,
  caption,
}: {
  cardId: number;
  revealed: boolean;
  onReveal: () => void;
  width: number;
  caption?: string;
}) {
  const t = useT();
  const styles = useStyles();
  const { card } = useContent();
  const info = card(cardId);
  if (!info) return null;
  return (
    <View style={[styles.slot, { width }]}>
      <FlipCard
        cardKey={info.key}
        reversed={false}
        revealed={revealed}
        width={width}
        onReveal={() => {
          haptics.flip();
          onReveal();
        }}
        hiddenLabel={caption ? `${caption}: ${t('tools.faceDown')}` : t('tools.faceDown')}
        hiddenHint={t('today.revealHint')}
        revealedLabel={caption ? `${caption}: ${info.name}` : info.name}
      />
      {caption ? (
        <AppText variant="caption" center numberOfLines={2}>
          {caption}
        </AppText>
      ) : null}
      {revealed ? (
        <AppText variant="bodyStrong" center>
          {info.name}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  slot: { alignItems: 'center', gap: space.xs },
}));
