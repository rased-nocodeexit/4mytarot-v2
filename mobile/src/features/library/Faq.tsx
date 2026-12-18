import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { Icon } from '@/ui/Icon';
import { Animate } from '@/ui/motion';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

/** Questions that open one at a time (accordion), announced as expanded/collapsed. */
export function Faq({ items }: { items: readonly { question: string; answer: string }[] }) {
  const styles = useStyles();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Animate style={styles.group}>
      {items.map((item, i) => {
        const expanded = open === i;
        return (
          <View key={i} style={[styles.item, i > 0 && styles.divider]}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={item.question}
              onPress={() => {
                haptics.select();
                setOpen(expanded ? null : i);
              }}
              style={({ pressed }) => [styles.head, pressed && styles.pressed]}
            >
              <AppText variant="bodyStrong" style={styles.question}>
                {item.question}
              </AppText>
              <Icon name={expanded ? 'remove' : 'add'} size={20} />
            </Pressable>
            {expanded ? (
              <AppText muted style={styles.answer}>
                {item.answer}
              </AppText>
            ) : null}
          </View>
        );
      })}
    </Animate>
  );
}

const useStyles = makeStyles((c) => ({
  group: { borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, overflow: 'hidden' },
  item: { paddingHorizontal: space.lg },
  divider: { borderTopWidth: 1, borderTopColor: c.line },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT + 8, paddingVertical: space.md },
  question: { flex: 1 },
  answer: { paddingBottom: space.lg },
  pressed: { opacity: 0.7 },
}));
