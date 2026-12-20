import { Pressable, View } from 'react-native';

import { haptics } from '@/lib/haptics';

import { Icon } from './Icon';
import { HeaderTitleAnchor } from './LargeTitle';
import { AppText } from './Text';
import { makeStyles } from './ThemeProvider';
import { HIT, space } from './theme';

/** Title of a section on a screen, with an optional "see all" action on the right. */
export function SectionHeader({ title, eyebrow, action, onAction, text }: { title: string; eyebrow?: string; action?: string; onAction?: () => void; text?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.titles}>
          {eyebrow ? <AppText variant="eyebrow">{eyebrow}</AppText> : null}
          <AppText variant="heading" accessibilityRole="header">
            {title}
          </AppText>
        </View>
        {action && onAction ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${action}: ${title}`}
            hitSlop={8}
            onPress={() => {
              haptics.tap();
              onAction();
            }}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          >
            <AppText variant="smallStrong" accent>
              {action}
            </AppText>
            <Icon name="chevron-forward" size={14} />
          </Pressable>
        ) : null}
      </View>
      {text ? (
        <AppText variant="small" muted>
          {text}
        </AppText>
      ) : null}
    </View>
  );
}

/**
 * Screen title block (large serif title, optional eyebrow and lead). On a pushed screen the
 * header's own title stays hidden until this one has scrolled away (`headerTitle`: what the
 * header shows then, by default the same title).
 */
export function PageTitle({ eyebrow, title, lead, center, headerTitle }: { eyebrow?: string; title: string; lead?: string; center?: boolean; headerTitle?: string }) {
  const styles = useStyles();
  return (
    <View style={[styles.page, center && styles.center]}>
      {eyebrow ? (
        <AppText variant="eyebrow" center={center}>
          {eyebrow}
        </AppText>
      ) : null}
      <HeaderTitleAnchor title={headerTitle ?? title}>
        <AppText variant="display" center={center}>
          {title}
        </AppText>
      </HeaderTitleAnchor>
      {lead ? (
        <AppText muted center={center}>
          {lead}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  wrap: { gap: space.xs, marginTop: space.sm },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  titles: { flex: 1, gap: 2 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: HIT - 12, paddingBottom: 2 },
  pressed: { opacity: 0.7 },
  page: { gap: space.sm },
  center: { alignItems: 'center' },
}));
