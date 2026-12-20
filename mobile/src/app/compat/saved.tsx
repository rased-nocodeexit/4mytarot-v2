import { router, Stack, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { api } from '@/api';
import type { SavedCompatAnalysis } from '@/api/compatTypes';
import { useBundleText, useCompatBundle } from '@/features/compat/hooks';
import { useShareLink } from '@/features/share/ShareActions';
import { isSign, SIGN_GLYPHS } from '@/lib/astro';
import { CHINESE_EMOJI, isChineseSign } from '@/lib/chinese';
import { compatSharePayload } from '@/lib/compat';
import { haptics } from '@/lib/haptics';
import { useRemote } from '@/lib/remote';
import { useAuth } from '@/state/auth';
import { useSettings } from '@/state/settings';
import { Button, IconButton } from '@/ui/Button';
import { useDialog } from '@/ui/Dialog';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { PageTitle } from '@/ui/SectionHeader';
import { EmptyState, SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { fonts, space } from '@/ui/theme';

/** The account's saved East-West analyses (shared with the website): open again, delete. */
export default function SavedCompat() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const { status, user } = useAuth();
  const dialog = useDialog();
  const bundle = useCompatBundle();
  const bt = useBundleText(bundle.data);
  const saved = useRemote(status === 'signedIn' && user ? `compat.saved.${user.id}` : null, () => api.compatSaved(), 0);
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [deleteError, setDeleteError] = useState(false);
  const links = useShareLink();

  // Back from a new analysis: show it.
  const { reload } = saved;
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) firstFocus.current = false;
      else reload();
    }, [reload]),
  );

  const remove = async (item: SavedCompatAnalysis) => {
    const ok = await dialog.confirm({
      icon: 'trash-outline',
      title: t('compat.deleteTitle'),
      message: t('compat.deleteText'),
      confirmLabel: t('compat.delete'),
      destructive: true,
    });
    if (!ok) return;
    setDeleteError(false);
    try {
      await api.compatDelete(item.id);
      haptics.success();
      setRemoved((prev) => new Set(prev).add(item.id));
      dialog.toast(t('dialog.compatDeleted'));
    } catch {
      haptics.error();
      setDeleteError(true);
    }
  };

  const open = (item: SavedCompatAnalysis) => {
    const q = new URLSearchParams({
      auto: '1',
      p1n: item.person1.name ?? '',
      p1d: item.person1.birthDate,
      p1t: item.person1.birthTime ?? '',
      p2n: item.person2.name ?? '',
      p2d: item.person2.birthDate,
      p2t: item.person2.birthTime ?? '',
    });
    router.push(`/compat/analysis?${q.toString()}` as Href);
  };

  const date = (iso: string) => new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

  if (status !== 'signedIn') {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('compat.savedTitle') }} />
        <EmptyState icon="bookmark-outline" title={t('compat.savedTitle')} text={t('compat.savedSignIn')} action={t('ui.signIn')} onAction={() => router.push('/account')} />
      </Screen>
    );
  }

  return (
    <Screen underHeader wide onRefresh={saved.reload} refreshing={saved.refreshing && saved.data !== null}>
      <Stack.Screen options={{ title: t('compat.savedTitle') }} />
      <PageTitle title={t('compat.savedTitle')} lead={t('compat.savedText')} />
      {deleteError ? <Notice tone="error" text={bt('eastWest.deleteError') || t('errors.unknown')} /> : null}
      {links.notice === 'error' ? <Notice tone="error" text={t('sharing.error')} /> : null}
      <RemoteView state={saved} skeleton={<SkeletonList count={3} />}>
        {(data) => {
          const items = data.analyses.filter((a) => !removed.has(a.id));
          if (!items.length)
            return (
              <EmptyState
                icon="bookmark-outline"
                title={t('compat.savedEmpty')}
                text={t('compat.savedEmptyText')}
                action={bt('eastWest.createOwn') || bt('combinedCompatibility.startQuiz')}
                onAction={() => router.push('/compat/analysis')}
              />
            );
          return (
            <View style={[styles.list, tablet && styles.grid]}>
              {items.map((item, i) => {
                const n1 = item.person1.name || bt('combinedCompatibility.person1');
                const n2 = item.person2.name || bt('combinedCompatibility.person2');
                return (
                  <Appear key={item.id} index={i} style={tablet ? styles.gridItem : undefined}>
                    {/* Open and delete are two separate targets (a button inside a button is not reachable with a screen reader). */}
                    <Panel>
                      <View style={styles.row}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`${n1} & ${n2}: ${item.scores.combined} %. ${t('compat.savedOpen')}`}
                          onPress={() => open(item)}
                          style={({ pressed }) => [styles.open, pressed && styles.pressed]}
                        >
                          <View style={styles.score}>
                            <AppText style={styles.scoreNumber} maxFontSizeMultiplier={1.3}>
                              {item.scores.combined}
                            </AppText>
                            <AppText variant="caption">%</AppText>
                          </View>
                          <View style={styles.body}>
                            <AppText variant="bodyStrong" numberOfLines={2}>
                              {n1} & {n2}
                            </AppText>
                            <AppText variant="small" muted>
                              {[item.person1, item.person2]
                                .map((p) => `${isSign(p.sunSign) ? SIGN_GLYPHS[p.sunSign] : ''} ${isChineseSign(p.chineseSign) ? CHINESE_EMOJI[p.chineseSign] : ''}`.trim())
                                .join('  ·  ')}
                            </AppText>
                            <AppText variant="caption">{date(item.createdAt)}</AppText>
                          </View>
                        </Pressable>
                        <IconButton
                          icon="link-outline"
                          label={`${t('sharing.shareLink')}: ${n1} & ${n2}`}
                          disabled={links.busy !== null}
                          onPress={() =>
                            void links.share({
                              request: async () => ({ kind: 'compatibility', id: item.id, lang }),
                              payload: (url) => compatSharePayload({ title: bt('combinedCompatibility.pageTitle') || t('compat.title'), first: n1, second: n2, score: item.scores.combined, url }),
                            })
                          }
                        />
                        <IconButton icon="trash-outline" label={`${t('compat.delete')}: ${n1} & ${n2}`} onPress={() => void remove(item)} />
                      </View>
                    </Panel>
                  </Appear>
                );
              })}
            </View>
          );
        }}
      </RemoteView>
      <Button kind="secondary" icon="add" label={bt('eastWest.createOwn') || bt('combinedCompatibility.newAnalysis')} onPress={() => router.push('/compat/analysis')} />
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  list: { gap: space.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  gridItem: { width: '50%', paddingRight: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
  pressed: { opacity: 0.75 },
  score: { width: 62, height: 62, borderRadius: 31, borderWidth: 2, borderColor: c.accent, alignItems: 'center', justifyContent: 'center', backgroundColor: c.accentSoft },
  scoreNumber: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, color: c.ink },
  body: { flex: 1, gap: 2 },
}));
