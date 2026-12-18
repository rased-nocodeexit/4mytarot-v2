import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { Icon } from '@/ui/Icon';
import { Animate } from '@/ui/motion';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

/** Questions and answers that open one by one (the website's FAQ blocks). */
export function Faq({ items }: { items: readonly { question: string; answer: string }[] }) {
  const styles = useStyles();
  return (
    <View style={styles.list}>
      {items.map((item, i) => (
        <FaqItem key={i} question={item.question} answer={item.answer} />
      ))}
    </View>
  );
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <Animate style={styles.item}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={question}
        onPress={() => {
          haptics.select();
          setOpen((v) => !v);
        }}
        style={({ pressed }) => [styles.head, pressed && styles.pressed]}
      >
        <AppText variant="bodyStrong" style={styles.flex}>
          {question}
        </AppText>
        <Icon name={open ? 'remove' : 'add'} size={20} color={colors.accent} />
      </Pressable>
      {open ? (
        <AppText variant="small" muted style={styles.answer}>
          {answer}
        </AppText>
      ) : null}
    </Animate>
  );
}

const useStyles = makeStyles((c) => ({
  list: { borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, overflow: 'hidden' },
  item: { borderBottomWidth: 1, borderBottomColor: c.line },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT + 8, paddingHorizontal: space.lg, paddingVertical: space.md },
  pressed: { opacity: 0.75 },
  flex: { flex: 1 },
  answer: { paddingHorizontal: space.lg, paddingBottom: space.lg },
}));
