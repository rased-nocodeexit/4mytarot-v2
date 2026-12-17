import { router, type Href } from 'expo-router';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';

import type { FusionRow, MorningImpulseRow, PersonalType, WeeklyEnergyRow } from '@/api/personalTypes';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Icon } from '@/ui/Icon';
import { Panel } from '@/ui/Panel';
import { Skeleton } from '@/ui/states';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

import { withAlpha } from './charts';
import { hubItem, previewText, type ItemAccess } from './hub';
import { usePersonal } from './hooks';

const open = (type: PersonalType) => router.push(`/personal/${type}` as Href);

/**
 * A personal text on the hub: premium members see the stored text's opening lines (read
 * without AI), a "new" badge and, for some, a visual (focus word, card, energy bars); others
 * see what the text is and a lock.
 */
export function HubCard({ type, access, isNew, refresh, hero }: { type: PersonalType; access: ItemAccess; isNew?: boolean; refresh: number; hero?: boolean }) {
  const { t } = useSettings();
  const styles = useStyles();
  const { colors } = useTheme();
  const item = hubItem(type);
  const openItem = access === 'open';
  const personal = usePersonal(type, { enabled: openItem && type !== 'life-area-horoscope' });
  const reload = personal.remote.reload;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    reload();
  }, [refresh, reload]);

  const row = personal.content;
  const preview = previewText(type, row);
  const fresh = isNew || personal.isNew;
  const loading = openItem && type !== 'life-area-horoscope' && personal.remote.status === 'loading';

  return (
    <Panel
      tone={hero ? 'feature' : 'raised'}
      // Life areas hold their own chips (nested buttons are invalid on the web).
      onPress={openItem && type === 'life-area-horoscope' ? undefined : () => open(type)}
      accessibilityLabel={`${t(item.title)}${fresh ? `, ${t('ui.new')}` : ''}${openItem ? '' : `, ${t('ui.premium.locked')}`}`}
      style={styles.card}
    >
      <View style={styles.head}>
        <View style={[styles.icon, !openItem && styles.iconLocked]}>
          <Icon name={item.icon} size={19} color={openItem ? colors.accent : colors.inkMuted} />
        </View>
        <AppText variant={hero ? 'heading' : 'subheading'} style={styles.title}>
          {t(item.title)}
        </AppText>
        {fresh ? <Badge label={t('ui.new')} tone="new" /> : null}
        {!openItem ? <Icon name="lock-closed" size={16} color={colors.inkMuted} /> : null}
      </View>

      {!openItem ? (
        <AppText variant="small" muted numberOfLines={3}>
          {access === 'yearly' ? t('forYou.web.annualReading.lockedPrompt') : t(item.prompt)}
        </AppText>
      ) : type === 'life-area-horoscope' ? (
        <AreaChips />
      ) : loading ? (
        <View style={styles.lines}>
          <Skeleton height={13} />
          <Skeleton height={13} width="70%" />
        </View>
      ) : row ? (
        <>
          <Visual type={type} row={row} />
          {preview ? (
            <AppText variant="small" muted numberOfLines={hero ? 4 : 3}>
              {preview}
            </AppText>
          ) : null}
        </>
      ) : (
        <View style={styles.missing}>
          <Icon name="sparkles-outline" size={15} />
          <AppText variant="small" accent style={styles.flex}>
            {t('forYou.notYet')} · {t('forYou.tapToGenerate')}
          </AppText>
        </View>
      )}
    </Panel>
  );
}

function Visual({ type, row }: { type: PersonalType; row: object }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { card } = useContent();
  const { t } = useSettings();
  if (type === 'morning-impulse') {
    const r = row as MorningImpulseRow;
    return (
      <AppText variant="title" accent italic>
        {r.focusWord}
      </AppText>
    );
  }
  if (type === 'daily-tarot-astro-fusion') {
    const r = row as FusionRow;
    const info = card(r.cardId);
    return (
      <View style={styles.fusion}>
        {info ? <CardImage cardKey={info.key} width={40} reversed={r.cardReversed} /> : null}
        <View style={styles.flex}>
          <AppText variant="smallStrong">{info?.name}</AppText>
          <AppText variant="caption">{t('forYou.energyScore', { score: r.energyScore })}</AppText>
        </View>
      </View>
    );
  }
  if (type === 'weekly-energy') {
    const r = row as WeeklyEnergyRow;
    const scores = r.dailyScores ?? [];
    return (
      <View style={styles.bars} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {scores.map((s, i) => (
          <View key={i} style={styles.barCol}>
            <View style={styles.barTrack}>
              <View style={[styles.bar, { height: `${Math.max(8, Math.min(100, s.score))}%`, backgroundColor: withAlpha(colors.accent, 0.35 + (s.score / 100) * 0.65) }]} />
            </View>
            <AppText variant="caption" maxFontSizeMultiplier={1.2}>
              {s.day}
            </AppText>
          </View>
        ))}
      </View>
    );
  }
  return null;
}

function AreaChips() {
  const { t } = useSettings();
  const styles = useStyles();
  const areas = [
    ['love', 'heart-outline'],
    ['career', 'briefcase-outline'],
    ['finance', 'wallet-outline'],
    ['health', 'leaf-outline'],
  ] as const;
  return (
    <View style={styles.areas}>
      {areas.map(([area, icon]) => (
        <Panel
          key={area}
          dense
          tone="sunken"
          style={styles.area}
          accessibilityLabel={t(`forYou.web.horoscope.lifeAreas.${area}`)}
          onPress={() => router.push({ pathname: '/personal/[type]', params: { type: 'life-area-horoscope', area } } as unknown as Href)}
        >
          <Icon name={icon} size={18} />
          <AppText variant="smallStrong" numberOfLines={1}>
            {t(`forYou.web.horoscope.lifeAreas.${area}`)}
          </AppText>
        </Panel>
      ))}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  card: { flexGrow: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm + 2 },
  icon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: c.accentSoft },
  iconLocked: { backgroundColor: c.surfaceSunken },
  title: { flex: 1 },
  lines: { gap: space.sm },
  missing: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  fusion: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  bars: { flexDirection: 'row', gap: 6, height: 64, alignItems: 'flex-end' },
  barCol: { flex: 1, alignItems: 'center', gap: 2, height: '100%' },
  barTrack: { flex: 1, width: '100%', justifyContent: 'flex-end', borderRadius: radius.xs, backgroundColor: c.surfaceSunken, overflow: 'hidden' },
  bar: { width: '100%', borderRadius: radius.xs },
  areas: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  area: { flexGrow: 1, flexBasis: '45%', flexDirection: 'row', alignItems: 'center', gap: space.sm },
}));
