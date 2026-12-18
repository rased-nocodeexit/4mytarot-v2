import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Icon, type IconName } from '@/ui/Icon';
import { Panel } from '@/ui/Panel';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** A tappable tile of the Explore hub: icon disc, title, one line. */
export function ExploreTile({ icon, title, text, onPress, badge }: { icon: IconName; title: string; text: string; onPress: () => void; badge?: ReactNode }) {
  const styles = useStyles();
  return (
    <Panel onPress={onPress} accessibilityLabel={`${title}. ${text}`} style={styles.tile} dense>
      <View style={styles.head}>
        <View style={styles.disc}>
          <Icon name={icon} size={20} />
        </View>
        {badge}
      </View>
      <AppText variant="bodyStrong">{title}</AppText>
      <AppText variant="caption">{text}</AppText>
    </Panel>
  );
}

/**
 * Tiles in columns: two on phones (one with very large text), three on tablets. The last row
 * is filled up so every tile has the same width.
 */
export function TileGrid({ children }: { children: ReactNode[] }) {
  const styles = useStyles();
  const { tablet, largeText } = useLayout();
  const cols = largeText ? 1 : tablet ? 3 : 2;
  const items = children.filter(Boolean);
  const rows: ReactNode[][] = [];
  for (let i = 0; i < items.length; i += cols) rows.push(items.slice(i, i + cols));
  return (
    <View style={styles.grid}>
      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((item, i) => (
            <View key={i} style={styles.cell}>
              {item}
            </View>
          ))}
          {Array.from({ length: cols - row.length }, (_, i) => (
            <View key={`f${i}`} style={styles.cell} />
          ))}
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  tile: { flex: 1, padding: space.lg, gap: space.xs + 2 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.xs },
  disc: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: c.accentSoft,
    borderWidth: 1,
    borderColor: c.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { gap: space.md },
  row: { flexDirection: 'row', gap: space.md },
  cell: { flex: 1 },
}));
