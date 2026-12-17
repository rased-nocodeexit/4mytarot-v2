import NetInfo from '@react-native-community/netinfo';
import { useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/state/settings';

import { Icon } from './Icon';
import { AppText } from './Text';
import { makeStyles, useTheme } from './ThemeProvider';
import { elevation, radius, space } from './theme';

/**
 * App-wide connection banner: a pill at the top while offline ("everything on your device
 * keeps working"), and a short "back online" when the connection returns.
 */
export function OfflineBanner() {
  const t = useT();
  const styles = useStyles();
  const { colors, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<'online' | 'offline' | 'back'>('online');
  const wasOffline = useRef(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = NetInfo.addEventListener((s) => {
      const offline = s.isConnected === false || s.isInternetReachable === false;
      clearTimeout(timer);
      if (offline) {
        wasOffline.current = true;
        setState('offline');
      } else if (wasOffline.current) {
        wasOffline.current = false;
        setState('back');
        timer = setTimeout(() => setState('online'), 2200);
      }
    });
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  if (state === 'online') return null;
  const offline = state === 'offline';
  return (
    <View pointerEvents="none" style={[styles.host, { top: insets.top + (Platform.OS === 'web' ? space.sm : space.xs) }]}>
      <Animated.View
        entering={reduceMotion ? undefined : FadeInUp.duration(260)}
        exiting={reduceMotion ? undefined : FadeOutUp.duration(200)}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[styles.pill, elevation(2, colors)]}
      >
        <Icon name={offline ? 'cloud-offline-outline' : 'cloud-done-outline'} size={16} color={offline ? colors.accent : colors.success} />
        <View style={styles.texts}>
          <AppText variant="smallStrong">{offline ? t('ui.offline') : t('ui.backOnline')}</AppText>
          {offline ? (
            <AppText variant="caption" numberOfLines={2}>
              {t('ui.offlineText')}
            </AppText>
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  host: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 100 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    maxWidth: 420,
    marginHorizontal: space.lg,
    paddingVertical: space.sm,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    backgroundColor: c.surfaceFloat,
    borderWidth: 1,
    borderColor: c.lineStrong,
  },
  texts: { flexShrink: 1 },
}));
