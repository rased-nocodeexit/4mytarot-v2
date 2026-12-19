import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import type { ToolsBundle } from '@/api/astroTypes';
import { haptics } from '@/lib/haptics';
import { fillTemplate, formatList, possibleYearCards, universalYearCard, yearCardFacts } from '@/lib/tarotNumbers';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon, type IconName } from '@/ui/Icon';
import { Panel } from '@/ui/Panel';
import { SectionHeader } from '@/ui/SectionHeader';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

/**
 * The rest of the website's tool pages under each tool (Milestone 5, from the tools bundle):
 * the yes/no table of all 78 cards, the birth-card table and the 22 birth-card texts, the 22 year
 * themes of a year. Card names open the lexicon.
 */

const openCard = (id: number) => {
  haptics.tap();
  router.push(`/card/${id}` as Href);
};

const ANSWER_ICON: Record<'yes' | 'maybe' | 'no', IconName> = { yes: 'checkmark-circle', maybe: 'help-circle', no: 'close-circle' };

/** Every card with its yes / maybe / no answer, grouped as on the website's yes/no page. */
export function YesNoTable({ tools }: { tools: ToolsBundle }) {
  const styles = useStyles();
  const yn = tools.yesNo;
  if (!yn.table) return null;
  return (
    <View style={styles.block}>
      <SectionHeader title={yn.table.title} text={yn.table.intro} />
      {(['yes', 'maybe', 'no'] as const).map((answer) => {
        const ids = yn.cards.filter((c) => c.answer === answer).map((c) => c.id);
        return (
          <Panel key={answer}>
            <View style={styles.groupHead}>
              <Icon name={ANSWER_ICON[answer]} size={22} />
              <AppText variant="heading" style={styles.flex} accessibilityRole="header">
                {yn.labels[answer]}
              </AppText>
              <AppText variant="caption">{ids.length}</AppText>
            </View>
            <View style={styles.chips}>
              {ids.map((id) => (
                <Pressable
                  key={id}
                  accessibilityRole="link"
                  accessibilityLabel={`${tools.names[id]}: ${yn.labels[answer]}`}
                  onPress={() => openCard(id)}
                  style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
                >
                  <AppText variant="small">{tools.names[id]}</AppText>
                </Pressable>
              ))}
            </View>
          </Panel>
        );
      })}
    </View>
  );
}

function CardLine({ id, name, compact }: { id: number; name: string; compact?: boolean }) {
  const styles = useStyles();
  const { card } = useContent();
  const info = card(id);
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={name} onPress={() => openCard(id)} style={({ pressed }) => [styles.cardLine, pressed && styles.pressed]}>
      {info ? <CardImage cardKey={info.key} width={compact ? 22 : 26} /> : null}
      <AppText variant="smallStrong" style={styles.flex}>
        {name}
      </AppText>
    </Pressable>
  );
}

/** Every number a date of birth can give (2–22) with its personality and soul card. */
export function BirthCardTable({ tools }: { tools: ToolsBundle }) {
  const styles = useStyles();
  const table = tools.birthCard.table;
  if (!table) return null;
  return (
    <View style={styles.block}>
      <SectionHeader title={table.title} text={table.intro} />
      <Panel dense>
        <View style={[styles.tableRow, styles.tableHead]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <AppText variant="caption" style={styles.numberCol}>
            {table.head.number}
          </AppText>
          <AppText variant="caption" style={styles.flex}>
            {table.head.personality}
          </AppText>
          <AppText variant="caption" style={styles.flex}>
            {table.head.soul}
          </AppText>
        </View>
        {table.rows.map((row) => (
          <View
            key={row.number}
            style={[styles.tableRow, styles.divider]}
            accessibilityLabel={`${row.path.join(' → ')}. ${table.head.personality}: ${tools.names[row.personality]}. ${table.head.soul}: ${[row.middle, row.soul]
              .filter((x): x is number => x !== null)
              .map((id) => tools.names[id])
              .join(', ')}`}
          >
            <AppText variant="bodyStrong" style={styles.numberCol}>
              {row.path.join(' → ')}
            </AppText>
            <View style={styles.flex}>
              <CardLine id={row.personality} name={tools.names[row.personality]} />
            </View>
            <View style={styles.flex}>
              {row.middle !== null ? <CardLine id={row.middle} name={tools.names[row.middle]} compact /> : null}
              <CardLine id={row.soul} name={tools.names[row.soul]} />
            </View>
          </View>
        ))}
      </Panel>
      <AppText variant="caption">{table.note}</AppText>
    </View>
  );
}

/** Shows the first `initial` items and a button for the rest. */
function useExpand(initial: number, total: number) {
  const [all, setAll] = useState(false);
  return { count: all ? total : Math.min(initial, total), all, toggle: () => setAll((a) => !a), more: total > initial };
}

/** The overview of the 22 birth-card texts (index = card id; The Fool is "22 / 0"). */
export function BirthCardTexts({ tools }: { tools: ToolsBundle }) {
  const { t } = useSettings();
  const styles = useStyles();
  const { card } = useContent();
  const list = tools.birthCard.list;
  const expand = useExpand(4, tools.birthCard.cards.length);
  if (!list) return null;
  return (
    <View style={styles.block}>
      <SectionHeader title={list.title} text={list.intro} />
      {tools.birthCard.cards.slice(0, expand.count).map((c) => {
        const info = card(c.id);
        return (
          <Panel key={c.id} onPress={() => openCard(c.id)} accessibilityLabel={`${c.id === 0 ? '22 / 0' : c.id} ${tools.names[c.id]}. ${c.text}`}>
            <View style={styles.textRow}>
              {info ? <CardImage cardKey={info.key} width={58} /> : null}
              <View style={styles.flex}>
                <AppText variant="smallStrong" accent>
                  {c.id === 0 ? '22 / 0' : c.id}
                </AppText>
                <AppText variant="heading">{tools.names[c.id]}</AppText>
                <AppText variant="small">{c.text}</AppText>
              </View>
            </View>
          </Panel>
        );
      })}
      {expand.more ? <Button kind="ghost" small icon={expand.all ? 'chevron-up' : 'chevron-down'} label={expand.all ? t('ui.showLess') : t('ui.showMore')} onPress={expand.toggle} /> : null}
    </View>
  );
}

/** The 22 year themes for `year`: which day + month sums lead to each card, the year's own card marked. */
export function YearCardThemes({ tools, year }: { tools: ToolsBundle; year: number }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { card } = useContent();
  const list = tools.yearCard.list;
  const expand = useExpand(6, tools.yearCard.cards.length);
  if (!list) return null;
  const possible = possibleYearCards(year);
  const universal = universalYearCard(year);
  const facts = yearCardFacts(year, tools.names, lang);
  return (
    <View style={styles.block}>
      <SectionHeader title={list.title} text={`${list.intro}\n\n${fillTemplate(list.year, facts)}`} />
      {tools.yearCard.cards.slice(0, expand.count).map((c) => {
        const info = card(c.id);
        const sums = possible.get(c.id);
        const heading = fillTemplate(list.heading, { year, n: c.id === 0 ? '22 (0)' : c.id, card: tools.names[c.id] });
        const note = sums ? fillTemplate(list.sums, { year, sums: formatList(sums.map(String), lang, 'disjunction') }) : fillTemplate(list.notInYear, { year });
        return (
          <Panel key={c.id} tone={c.id === universal ? 'accent' : 'raised'} onPress={() => openCard(c.id)} accessibilityLabel={`${heading}. ${c.theme} ${note}`}>
            <View style={styles.textRow}>
              {info ? <CardImage cardKey={info.key} width={52} /> : null}
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{heading}</AppText>
                <AppText variant="small">{c.theme}</AppText>
                <AppText variant="caption" accent={!!sums}>
                  {note}
                </AppText>
              </View>
            </View>
          </Panel>
        );
      })}
      {expand.more ? <Button kind="ghost" small icon={expand.all ? 'chevron-up' : 'chevron-down'} label={expand.all ? t('ui.showLess') : t('ui.showMore')} onPress={expand.toggle} /> : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  block: { gap: space.md },
  flex: { flex: 1 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs + 2 },
  chip: {
    minHeight: HIT - 8,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    backgroundColor: c.surfaceSunken,
    borderWidth: 1,
    borderColor: c.line,
  },
  pressed: { opacity: 0.7 },
  tableRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm, paddingHorizontal: space.sm },
  tableHead: { paddingBottom: space.xs },
  divider: { borderTopWidth: 1, borderTopColor: c.line },
  numberCol: { width: 92 },
  cardLine: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: HIT - 6 },
  textRow: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
}));
