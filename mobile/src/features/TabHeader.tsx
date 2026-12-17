import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Icon } from '@/ui/Icon';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { fonts, HIT, space } from '@/ui/theme';

/** Initials of the account for the avatar (display name, else e-mail). */
export function initials(name: string | null | undefined, email: string | null | undefined): string {
  const source = (name ?? '').trim() || (email ?? '').split('@')[0] || '';
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  const letters = parts.length >= 2 ? parts[0][0] + parts[1][0] : source.slice(0, 2);
  return letters.toLocaleUpperCase();
}

/** The round account button at the top right of every tab: opens Settings (account, premium, app). */
export function AvatarButton() {
  const t = useT();
  const styles = useStyles();
  const { status, user, entitlements } = useAuth();
  const signedIn = status === 'signedIn' && user;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('ui.account')}
      hitSlop={6}
      onPress={() => {
        haptics.tap();
        router.push('/settings');
      }}
      style={({ pressed }) => [styles.avatar, signedIn && styles.avatarSigned, pressed && styles.pressed]}
    >
      {signedIn ? (
        <AppText style={styles.initials} maxFontSizeMultiplier={1.2}>
          {initials(user.displayName, user.email)}
        </AppText>
      ) : (
        <Icon name="person-outline" size={20} />
      )}
      {entitlements?.premium ? (
        <View style={styles.crown}>
          <Icon name="diamond" size={9} />
        </View>
      ) : null}
    </Pressable>
  );
}

/** Top of a tab screen: eyebrow + large serif title, the account button on the right. */
export function TabHeader({ eyebrow, title, lead, right }: { eyebrow?: string; title: string; lead?: string; right?: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.titles}>
          {eyebrow ? <AppText variant="eyebrow">{eyebrow}</AppText> : null}
          <AppText variant="display">{title}</AppText>
        </View>
        <View style={styles.actions}>
          {right}
          <AvatarButton />
        </View>
      </View>
      {lead ? <AppText muted>{lead}</AppText> : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  titles: { flex: 1, gap: space.xs },
  actions: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingTop: 2 },
  avatar: {
    width: HIT,
    height: HIT,
    borderRadius: HIT / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.surfaceRaised,
    borderWidth: 1,
    borderColor: c.lineStrong,
  },
  avatarSigned: { backgroundColor: c.accentSoft },
  initials: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: c.accent },
  crown: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
}));
