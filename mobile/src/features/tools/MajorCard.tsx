import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useContent } from '@/state/content';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Panel } from '@/ui/Panel';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

/** A result card of the birth / year card tools: label, image, name, text, lexicon link. */
export function MajorCard({ label, cardId, text, tone = 'raised' }: { label: string; cardId: number; text: string; tone?: 'raised' | 'accent' }) {
  const t = useT();
  const { card } = useContent();
  const info = card(cardId);
  if (!info) return null;
  return (
    <Panel tone={tone}>
      <AppText variant="eyebrow" accessibilityRole="header">
        {label}
      </AppText>
      <View style={styles.row}>
        <CardImage cardKey={info.key} width={72} label={info.name} />
        <AppText variant="heading" style={styles.body}>
          {info.name}
        </AppText>
      </View>
      <AppText>{text}</AppText>
      <Button kind="ghost" label={t('tools.openLexicon')} onPress={() => router.push(`/card/${cardId}`)} />
    </Panel>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.lg, alignItems: 'center' },
  body: { flex: 1 },
});
