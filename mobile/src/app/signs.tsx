import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { useSigns } from '@/features/astro/hooks';
import { SignGlyph } from '@/features/astro/SignGlyph';
import { SIGNS } from '@/lib/astro';
import { useBirth } from '@/state/birth';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** The twelve zodiac signs as cards (glyph, name, dates, element); each opens the sign's page. */
export default function SignsScreen() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet, largeText } = useLayout();
  const { sign: mySign } = useBirth();
  const signs = useSigns();
  const cols = largeText ? 1 : tablet ? 3 : 2;
  const md = (s: string) => {
    const [m, d] = s.split('-').map(Number);
    return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, m - 1, d)));
  };
  const rows = Array.from({ length: Math.ceil(SIGNS.length / cols) }, (_, r) => SIGNS.slice(r * cols, r * cols + cols));

  return (
    <Screen underHeader wide={tablet} onRefresh={signs.reload} refreshing={false}>
      <AppText muted>{t('signs.intro')}</AppText>
      <View style={styles.grid}>
        {rows.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((s, i) => {
              const info = signs.data?.western.find((w) => w.key === s);
              const name = info?.name ?? t(`signNames.${s}`);
              const dates = info ? t('signs.dates', { from: md(info.dates.from), to: md(info.dates.to) }) : '';
              return (
                <Appear key={s} index={r * cols + i} style={styles.cell}>
                  <Panel
                    onPress={() => router.push(`/sign/${s}` as Href)}
                    accessibilityLabel={[name, dates, info?.element.name, s === mySign ? t('horoscope.yourSign') : null].filter(Boolean).join(', ')}
                    tone={s === mySign ? 'feature' : 'raised'}
                    style={styles.card}
                    dense
                  >
                    <View style={styles.head}>
                      <SignGlyph sign={s} size={44} solid={s === mySign} />
                      {s === mySign ? <Badge label={t('horoscope.yourSign')} tone="premium" /> : null}
                    </View>
                    <AppText variant="heading">{name}</AppText>
                    {info ? (
                      <AppText variant="caption">
                        {dates} · {info.element.name}
                      </AppText>
                    ) : null}
                  </Panel>
                </Appear>
              );
            })}
            {Array.from({ length: cols - row.length }, (_, i) => (
              <View key={`f${i}`} style={styles.cell} />
            ))}
          </View>
        ))}
      </View>
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  grid: { gap: space.md },
  row: { flexDirection: 'row', gap: space.md },
  cell: { flex: 1 },
  card: { flex: 1, padding: space.lg, gap: space.xs },
  // The badge moves under the glyph when the label is long ("Dein Sternzeichen").
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.xs, marginBottom: space.xs },
}));
