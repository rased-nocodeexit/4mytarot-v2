import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { Icon } from '@/ui/Icon';
import { Animate } from '@/ui/motion';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

/** Questions and answers as an accordion (one open at a time), screen-reader friendly. */
export function Faq({ title, items }: { title?: string; items: readonly { question: string; answer: string }[] }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [open, setOpen] = useState<number | null>(null);
  if (!items.length) return null;
  return (
    <View style={styles.wrap}>
      {title ? <AppText variant="heading">{title}</AppText> : null}
      <Animate style={styles.card}>
        {items.map((item, i) => {
          const expanded = open === i;
          return (
            <View key={i} style={i > 0 ? styles.divider : undefined}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                accessibilityLabel={item.question}
                onPress={() => {
                  haptics.select();
                  setOpen(expanded ? null : i);
                }}
                style={({ pressed }) => [styles.question, pressed && styles.pressed]}
              >
                <AppText variant="bodyStrong" style={styles.flex}>
                  {item.question}
                </AppText>
                <Icon name={expanded ? 'remove' : 'add'} size={20} color={colors.accent} />
              </Pressable>
              {expanded ? (
                <AppText style={styles.answer} muted>
                  {item.answer}
                </AppText>
              ) : null}
            </View>
          );
        })}
      </Animate>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: { gap: space.md },
  card: { borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, overflow: 'hidden' },
  divider: { borderTopWidth: 1, borderTopColor: c.line },
  question: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT + 8, paddingVertical: space.md, paddingHorizontal: space.lg },
  pressed: { backgroundColor: c.surfaceSunken },
  flex: { flex: 1 },
  answer: { paddingHorizontal: space.lg, paddingBottom: space.lg },
}));
