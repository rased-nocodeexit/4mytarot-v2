import { router } from 'expo-router';
import { View } from 'react-native';

import { useContent } from '@/state/content';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Panel } from '@/ui/Panel';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** A result card of the birth / year card tools: label, image, name, text, lexicon link. */
export function MajorCard({ label, cardId, text, tone = 'raised' }: { label: string; cardId: number; text: string; tone?: 'raised' | 'accent' | 'feature' }) {
  const t = useT();
  const styles = useStyles();
  const { card } = useContent();
  const info = card(cardId);
  if (!info) return null;
  return (
    <Panel tone={tone}>
      <View style={styles.row}>
        <CardImage cardKey={info.key} width={92} label={info.name} />
        <View style={styles.body}>
          <AppText variant="eyebrow" accessibilityRole="header">
            {label}
          </AppText>
          <AppText variant="title">{info.name}</AppText>
        </View>
      </View>
      <AppText>{text}</AppText>
      <Button kind="ghost" small trailingIcon="arrow-forward" label={t('tools.openLexicon')} onPress={() => router.push(`/card/${cardId}`)} />
    </Panel>
  );
}

const useStyles = makeStyles(() => ({
  row: { flexDirection: 'row', gap: space.lg, alignItems: 'center' },
  body: { flex: 1, gap: space.xs },
}));
