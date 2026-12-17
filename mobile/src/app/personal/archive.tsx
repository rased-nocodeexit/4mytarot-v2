import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { api, isApiError, type ApiErrorCode } from '@/api';
import type { MonthlyMessageRow, WeeklyImpulseRow } from '@/api/personalTypes';
import { CardTile, Section } from '@/features/personal/views';
import { Locked, usePremium } from '@/features/premium/Locked';
import { useAuth } from '@/state/auth';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { EmptyState, ErrorState, SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

type Kind = 'weekly-impulse' | 'monthly-message';
type Row = WeeklyImpulseRow | MonthlyMessageRow;

/** Past weekly impulses or monthly messages (GET personal/archive, newest first, paged). */
export default function PersonalArchive() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const kind: Kind = type === 'monthly-message' ? 'monthly-message' : 'weekly-impulse';
  const { lang, t } = useSettings();
  const { user } = useAuth();
  const { premium } = usePremium();
  const styles = useStyles();
  const [items, setItems] = useState<Row[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [state, setState] = useState<'loading' | 'ready' | 'more' | 'error'>('loading');
  const [error, setError] = useState<ApiErrorCode | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const title = t(kind === 'weekly-impulse' ? 'forYou.web.weeklyImpulse.archiveTitle' : 'forYou.web.monthlyMessage.archiveTitle');

  const load = useCallback(
    async (p: number) => {
      try {
        const res = await api.personalArchive(kind, lang, p);
        setItems((prev) => (p === 0 ? (res.items as Row[]) : [...prev, ...(res.items as Row[])]));
        setHasMore(res.hasMore);
        setPage(p);
        setState('ready');
      } catch (e) {
        setError(isApiError(e) ? e.code : 'unknown');
        setState(p === 0 ? 'error' : 'ready');
      }
    },
    [kind, lang],
  );

  // First page on open (the callbacks set the state, never the effect body itself).
  useEffect(() => {
    if (!premium || !user) return;
    let alive = true;
    api.personalArchive(kind, lang, 0).then(
      (res) => {
        if (!alive) return;
        setItems(res.items as Row[]);
        setHasMore(res.hasMore);
        setPage(0);
        setState('ready');
      },
      (e) => {
        if (!alive) return;
        setError(isApiError(e) ? e.code : 'unknown');
        setState('error');
      },
    );
    return () => {
      alive = false;
    };
  }, [premium, user, kind, lang]);

  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { ...opts, timeZone: 'UTC' }).format(new Date(`${iso.slice(0, 10)}T12:00:00Z`));
  const period = (r: Row) =>
    'weekStart' in r ? t('forYou.weekOf', { date: fmt(r.weekStart, { day: 'numeric', month: 'long', year: 'numeric' }) }) : fmt(r.monthStart, { month: 'long', year: 'numeric' });

  return (
    <Screen underHeader wide onRefresh={premium ? () => { setState('loading'); void load(0); } : undefined} refreshing={false}>
      <Stack.Screen options={{ title }} />
      <AppText muted>{t(kind === 'weekly-impulse' ? 'forYou.web.weeklyImpulse.archiveDescription' : 'forYou.web.monthlyMessage.archiveDescription')}</AppText>
      {!premium ? (
        <Locked title={title} text={t(kind === 'weekly-impulse' ? 'forYou.web.weeklyImpulse.subscribePrompt' : 'forYou.web.monthlyMessage.subscribePrompt')} />
      ) : state === 'loading' ? (
        <SkeletonList count={4} lines={2} />
      ) : state === 'error' ? (
        <ErrorState code={error} onRetry={() => { setState('loading'); void load(0); }} />
      ) : items.length === 0 ? (
        <EmptyState icon="archive-outline" title={t('ui.emptyTitle')} text={t(kind === 'weekly-impulse' ? 'forYou.web.weeklyImpulse.noArchive' : 'forYou.web.monthlyMessage.noArchive')} />
      ) : (
        <>
          {items.map((r, i) => {
            const expanded = open === r.id;
            return (
              <Appear key={r.id} index={i}>
                <Panel onPress={() => setOpen(expanded ? null : r.id)} accessibilityLabel={period(r)} accessibilityHint={expanded ? t('ui.showLess') : t('ui.showMore')}>
                  <View style={styles.head}>
                    <AppText variant="subheading" style={styles.flex}>
                      {period(r)}
                    </AppText>
                    <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={18} />
                  </View>
                  {expanded ? (
                    <>
                      <View style={styles.cards}>
                        {'cardId' in r ? (
                          <CardTile cardId={r.cardId} reversed={r.cardReversed} width={84} />
                        ) : (
                          <>
                            <CardTile cardId={r.focusCardId} reversed={r.focusCardReversed} caption={t('forYou.web.monthlyMessage.focusCard')} width={84} />
                            <CardTile cardId={r.challengeCardId} reversed={r.challengeCardReversed} caption={t('forYou.web.monthlyMessage.challengeCard')} width={84} />
                          </>
                        )}
                      </View>
                      <AppText>{r.message}</AppText>
                      {'advice' in r ? (
                        <Section label={t('forYou.web.weeklyImpulse.weeklyAdvice')} text={r.advice} />
                      ) : (
                        <>
                          <Section label={t('forYou.web.monthlyMessage.focusAdvice')} text={r.focusAdvice} />
                          <Section label={t('forYou.web.monthlyMessage.challengeAdvice')} text={r.challengeAdvice} />
                        </>
                      )}
                    </>
                  ) : (
                    <AppText variant="small" muted numberOfLines={3}>
                      {r.message}
                    </AppText>
                  )}
                </Panel>
              </Appear>
            );
          })}
          {hasMore ? <Button kind="secondary" label={t('forYou.loadMore')} busy={state === 'more'} onPress={() => { setState('more'); void load(page + 1); }} /> : null}
        </>
      )}
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  cards: { flexDirection: 'row', gap: space.lg, justifyContent: 'center' },
}));
