import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AccessibilityInfo, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp, FadeOut, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptics } from '@/lib/haptics';
import { useT } from '@/state/settings';

import { Button } from './Button';
import { createDialogStore, type ConfirmOptions, type DialogRequest, type DialogStore, type SuccessOptions, type Toast, type ToastTone } from './dialog/store';
import { Icon, type IconName } from './Icon';
import { CardImage } from './TarotCard';
import { AppText } from './Text';
import { makeStyles, useLayout, useTheme } from './ThemeProvider';
import { elevation, HIT, motion, radius, space } from './theme';

export type { ConfirmOptions, SuccessAction, SuccessOptions, ToastTone } from './dialog/store';

export interface DialogApi {
  /** Asks first (destructive: red, with a warning haptic); true when confirmed. */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** A completion with next steps; the chosen action's onPress runs once the dialog is closed. Resolves with its index (null: dismissed). */
  success: (options: SuccessOptions) => Promise<number | null>;
  /** A short note at the bottom that goes away by itself (copied, saved, toggled). */
  toast: (text: string, options?: { tone?: ToastTone; duration?: number }) => void;
}

const DialogContext = createContext<DialogApi | null>(null);

/** iOS cannot present the share sheet while a modal is still closing. */
const AFTER_CLOSE_MS = Platform.OS === 'ios' ? 380 : 0;

/**
 * The app's dialogs and toasts (the website's dialog family in the Noir & Or palette): a
 * bottom sheet on phones, a centred 24 pt panel on tablets and wide web windows. Mounted once
 * in the root layout; screens use `useDialog()`.
 */
export function DialogProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => createDialogStore());
  const api = useMemo<DialogApi>(
    () => ({
      confirm: (options) => store.confirm(options),
      success: async (options) => {
        const index = await store.success(options);
        const action = index === null ? undefined : options.actions?.[index];
        if (action?.onPress) {
          const run = action.onPress;
          if (AFTER_CLOSE_MS) setTimeout(run, AFTER_CLOSE_MS);
          else run();
        }
        return index;
      },
      toast: (text, options) => void store.toast(text, options),
    }),
    [store],
  );
  return (
    <DialogContext.Provider value={api}>
      {children}
      <ToastHost store={store} />
      <DialogHost store={store} />
    </DialogContext.Provider>
  );
}

export function useDialog(): DialogApi {
  const api = useContext(DialogContext);
  if (!api) throw new Error('useDialog needs <DialogProvider> (src/app/_layout.tsx)');
  return api;
}

function useStore(store: DialogStore) {
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}

// ---- Dialog ---------------------------------------------------------------------------------

function DialogHost({ store }: { store: DialogStore }) {
  const { dialog } = useStore(store);
  return (
    <Modal
      visible={dialog !== null}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
      onRequestClose={() => store.dismiss()}
    >
      {dialog ? <DialogSurface key={dialog.id} request={dialog} store={store} /> : null}
    </Modal>
  );
}

function DialogSurface({ request, store }: { request: DialogRequest; store: DialogStore }) {
  const t = useT();
  const styles = useStyles();
  const { colors, scheme, reduceMotion } = useTheme();
  const { width, height } = useLayout();
  const insets = useSafeAreaInsets();
  const sheet = width < 560;
  const destructive = request.kind === 'confirm' && !!request.options.destructive;
  const { title, message } = request.options;
  const titleId = `dialog-title-${request.id}`;

  useEffect(() => {
    if (destructive) haptics.warning();
    else if (request.kind === 'success' && !request.options.neutral) haptics.success();
    // Android reads a new window's content by itself; iOS and web move focus into the modal.
    if (Platform.OS === 'android') AccessibilityInfo.announceForAccessibility([title, message].filter(Boolean).join('. '));
  }, [destructive, request, title, message]);

  const entering = reduceMotion
    ? FadeIn.duration(motion.fast)
    : sheet
      ? SlideInDown.springify().damping(22).stiffness(210)
      : FadeInDown.duration(motion.base).springify().damping(20).stiffness(220);

  const tone = destructive ? 'danger' : request.kind === 'success' && !request.options.neutral ? 'success' : 'accent';
  const icon: IconName =
    request.options.icon ?? (request.kind === 'success' ? 'checkmark' : destructive ? 'trash-outline' : 'help-circle-outline');
  const cardKey = request.kind === 'success' ? request.options.cardKey : null;

  return (
    <View style={[styles.root, sheet ? styles.rootSheet : styles.rootCentred]}>
      <Animated.View entering={FadeIn.duration(reduceMotion ? motion.fast : motion.base)} style={StyleSheet.absoluteFill}>
        {Platform.OS !== 'android' ? <BlurView intensity={18} tint={scheme === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} /> : null}
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: scheme === 'dark' ? 'rgba(7, 7, 6, 0.66)' : 'rgba(23, 21, 18, 0.38)' }]}
          onPress={() => store.dismiss()}
          accessible={false}
          importantForAccessibility="no"
          tabIndex={-1}
        />
      </Animated.View>
      <Animated.View
        entering={entering}
        accessibilityViewIsModal
        role={request.kind === 'confirm' ? 'alertdialog' : 'dialog'}
        aria-modal
        aria-labelledby={titleId}
        style={[
          styles.panel,
          sheet ? styles.sheet : styles.centred,
          sheet ? { paddingBottom: Math.max(insets.bottom, space.md) + space.lg, maxHeight: height - insets.top - space.xl } : { maxHeight: height - space.xxxl },
          elevation(3, colors),
        ]}
      >
        <LinearGradient colors={colors.aura} style={styles.aura} pointerEvents="none" />
        <LinearGradient colors={['transparent', colors.foil[1], 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.foilEdge} pointerEvents="none" />
        {sheet ? <View style={styles.grabber} importantForAccessibility="no" accessibilityElementsHidden /> : null}
        <ScrollView style={styles.scroll} contentContainerStyle={styles.body} bounces={false} keyboardShouldPersistTaps="handled">
          {cardKey ? (
            <View style={styles.cardWrap} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              <CardImage cardKey={cardKey} width={84} />
              <View style={styles.cardCheck}>
                <Icon name="checkmark" size={16} color={colors.accentInk} />
              </View>
            </View>
          ) : (
            <View style={[styles.medallion, tone === 'danger' && styles.medallionDanger, tone === 'success' && styles.medallionSuccess]}>
              <Icon name={icon} size={28} color={tone === 'danger' ? colors.danger : tone === 'success' ? colors.success : colors.accent} />
            </View>
          )}
          <AppText variant="heading" center nativeID={titleId} style={styles.title}>
            {title}
          </AppText>
          {message ? (
            <AppText muted center>
              {message}
            </AppText>
          ) : null}
        </ScrollView>
        <View style={styles.actions}>
          {request.kind === 'confirm' ? (
            <>
              <Button
                kind={destructive ? 'destructive' : 'primary'}
                icon={destructive ? (request.options.icon ?? 'trash-outline') : undefined}
                label={request.options.confirmLabel ?? t('common.continue')}
                silent={destructive}
                onPress={() => {
                  if (destructive) haptics.warning();
                  store.answer(request.id, true);
                }}
              />
              <Button kind="secondary" label={request.options.cancelLabel ?? t('common.cancel')} onPress={() => store.answer(request.id, false)} />
            </>
          ) : (
            (request.options.actions?.length ? request.options.actions : [{ label: t('dialog.done') }]).map((action, i) => (
              <Button
                key={`${i}-${action.label}`}
                kind={action.kind ?? (i === 0 ? 'primary' : 'secondary')}
                icon={action.icon}
                label={action.label}
                onPress={() => store.answer(request.id, i)}
              />
            ))
          )}
        </View>
        {!sheet ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            onPress={() => store.dismiss()}
            hitSlop={4}
            style={({ pressed }) => [styles.close, pressed && styles.closePressed]}
          >
            <Icon name="close" size={20} color={colors.inkMuted} />
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

// ---- Toasts ---------------------------------------------------------------------------------

function ToastHost({ store }: { store: DialogStore }) {
  const { toasts } = useStore(store);
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  if (!toasts.length) return null;
  return (
    <View pointerEvents="box-none" style={[styles.toastHost, { bottom: insets.bottom + (Platform.OS === 'web' ? space.xl : 72) }]}>
      {toasts.map((toast) => (
        <ToastPill key={toast.id} toast={toast} onDismiss={() => store.dropToast(toast.id)} />
      ))}
    </View>
  );
}

function ToastPill({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const styles = useStyles();
  const { colors, reduceMotion } = useTheme();
  const t = useT();
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(toast.text);
  }, [toast.text]);
  const icon: IconName = toast.tone === 'error' ? 'alert-circle' : toast.tone === 'info' ? 'information-circle' : 'checkmark-circle';
  const color = toast.tone === 'error' ? colors.danger : toast.tone === 'info' ? colors.accent : colors.success;
  return (
    <Animated.View
      entering={reduceMotion ? FadeIn.duration(motion.fast) : FadeInUp.duration(motion.base).springify().damping(20).stiffness(220)}
      exiting={FadeOut.duration(motion.fast)}
      style={[styles.toastShadow, elevation(2, colors)]}
    >
      <Pressable
        onPress={onDismiss}
        accessibilityRole={toast.tone === 'error' ? 'alert' : 'text'}
        accessibilityLiveRegion="polite"
        accessibilityLabel={toast.text}
        accessibilityHint={t('dialog.toastHint')}
        style={[styles.toast, toast.tone === 'error' && styles.toastError, toast.tone === 'success' && styles.toastSuccess]}
      >
        <Icon name={icon} size={20} color={color} />
        <AppText variant="smallStrong" style={styles.toastText}>
          {toast.text}
        </AppText>
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1 },
  rootSheet: { justifyContent: 'flex-end' },
  rootCentred: { justifyContent: 'center', alignItems: 'center', padding: space.xl },
  panel: {
    backgroundColor: c.surfaceFloat,
    borderColor: c.lineStrong,
    borderWidth: StyleSheet.hairlineWidth * 2,
    overflow: 'hidden',
  },
  sheet: {
    width: '100%',
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderBottomWidth: 0,
    paddingTop: space.sm,
    paddingHorizontal: space.xl,
  },
  centred: { width: '100%', maxWidth: 440, borderRadius: 24, paddingTop: space.xxl, paddingBottom: space.xl, paddingHorizontal: space.xxl },
  aura: { position: 'absolute', top: 0, left: 0, right: 0, height: 180 },
  foilEdge: { position: 'absolute', top: 0, left: space.xxl, right: space.xxl, height: 1, opacity: 0.9 },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: radius.pill, backgroundColor: c.lineStrong, marginBottom: space.lg },
  scroll: { flexGrow: 0 },
  body: { alignItems: 'center', gap: space.sm, paddingTop: space.sm, paddingBottom: space.xl },
  medallion: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.accentSoft,
    borderWidth: 1,
    borderColor: c.lineStrong,
    marginBottom: space.sm,
  },
  medallionDanger: { backgroundColor: c.dangerSoft, borderColor: c.dangerLine },
  medallionSuccess: { backgroundColor: c.successSoft, borderColor: c.successLine },
  cardWrap: { marginBottom: space.md, transform: [{ rotate: '-4deg' }] },
  cardCheck: {
    position: 'absolute',
    right: -10,
    bottom: -8,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.accent,
    borderWidth: 2,
    borderColor: c.surfaceFloat,
  },
  title: { marginTop: space.xs },
  actions: { gap: space.sm },
  close: { position: 'absolute', top: space.sm, right: space.sm, width: HIT, height: HIT, borderRadius: HIT / 2, alignItems: 'center', justifyContent: 'center' },
  closePressed: { backgroundColor: c.accentSoft },
  toastHost: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg },
  toastShadow: { borderRadius: radius.pill, maxWidth: 520 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: HIT,
    paddingVertical: space.sm + 2,
    paddingLeft: space.md + 2,
    paddingRight: space.lg + 2,
    borderRadius: radius.pill,
    backgroundColor: c.surfaceFloat,
    borderWidth: 1,
    borderColor: c.lineStrong,
  },
  toastSuccess: { borderColor: c.successLine },
  toastError: { borderColor: c.dangerLine },
  toastText: { flexShrink: 1 },
}));
