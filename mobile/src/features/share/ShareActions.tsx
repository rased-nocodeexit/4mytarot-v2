import { useCallback, useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { api } from '@/api';
import type { ShareLinkRequest } from '@/api/shareTypes';
import { copyText } from '@/features/partner/clipboard';
import { haptics } from '@/lib/haptics';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { useDialog, type DialogApi } from '@/ui/Dialog';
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
 * existing one), then a dialog says it is ready and offers the share sheet or copying it. Once
 * a link exists it can be withdrawn after a confirmation (DELETE /api/share); sharing again
 * makes a new one.
 */
export function useShareLink() {
  const t = useT();
  const dialog = useDialog();
  const [busy, setBusy] = useState<'share' | 'revoke' | null>(null);
  const [last, setLast] = useState<ShareLinkRequest | null>(null);
  const [notice, setNotice] = useState<'error' | null>(null);

  const share = useCallback(async (spec: ShareLinkSpec) => {
    setBusy('share');
    setNotice(null);
    haptics.select();
    try {
      const request = await spec.request();
      if (!request) return;
      const { url } = await api.shareLink(request);
      setLast(request);
      setBusy(null);
      void dialog.success({
        icon: 'link-outline',
        title: t('dialog.shareLink.title'),
        message: t('dialog.shareLink.text'),
        actions: [
          {
            label: t('sharing.shareLink'),
            icon: 'share-outline',
            onPress: () => void shareText(spec.payload(url)).catch(() => dialog.toast(t('dialog.shareFailed'), { tone: 'error' })),
          },
          {
            label: t('dialog.shareLink.copy'),
            icon: 'copy-outline',
            kind: 'secondary',
            onPress: () =>
              void copyText(url, t('dialog.shareLink.copied')).then((ok) =>
                dialog.toast(ok ? t('dialog.shareLink.copied') : t('dialog.shareFailed'), { tone: ok ? 'success' : 'error' }),
              ),
          },
          { label: t('dialog.done'), kind: 'ghost' },
        ],
      });
    } catch {
      haptics.error();
      setNotice('error');
    } finally {
      setBusy(null);
    }
  }, [dialog, t]);

  const revoke = useCallback(async () => {
    if (!last) return;
    const ok = await dialog.confirm({
      icon: 'unlink-outline',
      title: t('dialog.revoke.title'),
      message: t('dialog.revoke.text'),
      confirmLabel: t('sharing.revoke'),
      destructive: true,
    });
    if (!ok) return;
    setBusy('revoke');
    try {
      await api.unshareLink(last);
      haptics.success();
      setLast(null);
      dialog.toast(t('sharing.revoked'));
    } catch {
      haptics.error();
      dialog.toast(t('dialog.shareFailed'), { tone: 'error' });
    } finally {
      setBusy(null);
    }
  }, [last, t, dialog]);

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
      {links.hasLink ? <Button kind="ghost" small icon="unlink-outline" label={t('sharing.revoke')} busy={links.busy === 'revoke'} onPress={() => void links.revoke()} /> : null}
    </View>
  );
}

/** The header's share icon: link or picture (straight to the picture where no link is possible). */
export function chooseShare(dialog: DialogApi, t: ReturnType<typeof useT>, options: { link: (() => void) | null; image: () => void }) {
  if (!options.link) {
    options.image();
    return;
  }
  void dialog.success({
    neutral: true,
    icon: 'share-social-outline',
    title: t('sharing.chooseTitle'),
    message: t('sharing.chooseText'),
    actions: [
      { label: t('sharing.shareLink'), icon: 'link-outline', onPress: options.link },
      { label: t('ui.shareImage'), icon: 'image-outline', kind: 'secondary', onPress: options.image },
      { label: t('common.cancel'), kind: 'ghost' },
    ],
  });
}

const useStyles = makeStyles(() => ({
  wrap: { gap: space.sm },
  row: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  flex: { flexGrow: 1, flexBasis: 140 },
}));
