import { View } from 'react-native';

import type { ContentCard, ContentPosition } from '@/content/types';
import { useT } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Panel } from '@/ui/Panel';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** One position of a reading: where it sits in the spread, the card and its meaning there. */
export function ResultCard({
  index,
  position,
  card,
  reversed,
  personal,
}: {
  index: number;
  position: ContentPosition;
  card: ContentCard;
  reversed: boolean;
  /** The personal interpretation of this position, once received. */
  personal?: { text: string; reflection: string } | null;
}) {
  const t = useT();
  const styles = useStyles();
  return (
    <Panel>
      <View style={styles.head}>
        <CardImage cardKey={card.key} reversed={reversed} width={72} label={`${card.name}${reversed ? `, ${t('common.reversed')}` : ''}`} />
        <View style={styles.headText}>
          <AppText variant="eyebrow">{t('draw.position', { n: index + 1 })}</AppText>
          <AppText variant="heading">{position.label}</AppText>
          <AppText variant="small" muted>
            {position.description}
          </AppText>
        </View>
      </View>
      <View style={styles.divider} />
      <View style={styles.nameRow}>
        <AppText variant="bodyStrong" style={styles.name}>
          {card.name}
        </AppText>
        {reversed ? <Badge label={t('common.reversed')} tone="neutral" /> : null}
      </View>
      <AppText variant="small" accent>
        {(reversed ? card.keywords.reversed : card.keywords.upright).join(' · ')}
      </AppText>
      <AppText>{reversed ? card.meaning.reversed : card.meaning.upright}</AppText>
      {personal ? (
        <View style={styles.personal}>
          <AppText variant="eyebrow">{t('draw.personalTitle')}</AppText>
          <AppText>{personal.text}</AppText>
          <AppText variant="small" muted style={styles.reflection}>
            {t('draw.reflectionQuestion')}: {personal.reflection}
          </AppText>
        </View>
      ) : null}
    </Panel>
  );
}

const useStyles = makeStyles((c) => ({
  head: { flexDirection: 'row', gap: space.lg },
  headText: { flex: 1, gap: space.xs },
  divider: { height: 1, backgroundColor: c.line },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  name: { flexShrink: 1 },
  personal: { gap: space.xs, paddingTop: space.sm, borderTopWidth: 1, borderTopColor: c.line },
  reflection: { fontStyle: 'italic' },
}));
