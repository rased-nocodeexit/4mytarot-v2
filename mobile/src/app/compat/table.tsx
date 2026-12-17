import { router, Stack, type Href } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import type { CompatBundle, CompatRating } from '@/api/compatTypes';
import { useBundleText, useCompatBundle } from '@/features/compat/hooks';
import { isSign, SIGN_GLYPHS } from '@/lib/astro';
import { cellLabel, findSun, ratingFor, ratingRanges } from '@/lib/compat';
import { haptics } from '@/lib/haptics';
import { useT } from '@/state/settings';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { PageTitle } from '@/ui/SectionHeader';
import { SkeletonCard } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { fonts, radius, space } from '@/ui/theme';

const CELL = 46;

/** The 12 × 12 sun-sign table: rows and columns are signs, each cell the overall score, coloured by rating. */
export default function CompatTable() {
  const t = useT();
  const bundle = useCompatBundle();
  const bt = useBundleText(bundle.data);
  return (
    <Screen underHeader wide>
      <Stack.Screen options={{ title: t('compat.tableShort') }} />
      <RemoteView state={bundle} skeleton={<SkeletonCard lines={10} />}>
        {(data) => (
          <>
            <PageTitle title={bt('zodiacComparison.table.title') || t('compat.tableShort')} lead={bt('zodiacComparison.table.intro')} />
            <Appear>
              <Legend data={data} />
            </Appear>
            <Appear index={1}>
              <Grid data={data} />
            </Appear>
            <AppText variant="caption">{bt('zodiacComparison.table.scrollHint')}</AppText>
            <Appear index={2}>
              <Panel>
                <AppText variant="heading">{bt('zodiacComparison.table.howTitle')}</AppText>
                {['how1', 'how2', 'how3'].map((k) => (bt(`zodiacComparison.table.${k}`) ? <AppText key={k}>{bt(`zodiacComparison.table.${k}`)}</AppText> : null))}
              </Panel>
            </Appear>
            {bt('zodiacComparison.table.note') ? (
              <AppText variant="small" muted>
                {bt('zodiacComparison.table.note')}
              </AppText>
            ) : null}
          </>
        )}
      </RemoteView>
    </Screen>
  );
}

function Legend({ data }: { data: CompatBundle }) {
  const styles = useStyles();
  const ranges = ratingRanges(data);
  const ratings: CompatRating[] = ['veryGood', 'good', 'challenging'];
  return (
    <View style={styles.legend} accessibilityRole="summary" accessibilityLabel={data.texts['zodiacComparison.table.legend']}>
      <AppText variant="eyebrow">{data.texts['zodiacComparison.table.legend']}</AppText>
      <View style={styles.legendRow}>
        {ratings.map((r) => (
          <View key={r} style={styles.legendItem}>
            <View style={[styles.swatch, swatchStyle(styles, r)]} />
            <AppText variant="small">
              {data.texts[`zodiacComparison.table.rating.${r}`]} · {ranges[r]}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

type Styles = ReturnType<typeof useStyles>;
const swatchStyle = (styles: Styles, r: CompatRating) => (r === 'veryGood' ? styles.veryGood : r === 'good' ? styles.good : styles.challenging);
const textStyle = (styles: Styles, r: CompatRating) => (r === 'veryGood' ? styles.veryGoodText : r === 'good' ? styles.goodText : styles.challengingText);

function Grid({ data }: { data: CompatBundle }) {
  const styles = useStyles();
  const { largeText } = useLayout();
  const signs = data.western;
  const glyph = (key: string) => (isSign(key) ? SIGN_GLYPHS[key] : '✦');
  return (
    <View style={styles.table} accessibilityLabel={data.texts['zodiacComparison.table.caption']}>
      {/* Sticky row headers: the sign names stay while the columns scroll. */}
      <View style={styles.rowHeads}>
        <View style={[styles.corner, { height: CELL }]}>
          <AppText variant="caption" numberOfLines={1}>
            {data.texts['zodiacComparison.table.signs']}
          </AppText>
        </View>
        {signs.map((s) => (
          <View key={s.key} style={[styles.rowHead, { height: CELL }]}>
            <AppText style={styles.headGlyph} importantForAccessibility="no">
              {glyph(s.key)}
            </AppText>
            {!largeText ? (
              <AppText variant="caption" style={styles.headName} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {s.name}
              </AppText>
            ) : null}
          </View>
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.scroll}>
        <View>
          <View style={styles.row}>
            {signs.map((s) => (
              <View key={s.key} style={[styles.colHead, { width: CELL, height: CELL }]} accessible accessibilityLabel={s.name}>
                <AppText style={styles.headGlyph} importantForAccessibility="no">
                  {glyph(s.key)}
                </AppText>
              </View>
            ))}
          </View>
          {signs.map((row) => (
            <View key={row.key} style={styles.row}>
              {signs.map((col) => {
                const pair = findSun(data, row.key, col.key);
                if (!pair) return <View key={col.key} style={{ width: CELL, height: CELL }} />;
                const rating = ratingFor(pair.scores.overall, data.ratingMin);
                return (
                  <Pressable
                    key={col.key}
                    accessibilityRole="button"
                    accessibilityLabel={cellLabel(data, row.name, col.name, rating, pair.scores.overall)}
                    onPress={() => {
                      haptics.select();
                      router.push(`/compat/western?a=${row.key}&b=${col.key}` as Href);
                    }}
                    style={({ pressed }) => [styles.cellWrap, { width: CELL, height: CELL }, pressed && styles.pressed]}
                  >
                    <View style={[styles.cell, swatchStyle(styles, rating)]}>
                      <AppText style={[styles.cellText, textStyle(styles, rating)]} maxFontSizeMultiplier={1.1}>
                        {pair.scores.overall}
                      </AppText>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  legend: { gap: space.sm },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  swatch: { width: 16, height: 16, borderRadius: 5 },
  table: {
    flexDirection: 'row',
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
    overflow: 'hidden',
    paddingVertical: space.sm,
  },
  rowHeads: { borderRightWidth: 1, borderRightColor: c.line, paddingHorizontal: space.sm, backgroundColor: c.surfaceRaised, zIndex: 1 },
  corner: { justifyContent: 'center' },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: space.xs, maxWidth: 120 },
  headGlyph: { fontSize: 18, lineHeight: 22, color: c.accent, fontFamily: fonts.display },
  headName: { color: c.ink, flexShrink: 1 },
  scroll: { paddingHorizontal: space.xs },
  row: { flexDirection: 'row' },
  colHead: { alignItems: 'center', justifyContent: 'center' },
  cellWrap: { padding: 2 },
  cell: { flex: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  cellText: { fontFamily: fonts.bodySemiBold, fontSize: 13, fontVariant: ['tabular-nums'] },
  veryGood: { backgroundColor: c.accent },
  good: { backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong },
  challenging: { backgroundColor: c.surfaceSunken },
  veryGoodText: { color: c.accentInk },
  goodText: { color: c.accent },
  challengingText: { color: c.inkMuted },
  pressed: { opacity: 0.7, transform: [{ scale: 0.94 }] },
}));
