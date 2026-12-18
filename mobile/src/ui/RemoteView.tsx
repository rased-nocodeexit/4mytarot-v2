import type { ReactNode } from 'react';
import { Pressable } from 'react-native';

import type { RemoteState } from '@/lib/remote';
import { useSettings } from '@/state/settings';

import { Icon } from './Icon';
import { ErrorState, SkeletonList } from './states';
import { AppText } from './Text';
import { makeStyles } from './ThemeProvider';
import { HIT, space } from './theme';

/**
 * Online data in three states: skeleton while loading, an error with retry when nothing can
 * be shown, else the content (plus a quiet note when an older saved copy is shown).
 */
export function RemoteView<T>({ state, skeleton, children }: { state: RemoteState<T>; skeleton?: ReactNode; children: (data: T) => ReactNode }) {
  if (state.status === 'loading' || (state.data === null && state.refreshing)) return <>{skeleton ?? <SkeletonList />}</>;
  if (state.status === 'error' || state.data === null) return <ErrorState code={state.error} onRetry={state.reload} />;
  return (
    <>
      {state.error && state.cachedAt ? <StaleNote at={state.cachedAt} onRetry={state.reload} /> : null}
      {children(state.data)}
    </>
  );
}

/** "Saved copy from …" with a retry, when a refresh failed. */
export function StaleNote({ at, onRetry }: { at: number; onRetry: () => void }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const time = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(at));
  return (
    <Pressable accessibilityRole="button" accessibilityHint={t('ui.retry')} onPress={onRetry} style={({ pressed }) => [styles.note, pressed && styles.pressed]}>
      <Icon name="cloud-offline-outline" size={16} />
      <AppText variant="caption" style={styles.text}>
        {t('ui.savedCopy', { time })}
      </AppText>
      <Icon name="refresh" size={16} />
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: HIT - 8,
    paddingHorizontal: space.md,
    borderRadius: 999,
    backgroundColor: c.surfaceSunken,
    borderWidth: 1,
    borderColor: c.line,
    alignSelf: 'flex-start',
  },
  text: { flexShrink: 1 },
  pressed: { opacity: 0.7 },
}));

