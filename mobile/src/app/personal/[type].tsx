import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { isLifeArea, isPersonalType, LIFE_AREAS, type LifeArea, type PersonalRows, type PersonalType } from '@/api/personalTypes';
import { useCardText } from '@/features/cardText';
import { hasArchive, hubItem, itemAccess, personalErrorKey, seenTypeFor } from '@/features/personal/hub';
import { useAccountSettings, usePersonal, usePersonalNew } from '@/features/personal/hooks';
import { personalPdfHtml, personalPdfTitle } from '@/features/personal/pdf';
import { StructurePreview } from '@/features/personal/Preview';
import { gatherSummaryData, hasSummaryInput } from '@/features/personal/summary';
import { PersonalView } from '@/features/personal/views';
import { Locked, usePremium } from '@/features/premium/Locked';
import { PdfActions } from '@/features/share/PdfActions';
import type { StringKey } from '@/i18n/types';
import { isSign } from '@/lib/astro';
import { useContent } from '@/state/content';
import { useJournal } from '@/state/journal';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { NavRow } from '@/ui/NavRow';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { StaleNote } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { ErrorState, SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/**
 * One personal text in full (deep link /personal/<type>): read from the account (stored texts
 * come back without AI), written on request when missing, with its archive where there is
 * one. Members without access see the text's real structure and the way to unlock it.
 */
export default function PersonalScreen() {
  const params = useLocalSearchParams<{ type: string; area?: string }>();
  const type: PersonalType = isPersonalType(params.type) ? params.type : 'daily-horoscope';
  const { t } = useSettings();
  const item = hubItem(type);
  const state = usePremium();
  const access = itemAccess(item, state);
  const [area, setArea] = useState<LifeArea>(isLifeArea(params.area) ? params.area : 'love');
  const title = t(item.title);

  return (
    <Screen underHeader wide>
      <Stack.Screen options={{ title }} />
      {access === 'open' ? (
        <OpenText type={type} area={type === 'life-area-horoscope' ? area : undefined} onArea={setArea} />
      ) : (
        <>
          <AppText muted>{t(item.subtitle)}</AppText>
          <StructurePreview type={type} />
          <Locked title={title} text={t(item.prompt)} needsYearly={access === 'yearly'} cta={access === 'yearly' ? t('forYou.web.annualReading.upgradeNow') : undefined} />
        </>
      )}
    </Screen>
  );
}

function OpenText({ type, area, onArea }: { type: PersonalType; area?: LifeArea; onArea: (a: LifeArea) => void }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const item = hubItem(type);
  const personal = usePersonal(type, { area });
  const settings = useAccountSettings();
  const { markSeen } = usePersonalNew();
  const journal = useJournal();
  const cardText = useCardText();
  const { card } = useContent();
  const { yearly } = usePremium();
  const [summaryError, setSummaryError] = useState<StringKey | null>(null);
  const [summaryBusy, setSummaryBusy] = useState(false);
  const signs = settings.data?.effectiveSigns ?? null;
  const row = personal.content;
  const seenSent = useRef(false);

  // Opening a new weekly impulse / monthly message marks it seen (the website's badge rule).
  const seenType = seenTypeFor(type);
  useEffect(() => {
    if (!seenType || !row || seenSent.current) return;
    if (personal.isNew || !row.seenAt) {
      seenSent.current = true;
      void markSeen([seenType]);
    }
  }, [seenType, row, personal.isNew, markSeen]);

  const generate = async (regenerate = false) => {
    if (type === 'personal-summary') {
      setSummaryBusy(true);
      setSummaryError(null);
      try {
        const summaryData = await gatherSummaryData({
          lang,
          signs: { sun: signs?.sun ?? null, moon: signs?.moon ?? null, rising: signs?.rising ?? null },
          readings: journal.readings.filter((r) => r.source === 'account'),
          cardName: cardText.name,
          yearly,
        });
        if (!hasSummaryInput(summaryData)) {
          setSummaryError('forYou.web.dashboard.personalSummary.noDataHint');
          return;
        }
        await personal.generate({ summaryData, ...(regenerate ? { regenerate: true } : {}) });
      } catch (e) {
        setSummaryError(personalErrorKey(e));
      } finally {
        setSummaryBusy(false);
      }
      return;
    }
    const extras: Record<string, unknown> = {};
    if (type === 'daily-tarot-astro-fusion' && signs?.sun && signs.moon) Object.assign(extras, { sunSign: signs.sun, moonSign: signs.moon });
    if (regenerate) extras.regenerate = true;
    await personal.generate(extras);
  };

  const busy = personal.generating || summaryBusy;
  const error = personal.generateError ?? summaryError;
  const missingSigns = settings.status === 'ready' && !signs?.sun && type !== 'personal-summary';

  return (
    <>
      {type === 'life-area-horoscope' && area ? (
        <Segmented
          label={t('forYou.web.horoscope.lifeAreas.title')}
          value={area}
          onChange={onArea}
          options={LIFE_AREAS.map((a) => ({ value: a, label: t(`forYou.web.horoscope.lifeAreas.${a}` as StringKey) }))}
        />
      ) : null}

      <Meta type={type} row={row} />

      {personal.remote.status === 'loading' ? (
        <SkeletonList count={3} lines={3} />
      ) : personal.remote.status === 'error' && !row ? (
        <ErrorState code={personal.remote.error} onRetry={personal.remote.reload} />
      ) : (
        <>
          {personal.remote.error && personal.remote.cachedAt ? <StaleNote at={personal.remote.cachedAt} onRetry={personal.remote.reload} /> : null}
          {row ? (
            <PersonalView type={type} row={row as PersonalRows[typeof type]} />
          ) : (
            <Panel tone="feature" style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Icon name={item.icon} size={28} />
              </View>
              <AppText variant="heading" center>
                {busy ? t('forYou.generating') : t('forYou.notYet')}
              </AppText>
              <AppText muted center>
                {type === 'personal-summary' ? t('forYou.web.dashboard.personalSummary.generateHint') : t(item.subtitle)}
              </AppText>
              {missingSigns ? (
                <>
                  <Notice text={t('forYou.noSigns')} />
                  <Button kind="secondary" icon="calendar-outline" label={t('forYou.addBirth')} onPress={() => router.push('/profile/birth')} />
                </>
              ) : (
                <Button icon="sparkles" label={t(item.generate)} busy={busy} onPress={() => void generate()} />
              )}
            </Panel>
          )}
          {error ? <Notice tone="error" text={t(error)} /> : null}
          {row ? (
            // The website offers a PDF on every personal card; same sections as the screen.
            <PdfActions
              title={personalPdfTitle(type, row as PersonalRows[typeof type], { t })}
              html={() => personalPdfHtml(type, row as PersonalRows[typeof type], { lang, t, card })}
            />
          ) : null}
          {row && type === 'personal-summary' ? (
            <Button kind="secondary" icon="refresh" label={t('forYou.web.dashboard.personalSummary.refresh')} busy={busy} onPress={() => void generate(true)} />
          ) : null}
          {hasArchive(type) ? (
            <NavRow
              icon="archive-outline"
              title={t(type === 'weekly-impulse' ? 'forYou.web.weeklyImpulse.archiveTitle' : 'forYou.web.monthlyMessage.archiveTitle')}
              text={t(type === 'weekly-impulse' ? 'forYou.web.weeklyImpulse.archiveDescription' : 'forYou.web.monthlyMessage.archiveDescription')}
              onPress={() => router.push({ pathname: '/personal/archive', params: { type } } as unknown as Href)}
            />
          ) : null}
        </>
      )}
      <AppText variant="caption" center>
        {t('disclaimer.text')}
      </AppText>
    </>
  );
}

/** Period and signs of a text ("Week of 14 December · Sun Aries · Moon Pisces"). */
function Meta({ type, row }: { type: PersonalType; row: object | null }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const item = hubItem(type);
  const r = (row ?? {}) as Record<string, unknown>;
  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { ...opts, timeZone: 'UTC' }).format(new Date(`${iso.slice(0, 10)}T12:00:00Z`));
  let period: string | null = null;
  if (typeof r.date === 'string') period = fmt(r.date, { weekday: 'long', day: 'numeric', month: 'long' });
  else if (typeof r.weekStart === 'string') period = t('forYou.weekOf', { date: fmt(r.weekStart, { day: 'numeric', month: 'long' }) });
  else if (typeof r.monthStart === 'string') period = fmt(r.monthStart, { month: 'long', year: 'numeric' });
  else if (typeof r.year === 'number') period = t('forYou.web.annualReading.subtitle', { year: r.year });
  const sun = isSign(r.sunSign) ? t(`signNames.${r.sunSign}`) : null;
  const moon = isSign(r.moonSign) ? t(`signNames.${r.moonSign}`) : null;
  return (
    <View style={styles.meta}>
      <AppText muted>{t(item.subtitle)}</AppText>
      <View style={styles.badges}>
        {period ? <Badge label={period} icon="calendar-outline" /> : null}
        {sun && moon ? <Badge label={t('forYou.signsLine', { sun, moon })} tone="neutral" icon="planet-outline" /> : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  meta: { gap: space.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  empty: { alignItems: 'center', paddingVertical: space.xxl },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong },
}));
