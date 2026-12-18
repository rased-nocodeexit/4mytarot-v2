import { View } from 'react-native';

import type { CompatRating } from '@/api/compatTypes';
import { Badge } from '@/ui/Badge';
import { ScoreBar, ScoreRing } from '@/ui/Score';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** The headline result of a comparison: a gold score ring, the rating and the dynamics. */
export function ScoreHeadline({
  score,
  label,
  dynamics,
  rating,
  ratingLabel,
  extra,
}: {
  score: number;
  label: string;
  dynamics?: string;
  rating?: CompatRating;
  ratingLabel?: string;
  extra?: string;
}) {
  const styles = useStyles();
  const { tablet } = useLayout();
  return (
    <View style={styles.head}>
      <ScoreRing value={score} size={tablet ? 148 : 128} label={label} />
      <View style={styles.headText}>
        <AppText variant="eyebrow" center>
          {label}
        </AppText>
        {dynamics ? (
          <AppText variant="heading" center>
            {dynamics}
          </AppText>
        ) : null}
        <View style={styles.badges}>
          {ratingLabel ? <Badge label={ratingLabel} tone={rating === 'veryGood' ? 'premium' : rating === 'good' ? 'free' : 'neutral'} /> : null}
          {extra ? <Badge label={extra} tone="success" icon="triangle-outline" /> : null}
        </View>
      </View>
    </View>
  );
}

/** Sub-scores as labelled bars. */
export function ScoreBars({ items }: { items: { label: string; value: number }[] }) {
  const styles = useStyles();
  return (
    <View style={styles.bars}>
      {items.map((i) => (
        <ScoreBar key={i.label} label={i.label} value={i.value} />
      ))}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  head: { alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  headText: { alignItems: 'center', gap: space.xs },
  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm, marginTop: space.xs },
  bars: { gap: space.md },
}));
