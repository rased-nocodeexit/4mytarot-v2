import { router, Stack, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Platform, View } from 'react-native';

import { api } from '@/api';
import { APP_VERSION, PARTNER_AREA_ENABLED, PURCHASES_ENABLED } from '@/config';
import { LANGS } from '@/content/types';
import { AiConsentFacts } from '@/features/AiConsentNotice';
import { APP_PAGE_IDS, PAGE_ICONS, pageTitleKey } from '@/features/library/pages';
import { ChoiceRow, SettingsGroup, SettingsRow, SwitchRow } from '@/features/settings/rows';
import { initials } from '@/features/TabHeader';
import { homeUrl } from '@/i18n/links';
import { LANGUAGE_NAMES } from '@/i18n/translate';
import { openExternal } from '@/lib/external';
import { isPartnerUser } from '@/lib/partner';
import { haptics } from '@/lib/haptics';
import { DEFAULT_REMINDER_TIME, shiftTime } from '@/notifications/links';
import { ensurePermission, permissionState } from '@/notifications/reminder';
import { useAiConsent } from '@/state/aiConsent';
import { useAuth } from '@/state/auth';
import { useBirth } from '@/state/birth';
import { APPEARANCES, useSettings, type Appearance } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { useDialog } from '@/ui/Dialog';
import { Icon } from '@/ui/Icon';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { TimeStepper } from '@/ui/TimeStepper';
import { fonts, space } from '@/ui/theme';

/**
 * Settings, opened from the avatar on every tab: account (profile, premium, security), app
 * preferences (appearance, language, birth data, reminder), e-mail notifications, privacy and
 * AI, help and legal texts (native screens), sign out and account deletion.
 */
export default function Settings() {
  const { lang, settings, update, t } = useSettings();
  const { status, user, entitlements, refreshMe, signOut } = useAuth();
  const { consent, setConsent } = useAiConsent();
  const dialog = useDialog();
  const { birth, sign } = useBirth();
  const styles = useStyles();
  const { tablet } = useLayout();
  const [denied, setDenied] = useState(false);
  const [lastTime, setLastTime] = useState(settings.reminderTime ?? DEFAULT_REMINDER_TIME);
  const [signingOut, setSigningOut] = useState(false);
  const signedIn = status === 'signedIn' && !!user;
  const reminderOn = settings.reminderTime !== null;

  // The reminder is on but notifications were turned off in the system settings: explain it.
  const checkPermission = useCallback(() => {
    if (!reminderOn || Platform.OS === 'web') return;
    permissionState()
      .then((state) => setDenied(state !== 'granted'))
      .catch(() => undefined);
  }, [reminderOn]);
  useFocusEffect(checkPermission);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => state === 'active' && checkPermission());
    return () => sub.remove();
  }, [checkPermission]);

  // Premium bought on the website meanwhile shows up when the screen opens.
  useFocusEffect(
    useCallback(() => {
      if (status === 'signedIn') void refreshMe();
    }, [status, refreshMe]),
  );

  const toggleReminder = async (on: boolean) => {
    setDenied(false);
    if (!on) {
      await update({ reminderTime: null });
      return;
    }
    if (Platform.OS !== 'web' && !(await ensurePermission())) {
      setDenied(true);
      return;
    }
    await update({ reminderTime: lastTime });
  };

  const changeTime = (delta: number) => {
    const next = shiftTime(settings.reminderTime ?? lastTime, delta);
    setLastTime(next);
    void update({ reminderTime: next });
  };

  /** The app language; signed in, the account's language follows (e-mails, website). */
  const changeLanguage = async (code: (typeof LANGS)[number]) => {
    if (code === lang) return;
    haptics.select();
    await update({ lang: code });
    if (signedIn) {
      api
        .updateProfile({ preferredLanguage: code })
        .then(() => refreshMe())
        .catch(() => undefined);
    }
  };

  const confirmSignOut = async () => {
    const ok = await dialog.confirm({
      icon: 'log-out-outline',
      title: t('profile.settings.signOutTitle'),
      message: t('profile.settings.signOutText'),
      confirmLabel: t('account.signOut'),
      destructive: true,
    });
    if (!ok) return;
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
    dialog.toast(t('dialog.signedOut'));
  };

  // Turning the AI off asks first (interpretations stop); turning it on is the user's own consent.
  const changeConsent = async (on: boolean) => {
    if (!on) {
      const ok = await dialog.confirm({
        icon: 'sparkles-outline',
        title: t('dialog.aiConsent.title'),
        message: t('dialog.aiConsent.text'),
        confirmLabel: t('dialog.aiConsent.confirm'),
        destructive: true,
      });
      if (!ok) return;
    }
    await setConsent(on);
    dialog.toast(on ? t('dialog.aiConsent.on') : t('dialog.aiConsent.off'));
  };

  const go = (href: string) => router.push(href as Href);
  const birthText = birth.date
    ? `${new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${birth.date}T12:00:00Z`))}${sign ? ` · ${t(`signNames.${sign}`)}` : ''}`
    : sign
      ? `${t(`signNames.${sign}`)} · ${t('astroPlus.signs.chosen')}`
      : t('profile.settings.birthNone');

  const accountCard = signedIn ? (
    <Panel tone="feature" onPress={() => go('/settings/account')} accessibilityLabel={`${user.displayName ?? user.email}. ${t('profile.settings.profileTitle')}`}>
      <View style={styles.accountRow}>
        <View style={styles.avatar}>
          <AppText style={styles.initials} maxFontSizeMultiplier={1.3}>
            {initials(user.displayName, user.email)}
          </AppText>
        </View>
        <View style={styles.accountText}>
          <AppText variant="heading" numberOfLines={1}>
            {user.displayName?.trim() || user.email.split('@')[0]}
          </AppText>
          <AppText variant="small" muted numberOfLines={1}>
            {user.email}
          </AppText>
        </View>
        <Icon name="chevron-forward" size={18} />
      </View>
      <View style={styles.badges}>
        {entitlements?.premium ? <Badge label={t('common.premium')} tone="premium" icon="diamond" /> : <Badge label={t('common.free')} />}
        {user.emailVerified === false ? (
          <Badge label={t('profile.settings.notVerifiedBadge')} tone="danger" icon="alert-circle-outline" />
        ) : (
          <Badge label={t('profile.settings.verifiedBadge')} tone="success" icon="checkmark-circle-outline" />
        )}
      </View>
    </Panel>
  ) : (
    <Panel tone="feature">
      <View style={styles.accountRow}>
        <View style={styles.avatar}>
          <Icon name="person-outline" size={24} />
        </View>
        <View style={styles.accountText}>
          <AppText variant="heading">{t('profile.settings.signedOutTitle')}</AppText>
        </View>
      </View>
      <AppText variant="small" muted>
        {t('profile.settings.signedOutText')}
      </AppText>
      <Button label={t('account.signIn')} icon="log-in-outline" onPress={() => router.push('/account')} />
      <Button kind="ghost" label={t('account.createAccount')} onPress={() => router.push('/account/register')} />
    </Panel>
  );

  const premiumGroup =
    signedIn || PURCHASES_ENABLED ? (
      <SettingsGroup title={t('profile.settings.sections.premium')}>
        {signedIn ? (
          <SettingsRow
            icon="diamond-outline"
            title={t('profile.subscription.title')}
            value={
              entitlements?.subscription
                ? t('profile.subscription.active')
                : entitlements && entitlements.singleReadings > 0
                  ? t('settings.premiumCredits', { count: entitlements.singleReadings })
                  : t('profile.subscription.none')
            }
            onPress={() => go('/settings/subscription')}
          />
        ) : null}
        {PURCHASES_ENABLED && !entitlements?.subscription ? (
          <SettingsRow icon="sparkles-outline" tone="accent" title={t('settings.premiumDiscover')} text={t('settings.premiumNone')} onPress={() => router.push('/paywall')} />
        ) : null}
      </SettingsGroup>
    ) : null;

  // Partners only: their area (code, numbers, credit notes). Everyone else finds the programme under help.
  const partnerGroup =
    PARTNER_AREA_ENABLED && signedIn && isPartnerUser(user) ? (
      <SettingsGroup title={t('partner.app.programmeRow')}>
        <SettingsRow icon="people-outline" tone="accent" title={t('partner.app.settingsRow')} text={t('partner.app.settingsRowText')} onPress={() => go('/partner')} />
      </SettingsGroup>
    ) : null;

  const preferences = (
    <>
      <SettingsGroup title={t('ui.appearance.title')} footer={t('ui.appearance.hint')}>
        <View style={styles.padded}>
          <Segmented<Appearance>
            label={t('ui.appearance.title')}
            value={settings.appearance}
            onChange={(appearance) => void update({ appearance })}
            options={APPEARANCES.map((a) => ({ value: a, label: t(`ui.appearance.${a}`) }))}
          />
        </View>
      </SettingsGroup>

      <SettingsGroup title={t('settings.language')} footer={signedIn ? t('profile.settings.languageHint') : undefined}>
        {LANGS.map((code) => (
          <ChoiceRow key={code} title={LANGUAGE_NAMES[code]} selected={code === lang} onPress={() => void changeLanguage(code)} />
        ))}
      </SettingsGroup>

      <SettingsGroup title={t('birth.settingsRow')}>
        <SettingsRow icon="planet-outline" title={t('birth.title')} text={birthText} onPress={() => router.push('/profile/birth')} />
      </SettingsGroup>

      <SettingsGroup title={t('settings.reminder')}>
        <SwitchRow icon="notifications-outline" title={t('settings.reminderSwitch')} value={reminderOn} onChange={(on) => void toggleReminder(on)} />
        {reminderOn ? (
          <TimeStepper
            value={settings.reminderTime!}
            label={t('settings.reminderTime')}
            earlierLabel={t('settings.earlier')}
            laterLabel={t('settings.later')}
            onChange={changeTime}
          />
        ) : null}
        {denied ? (
          <View style={styles.padded}>
            <Notice tone="error" text={t('settings.permissionDenied')} />
            <Button kind="secondary" small label={t('settings.openSystemSettings')} onPress={() => Linking.openSettings()} />
          </View>
        ) : null}
      </SettingsGroup>

      <SettingsGroup title={t('profile.settings.sections.notifications')}>
        {signedIn ? (
          <SettingsRow icon="mail-outline" title={t('profile.settings.emails.title')} text={t('profile.settings.emails.intro')} onPress={() => go('/settings/notifications')} />
        ) : (
          <SettingsRow icon="mail-outline" title={t('profile.settings.newsletter')} text={t('profile.settings.newsletterText')} onPress={() => go('/newsletter')} />
        )}
      </SettingsGroup>

      <SettingsGroup title={t('profile.settings.sections.privacy')}>
        <SwitchRow
          icon="sparkles-outline"
          title={t('consent.settingsSwitch')}
          text={consent === 'granted' ? t('consent.settingsOn') : t('consent.settingsOff')}
          value={consent === 'granted'}
          onChange={(on) => void changeConsent(on)}
        />
        <View style={styles.padded}>
          <AiConsentFacts />
        </View>
      </SettingsGroup>
    </>
  );

  const help = (
    <>
      <SettingsGroup title={t('profile.settings.sections.help')}>
        <SettingsRow icon="chatbubble-ellipses-outline" title={t('profile.settings.contact')} text={t('profile.settings.contactText')} onPress={() => go('/contact')} />
        {APP_PAGE_IDS.map((page) => (
          <SettingsRow key={page} icon={PAGE_ICONS[page]} title={t(pageTitleKey(page))} onPress={() => go(`/pages/${page}`)} />
        ))}
        <SettingsRow icon="shield-checkmark-outline" title={t('settings.privacy')} onPress={() => go('/legal/privacy')} />
        <SettingsRow icon="document-text-outline" title={t('settings.terms')} onPress={() => go('/legal/terms')} />
        <SettingsRow icon="business-outline" title={t('settings.imprint')} onPress={() => go('/legal/imprint')} />
        <SettingsRow icon="information-circle-outline" title={t('profile.settings.disclaimer')} onPress={() => go('/legal/disclaimer')} />
        <SettingsRow icon="megaphone-outline" title={t('extras.legal.adsDisclaimer')} onPress={() => go('/legal/ads-disclaimer')} />
        {PARTNER_AREA_ENABLED && !isPartnerUser(user) ? (
          <SettingsRow icon="people-outline" title={t('partner.app.programmeRow')} text={t('partner.app.programmeRowText')} onPress={() => go('/partner')} />
        ) : null}
        {PARTNER_AREA_ENABLED ? <SettingsRow icon="people-circle-outline" title={t('extras.legal.affiliateTerms')} onPress={() => go('/legal/affiliate-terms')} /> : null}
        <SettingsRow icon="trash-bin-outline" title={t('profile.settings.deleteAccountInfo')} onPress={() => go('/legal/delete-account')} />
        <SettingsRow icon="globe-outline" title={t('settings.website')} external onPress={() => void openExternal(homeUrl(lang))} />
      </SettingsGroup>

      {signedIn ? (
        <SettingsGroup>
          <SettingsRow icon="log-out-outline" title={signingOut ? t('common.loading') : t('account.signOut')} onPress={signingOut ? undefined : () => void confirmSignOut()} />
          <SettingsRow icon="trash-outline" tone="danger" title={t('account.deleteTitle')} onPress={() => router.push('/account/delete')} />
        </SettingsGroup>
      ) : null}

      <View style={styles.about}>
        <AppText variant="caption" center>
          {t('disclaimer.text')}
        </AppText>
        <AppText variant="caption" center>
          {t('settings.version', { version: APP_VERSION })}
        </AppText>
      </View>
    </>
  );

  return (
    <Screen underHeader wide>
      <Stack.Screen options={{ title: t('settings.title') }} />
      {tablet ? (
        <View style={styles.columns}>
          <View style={styles.column}>
            {accountCard}
            {premiumGroup}
            {partnerGroup}
            {help}
          </View>
          <View style={styles.column}>{preferences}</View>
        </View>
      ) : (
        <>
          {accountCard}
          {premiumGroup}
          {partnerGroup}
          {preferences}
          {help}
        </>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  accountRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.accentSoft,
    borderWidth: 1,
    borderColor: c.lineStrong,
  },
  initials: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, color: c.accent },
  accountText: { flex: 1, gap: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  padded: { padding: space.lg, gap: space.md },
  about: { gap: space.sm, paddingTop: space.md, paddingHorizontal: space.md },
  columns: { flexDirection: 'row', gap: space.xl, alignItems: 'flex-start' },
  column: { flex: 1, gap: space.lg },
}));
