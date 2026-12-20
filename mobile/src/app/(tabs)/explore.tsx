import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ExploreTile, TileGrid } from '@/features/astro/ExploreTile';
import { useHoroscope, useMoonYear, useSigns, useTodayMoon } from '@/features/astro/hooks';
import { MoonDisc } from '@/features/astro/MoonDisc';
import { NextFullMoon } from '@/features/astro/NextFullMoon';
import { SignGlyph } from '@/features/astro/SignGlyph';
import { TabHeader } from '@/features/TabHeader';
import { haptics } from '@/lib/haptics';
import { useAuth } from '@/state/auth';
import { useBirth } from '@/state/birth';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { APP_PAGE_IDS, PAGE_ICONS, pageTitleKey } from '@/features/library/pages';
import { NavRow, RowGroup } from '@/ui/NavRow';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { Skeleton } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { HIT, space } from '@/ui/theme';

const go = (href: string) => router.push(href as Href);

/**
 * Explore: the user's sign and the sky today (Moon, next full moon), then astrology,
 * compatibility, the tarot tools and reading. Offline first: the sign and the tools work
 * without a connection, online parts show their last copy.
 */
export default function Explore() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { colors } = useTheme();
  const { tablet } = useLayout();
  const { status } = useAuth();
  const { sign } = useBirth();
  const moon = useTodayMoon();
  const year = new Date().getFullYear();
  const moonYear = useMoonYear(year);
  const signs = useSigns();
  const horoscope = useHoroscope(sign, 'day');
  const [refreshing, setRefreshing] = useState(false);
  const info = sign ? (signs.data?.western.find((s) => s.key === sign) ?? null) : null;
  const teaser = horoscope.data?.sections[0]?.paragraphs[0] ?? null;
  const phaseName = moon.phaseName ?? t(`phaseNames.${moon.phase}`);
  const moonSign = moon.signName ?? t(`signNames.${moon.sign}`);
  const md = (s: string) => {
    const [m, d] = s.split('-').map(Number);
    return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, m - 1, d)));
  };

  const refresh = () => {
    setRefreshing(true);
    moonYear.reload();
    horoscope.reload();
    signs.reload();
    setTimeout(() => setRefreshing(false), 700);
  };

  const hero = sign ? (
    <Panel tone="feature" elevated>
      <View style={styles.heroHead}>
        <SignGlyph sign={sign} size={64} />
        <View style={styles.flex}>
          <AppText variant="eyebrow">{t('explore.mySign')}</AppText>
          <AppText variant="title">{t(`signNames.${sign}`)}</AppText>
          {info ? (
            <AppText variant="caption">
              {t('signs.dates', { from: md(info.dates.from), to: md(info.dates.to) })} · {info.element.name}
            </AppText>
          ) : null}
        </View>
      </View>
      <View style={styles.rule} />
      <AppText variant="eyebrow">{t('cosmos.hero.today', { sign: t(`signNames.${sign}`) })}</AppText>
      {teaser ? (
        <AppText numberOfLines={5}>{teaser}</AppText>
      ) : horoscope.status === 'loading' ? (
        <View style={styles.lines}>
          <Skeleton height={13} />
          <Skeleton height={13} />
          <Skeleton width="65%" height={13} />
        </View>
      ) : (
        <AppText variant="small" muted>
          {t('explore.offlineNote')}
        </AppText>
      )}
      <View style={[styles.actions, tablet && styles.actionsWide]}>
        <Button
          small
          trailingIcon="arrow-forward"
          label={t('explore.openHoroscope')}
          onPress={() => go(`/horoscope/${sign}`)}
          style={tablet ? styles.flex : undefined}
        />
        <Button
          kind="secondary"
          small
          label={t('cosmos.horoscope.signProfile', { sign: t(`signNames.${sign}`) })}
          onPress={() => go(`/sign/${sign}`)}
          style={tablet ? styles.flex : undefined}
        />
      </View>
    </Panel>
  ) : (
    <Panel tone="feature" elevated>
      <View style={styles.heroHead}>
        <View style={styles.starDisc}>
          <Icon name="sparkles" size={28} />
        </View>
        <View style={styles.flex}>
          <AppText variant="heading">{t('cosmos.hero.noSign')}</AppText>
        </View>
      </View>
      <AppText variant="small" muted>
        {t('cosmos.hero.noSignText')}
      </AppText>
      <Button icon="calendar-outline" label={t('explore.addBirthButton')} onPress={() => router.push('/profile/birth')} />
    </Panel>
  );

  const moonTile = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('explore.moonToday')}: ${t('explore.moonLine', { phase: phaseName, sign: moonSign, percent: moon.illumination })}`}
      onPress={() => {
        haptics.tap();
        router.push('/moon');
      }}
      style={({ pressed }) => [styles.moonTile, pressed && styles.pressed]}
    >
      <MoonDisc elongation={moon.elongation} size={40} glow />
      <View style={styles.flex}>
        <AppText variant="eyebrow">{t('explore.moonToday')}</AppText>
        <AppText variant="bodyStrong">
          {phaseName} · {moonSign}
        </AppText>
        <AppText variant="caption">{t('moon.illumination', { percent: moon.illumination })}</AppText>
      </View>
      <Icon name="chevron-forward" size={18} color={colors.inkMuted} />
    </Pressable>
  );

  return (
    <Screen wide={tablet} onRefresh={refresh} refreshing={refreshing}>
      <TabHeader title={t('cosmos.title')} lead={t('cosmos.lead')} />

      <Appear index={0}>
        {tablet ? (
          <View style={styles.columns}>
            <View style={styles.flex}>{hero}</View>
            <View style={[styles.flex, styles.stack]}>
              {moonTile}
              {moonYear.data ? <NextFullMoon data={moonYear.data} onPress={() => go('/moon/year')} /> : null}
            </View>
          </View>
        ) : (
          <View style={styles.stack}>
            {hero}
            {moonTile}
            {moonYear.data ? <NextFullMoon data={moonYear.data} compact onPress={() => go('/moon/year')} /> : null}
          </View>
        )}
      </Appear>

      <Appear index={1} style={styles.section}>
        <SectionHeader title={t('cosmos.sections.astrology')} />
        <TileGrid>
          {[
            <ExploreTile
              key="h"
              icon="star-outline"
              title={t('explore.horoscopes')}
              text={t('explore.horoscopesText')}
              onPress={() => go(`/horoscope/${sign ?? 'aries'}`)}
            />,
            <ExploreTile
              key="a"
              icon="person-circle-outline"
              title={t('cosmos.rows.astroProfile')}
              text={t('cosmos.rows.astroProfileText')}
              onPress={() => go('/astro')}
            />,
            <ExploreTile key="s" icon="planet-outline" title={t('explore.signs')} text={t('explore.signsText')} onPress={() => router.push('/signs')} />,
            <ExploreTile
              key="ms"
              icon="moon-outline"
              title={t('cosmos.rows.moonSigns')}
              text={t('cosmos.rows.moonSignsText')}
              onPress={() => go('/moon-signs')}
            />,
            <ExploreTile
              key="mc"
              icon="calendar-outline"
              title={t('explore.moonCalendar')}
              text={t('explore.moonCalendarText')}
              onPress={() => router.push('/moon')}
            />,
            <ExploreTile
              key="my"
              icon="ellipse-outline"
              title={t('cosmos.rows.moonYear')}
              text={t('cosmos.rows.moonYearText')}
              onPress={() => go('/moon/year')}
            />,
            <ExploreTile
              key="asc"
              icon="arrow-up-circle-outline"
              title={t('explore.ascendant')}
              text={t('explore.ascendantText')}
              onPress={() => router.push('/ascendant')}
            />,
          ]}
        </TileGrid>
      </Appear>

      <Appear index={2} style={styles.section}>
        <SectionHeader title={t('cosmos.sections.compatibility')} />
        <TileGrid>
          {[
            <ExploreTile
              key="c"
              icon="heart-circle-outline"
              title={t('cosmos.rows.compat')}
              text={t('cosmos.rows.compatText')}
              onPress={() => go('/compat')}
            />,
            <ExploreTile key="ch" icon="flower-outline" title={t('cosmos.rows.chinese')} text={t('cosmos.rows.chineseText')} onPress={() => go('/chinese')} />,
          ]}
        </TileGrid>
      </Appear>

      <Appear index={3} style={styles.section}>
        <SectionHeader title={t('cosmos.sections.tools')} />
        <TileGrid>
          {[
            <ExploreTile
              key="yn"
              icon="help-circle-outline"
              title={t('explore.yesNo')}
              text={t('explore.yesNoText')}
              onPress={() => router.push('/tools/yes-no')}
            />,
            <ExploreTile key="l" icon="heart-outline" title={t('explore.love')} text={t('explore.loveText')} onPress={() => router.push('/tools/love')} />,
            <ExploreTile
              key="b"
              icon="sparkles-outline"
              title={t('explore.birthCard')}
              text={t('explore.birthCardText')}
              onPress={() => router.push('/tools/birth-card')}
            />,
            <ExploreTile
              key="y"
              icon="hourglass-outline"
              title={t('explore.yearCard')}
              text={t('explore.yearCardText')}
              onPress={() => router.push('/tools/year-card')}
            />,
            <ExploreTile
              key="lp"
              icon="infinite-outline"
              title={t('cosmos.rows.lifePath')}
              text={t('cosmos.rows.lifePathText')}
              onPress={() => go('/tools/life-path')}
            />,
            <ExploreTile
              key="co"
              icon="git-compare-outline"
              title={t('cosmos.rows.combinations')}
              text={t('cosmos.rows.combinationsText')}
              onPress={() => go('/combinations')}
            />,
          ]}
        </TileGrid>
      </Appear>

      <Appear index={4} style={styles.section}>
        <SectionHeader title={t('cosmos.sections.learn')} />
        <TileGrid>
          {[
            <ExploreTile
              key="lx"
              icon="library-outline"
              title={t('explore.lexicon')}
              text={t('explore.lexiconText')}
              onPress={() => router.push('/lexicon')}
            />,
            <ExploreTile
              key="ar"
              icon="newspaper-outline"
              title={t('cosmos.rows.articles')}
              text={t('cosmos.rows.articlesText')}
              onPress={() => go('/articles')}
            />,
          ]}
        </TileGrid>
        {/* About 4mytarot, the FAQ and "Why 4mytarot", as on the website. */}
        <RowGroup>
          {APP_PAGE_IDS.map((page) => (
            <NavRow key={page} grouped icon={PAGE_ICONS[page]} title={t(pageTitleKey(page))} onPress={() => go(`/pages/${page}`)} />
          ))}
        </RowGroup>
        {status !== 'signedIn' ? (
          <NavRow icon="mail-outline" title={t('cosmos.rows.newsletter')} text={t('cosmos.rows.newsletterText')} onPress={() => go('/newsletter')} />
        ) : null}
      </Appear>
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1 },
  stack: { gap: space.md },
  columns: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' },
  section: { gap: space.md },
  heroHead: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  starDisc: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: c.accentSoft,
    borderWidth: 1,
    borderColor: c.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rule: { height: 1, backgroundColor: c.line },
  lines: { gap: space.sm },
  actions: { gap: space.sm },
  actionsWide: { flexDirection: 'row' },
  moonTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: HIT + 12,
    padding: space.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
  },
  pressed: { opacity: 0.82 },
}));
