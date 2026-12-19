import { useCallback, useState } from 'react';
import { Alert, Platform, View, type StyleProp, type ViewStyle } from 'react-native';

import { api } from '@/api';
import type { ShareLinkRequest } from '@/api/shareTypes';
import { haptics } from '@/lib/haptics';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

import { shareText, type SharePayload } from './share';

/** What a public link needs: the share request (null: not possible after all) and the text around the URL. */
export interface ShareLinkSpec {
  /** Built when pressed, so a caller can save the analysis first (East-West: links need a saved analysis). */
  request: () => Promise<ShareLinkRequest | null>;
  payload: (url: string) => SharePayload;
}

/**
 * Public share links (website ShareButton): POST /api/share creates the link (or returns the
 * existing one), then the system share sheet opens with the URL. Once a link exists it can be
 * withdrawn (DELETE /api/share); sharing again makes a new one.
 */
export function useShareLink() {
  const t = useT();
  const [busy, setBusy] = useState<'share' | 'revoke' | null>(null);
  const [last, setLast] = useState<ShareLinkRequest | null>(null);
  const [notice, setNotice] = useState<'error' | 'revoked' | null>(null);

  const share = useCallback(async (spec: ShareLinkSpec) => {
    setBusy('share');
    setNotice(null);
    haptics.select();
    try {
      const request = await spec.request();
      if (!request) return;
      const { url } = await api.shareLink(request);
      setLast(request);
      await shareText(spec.payload(url));
    } catch {
      haptics.error();
      setNotice('error');
    } finally {
      setBusy(null);
    }
  }, []);

  const revoke = useCallback(async () => {
    if (!last) return;
    setBusy('revoke');
    try {
      await api.unshareLink(last);
      haptics.success();
      setLast(null);
      setNotice('revoked');
    } catch {
      haptics.error();
      Alert.alert(t('sharing.revoke'), t('ui.shareFailed'));
    } finally {
      setBusy(null);
    }
  }, [last, t]);

  return { share, revoke, busy, hasLink: last !== null, notice };
}

/**
 * "Share link" and "Share as image" side by side (the link only where one can exist), with
 * "Disable link" once a link was shared and the result announced below.
 */
export function ShareActions({
  links,
  link,
  image,
  hint,
  style,
}: {
  /** The screen's useShareLink(), shared with its header icon (chooseShare). */
  links: ReturnType<typeof useShareLink>;
  link: ShareLinkSpec | null;
  image: { onPress: () => void; busy: boolean };
  /** A line under the buttons (e.g. that the analysis is saved first). */
  hint?: string | null;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useT();
  const styles = useStyles();
  return (
    <View style={[styles.wrap, style]}>
      <View style={styles.row}>
        {link ? (
          <Button
            kind="secondary"
            small
            icon="link-outline"
            label={t('sharing.shareLink')}
            accessibilityHint={t('sharing.shareLinkHint')}
            busy={links.busy === 'share'}
            onPress={() => void links.share(link)}
            style={styles.flex}
          />
        ) : null}
        <Button kind="secondary" small icon="image-outline" label={t('ui.shareImage')} busy={image.busy} onPress={image.onPress} style={styles.flex} />
      </View>
      {link && hint && !links.hasLink ? <Notice text={hint} /> : null}
      {links.notice === 'error' ? <Notice tone="error" text={t('sharing.error')} /> : null}
      {links.notice === 'revoked' ? <Notice tone="success" text={t('sharing.revoked')} /> : null}
      {links.hasLink ? <Button kind="ghost" small icon="unlink-outline" label={t('sharing.revoke')} busy={links.busy === 'revoke'} onPress={() => void links.revoke()} /> : null}
    </View>
  );
}

/** The header's share icon: link or picture (straight to the picture where no link is possible). */
export function chooseShare(t: ReturnType<typeof useT>, options: { link: (() => void) | null; image: () => void }) {
  if (!options.link || Platform.OS === 'web') {
    (options.link ?? options.image)();
    return;
  }
  const link = options.link;
  Alert.alert(t('sharing.chooseTitle'), t('sharing.chooseText'), [
    { text: t('sharing.shareLink'), onPress: link },
    { text: t('ui.shareImage'), onPress: options.image },
    { text: t('common.cancel'), style: 'cancel' },
  ]);
}

const useStyles = makeStyles(() => ({
  wrap: { gap: space.sm },
  row: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  flex: { flexGrow: 1, flexBasis: 140 },
}));
