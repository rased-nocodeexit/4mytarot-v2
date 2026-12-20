import { View } from 'react-native';

import type { PersonalRows } from '@/api/personalTypes';
import type { PersonalState } from '@/features/personal/hooks';
import { hubItem } from '@/features/personal/hub';
import { PersonalView } from '@/features/personal/views';
import type { StringKey } from '@/i18n/types';
import { isSign } from '@/lib/astro';
import type { PersonalHoroscopeType } from '@/lib/horoscopeView';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { StaleNote } from '@/ui/RemoteView';
import { ErrorState, SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** The personal box's heading: the website's horoscope pages (daily and area: "personalized", weekly: its own). */
const TITLE: Record<PersonalHoroscopeType, StringKey> = {
  'daily-horoscope': 'astroPlus.web.personalized.title',
  'weekly-horoscope': 'forYou.web.weeklyHoroscope.personalTitle',
  'life-area-horoscope': 'astroPlus.web.personalized.title',
};

/**
 * The premium member's personal horoscope where the public text stands (the website's
 * DailyPersonal / WeeklyPersonal / LifeAreaPersonal): the stored text of the period, read without
 * AI; when there is none yet, a button has it written (the website's AI budget applies). Refresh
 * reads the account again (a text written on the website meanwhile shows up).
 */
export function PersonalHoroscope<T extends PersonalHoroscopeType>({ type, personal }: { type: T; personal: PersonalState<T> }) {
  const { t } = useSettings();
  const styles = useStyles();
  const item = hubItem(type);
  const { remote, content: row, isNew, generating, generateError } = personal;
  const sun = row && isSign(row.sunSign) ? t(`signNames.${row.sunSign}`) : null;
  const moon = row && isSign(row.moonSign) ? t(`signNames.${row.moonSign}`) : null;

  return (
    <View style={styles.stack}>
      <View style={styles.head}>
        <View style={styles.crown}>
          <Icon name="diamond" size={18} />
        </View>
        <View style={styles.flex}>
          <AppText variant="heading">{t(TITLE[type])}</AppText>
          <AppText variant="small" muted>
            {t('astroPlus.web.personalized.subtitle')}
          </AppText>
        </View>
      </View>
      <View style={styles.badges}>
        <Badge label={t('ui.premium.title')} tone="premium" icon="diamond-outline" />
        {isNew ? <Badge label={t('forYou.web.dailyHoroscope.new')} tone="new" /> : null}
        {sun && moon ? <Badge label={t('forYou.signsLine', { sun, moon })} tone="neutral" icon="planet-outline" /> : null}
      </View>

      {remote.error && remote.cachedAt ? <StaleNote at={remote.cachedAt} onRetry={remote.reload} /> : null}
      {remote.status === 'loading' && !row ? (
        <SkeletonList count={2} lines={3} />
      ) : remote.status === 'error' && !row ? (
        <ErrorState code={remote.error} onRetry={remote.reload} compact />
      ) : row ? (
        <>
          <PersonalView type={type} row={row as PersonalRows[T]} />
          <Button kind="ghost" small icon="refresh" label={t('astroPlus.web.refresh')} busy={remote.status === 'loading'} onPress={remote.reload} />
        </>
      ) : (
        <Panel tone="feature" style={styles.empty}>
          <Icon name={item.icon} size={28} />
          <AppText variant="subheading" center>
            {generating ? t('forYou.generating') : t('forYou.notYet')}
          </AppText>
          <AppText variant="small" muted center>
            {t(item.subtitle)}
          </AppText>
          <Button icon="sparkles" label={t(item.generate)} busy={generating} onPress={() => void personal.generate()} />
        </Panel>
      )}
      {generateError ? <Notice tone="error" text={t(generateError)} /> : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  stack: { gap: space.lg },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  crown: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong },
  flex: { flex: 1, gap: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: space.xl },
}));
