import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useTools } from '@/content/tools';
import { useReadingContent } from '@/features/reading/content';
import { rauhnaechteInSeason } from '@/features/reading/logic';
import { SpreadBoard } from '@/features/reading/SpreadBoard';
import { SpreadRow } from '@/features/SpreadRow';
import { TabHeader } from '@/features/TabHeader';
import type { StringKey } from '@/i18n/types';
import { spreadAccess } from '@/lib/access';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { NavRow, RowGroup } from '@/ui/NavRow';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { CardHalo, CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

const CATEGORY_ORDER = ['love', 'career', 'decision', 'personal', 'spiritual', 'annual'];

/**
 * Draw: start a reading (the website's reading tool), quick answers, the New Year spread (and the
 * Rauhnächte in season) and every spread with its page.
 */
export default function Draw() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { content } = useContent();
  const { spreadsCopy, newYear } = useReadingContent();
  const tools = useTools();
  const { entitlements } = useAuth();
  const { tablet } = useLayout();
  const [category, setCategory] = useState<string | null>(null);

  const categories = useMemo(() => {
    const present = new Set(content.spreads.flatMap((s) => s.categories));
    return CATEGORY_ORDER.filter((c) => present.has(c));
  }, [content.spreads]);
  const list = category ? content.spreads.filter((s) => s.categories.includes(category)) : content.spreads;
  const rauh = rauhnaechteInSeason(lang) ? tools.rauhnaechte : undefined;
  // "Which spread fits": the written rows (they name a spread by its id), then one per spread whose
  // page adds its own situation, as on the website's spreads hub.
  const choose = useMemo(() => {
    const rows = spreadsCopy.hub.choose;
    const added = content.spreads.flatMap((s) => (s.detail?.situation && !rows.some((r) => r.spread === s.id) ? [{ situation: s.detail.situation, spread: s.id }] : []));
    return [...rows, ...added];
  }, [spreadsCopy.hub.choose, content.spreads]);

  return (
    <Screen wide>
      <TabHeader eyebrow={t('readingFlow.hub.eyebrow')} title={t('draw.title')} />

      <Appear>
        <Panel tone="feature" elevated style={styles.hero}>
          {/* A small spread on the table: two cards still face down, the middle one turned over (a 1909 face). */}
          <View style={styles.fan} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <CardHalo width={74} style={styles.fanLeft}>
              <CardImage cardKey={null} width={74} />
            </CardHalo>
            <CardHalo width={74} style={styles.fanRight}>
              <CardImage cardKey={null} width={74} />
            </CardHalo>
            <CardHalo width={82} style={styles.fanMid}>
              <CardImage cardKey="major-19-sun" width={82} />
            </CardHalo>
          </View>
          <AppText variant="title" center>
            {spreadsCopy.page.ctaTitle}
          </AppText>
          <AppText muted center>
            {t('readingFlow.hub.startText')}
          </AppText>
          <Button icon="sparkles" label={t('readingFlow.start')} onPress={() => router.push('/reading/new')} />
        </Panel>
      </Appear>

      <Appear index={1}>
        <SectionHeader title={t('readingFlow.hub.quick')} />
      </Appear>
      <Appear index={2}>
        <RowGroup>
          <NavRow
            grouped
            icon="flash-outline"
            title={tools.quickDraw?.label ?? t('extras.quickDraw.title')}
            text={t('extras.quickDraw.intro')}
            onPress={() => router.push('/quick-draw' as Href)}
          />
          <NavRow grouped icon="help-circle-outline" title={t('explore.yesNo')} text={t('explore.yesNoText')} onPress={() => router.push('/tools/yes-no')} />
          <NavRow grouped icon="heart-outline" title={t('explore.love')} text={t('explore.loveText')} onPress={() => router.push('/tools/love')} />
        </RowGroup>
      </Appear>

      {rauh ? (
        <Appear index={3}>
          <Panel tone="accent" onPress={() => router.push('/rauhnaechte' as Href)} accessibilityLabel={`${rauh.title}. ${rauh.lead}`}>
            <View style={styles.row}>
              <Icon name="snow-outline" size={22} />
              <Badge label={t('readingFlow.hub.seasonEyebrow')} tone="new" />
            </View>
            <AppText variant="heading">{rauh.title}</AppText>
            <AppText variant="small" muted numberOfLines={3}>
              {rauh.lead}
            </AppText>
          </Panel>
        </Appear>
      ) : null}

      <Appear index={4}>
        <Panel onPress={() => router.push('/new-year' as Href)} accessibilityLabel={`${newYear.name}. ${newYear.summary}`}>
          <View style={styles.newYear}>
            <View style={styles.flex}>
              <AppText variant="eyebrow">{t('readingFlow.hub.newYearEyebrow')}</AppText>
              <AppText variant="heading">{newYear.name}</AppText>
              <AppText variant="small" muted numberOfLines={3}>
                {newYear.summary}
              </AppText>
              <View style={styles.row}>
                <Badge label={t('common.free')} />
                <AppText variant="caption">{newYear.cardsLabel}</AppText>
              </View>
            </View>
            <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              <SpreadBoard diagram={newYear.diagram} width={96} label="" />
            </View>
          </View>
        </Panel>
      </Appear>

      <SectionHeader title={spreadsCopy.hub.title} text={spreadsCopy.hub.intro} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} style={styles.filterBar}>
        <Chip label={t('spreads.all')} selected={category === null} onPress={() => setCategory(null)} />
        {categories.map((c) => (
          <Chip key={c} label={t(`spreads.categories.${c}` as StringKey)} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>

      <View style={[styles.grid, tablet && styles.gridWide]}>
        {list.map((spread, i) => {
          const access = spreadAccess(spread, entitlements);
          return (
            <Appear key={spread.id} index={i} style={tablet ? styles.gridItem : undefined}>
              <SpreadRow
                spread={spread}
                locked={!access.open}
                badgeLabel={spread.access === 'free' ? spreadsCopy.access.free : spread.subscriptionOnly ? spreadsCopy.access.subscription : spreadsCopy.access.premium}
                onPress={() => router.push({ pathname: '/spread/[id]', params: { id: spread.id } })}
              />
            </Appear>
          );
        })}
      </View>

      {choose.length ? (
        <>
          <SectionHeader title={spreadsCopy.hub.chooseTitle} />
          <RowGroup>
            {choose.map((c) => {
              const target = content.spreads.find((s) => s.id === c.spread);
              const isNewYear = c.spread === newYear.id;
              if (!target && !isNewYear) return null;
              return (
                <NavRow
                  key={c.spread}
                  grouped
                  title={target ? target.name : newYear.name}
                  text={c.situation}
                  onPress={() => (target ? router.push({ pathname: '/spread/[id]', params: { id: target.id } }) : router.push('/new-year' as Href))}
                />
              );
            })}
          </RowGroup>
        </>
      ) : null}
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  hero: { paddingTop: space.xl, gap: space.md },
  fan: { width: 190, height: 140, alignSelf: 'center', marginBottom: space.sm },
  fanLeft: { position: 'absolute', left: 6, top: 18, transform: [{ rotate: '-14deg' }] },
  fanRight: { position: 'absolute', right: 6, top: 18, transform: [{ rotate: '14deg' }] },
  fanMid: { position: 'absolute', left: 54, top: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  newYear: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  flex: { flex: 1, gap: space.xs },
  filterBar: { marginHorizontal: -space.xl, flexGrow: 0 },
  filters: { gap: space.sm, paddingHorizontal: space.xl },
  grid: { gap: space.md },
  gridWide: { flexDirection: 'row', flexWrap: 'wrap' },
  gridItem: { flexBasis: '48%', flexGrow: 1 },
}));
