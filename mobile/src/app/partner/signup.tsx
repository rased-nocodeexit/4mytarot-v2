import { router, Stack, type Href } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import { api, isApiError } from '@/api';
import { haptics } from '@/lib/haptics';
import {
  EMPTY_PARTNER_FORM,
  invalidFields,
  PARTNER_LIMITS,
  partnerFormProblem,
  partnerRegisterBody,
  registerErrorKeys,
  type PartnerForm,
  type PartnerTextField,
} from '@/lib/partner';
import type { StringKey } from '@/i18n/types';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { PageTitle, SectionHeader } from '@/ui/SectionHeader';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

const PROBLEM_KEYS: Record<NonNullable<ReturnType<typeof partnerFormProblem>>, StringKey> = {
  required: 'partner.signup.required',
  invalidEmail: 'partner.signup.required',
  payoutRequired: 'partner.signup.payoutRequired',
  confirmRequired: 'partner.signup.confirmRequired',
};

/**
 * The website's partner application, native: same fields, the same checks in the same order,
 * the affiliate terms (the app's legal page) and the same endpoint (app variant without Origin).
 * The e-mail is not prefilled: the partner account is created on approval with this address,
 * so it must not belong to an existing account (the server answers email_exists).
 */
export default function PartnerSignup() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const [form, setForm] = useState<PartnerForm>(EMPTY_PARTNER_FORM);
  const [touched, setTouched] = useState<PartnerTextField[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ title: StringKey; body?: StringKey } | null>(null);
  const [done, setDone] = useState(false);

  const invalid = invalidFields(form);
  const fieldError = (f: PartnerTextField) =>
    (submitted || touched.includes(f)) && invalid.includes(f) ? (form[f].trim() ? t('partner.app.invalidEmail') : t('partner.app.required')) : null;
  const set = (f: PartnerTextField) => (value: string) => setForm((prev) => ({ ...prev, [f]: value }));
  const blur = (f: PartnerTextField) => () => setTouched((s) => (s.includes(f) ? s : [...s, f]));

  const submit = async () => {
    setSubmitted(true);
    setMessage(null);
    const problem = partnerFormProblem(form);
    if (problem) {
      haptics.warning();
      setMessage({ title: PROBLEM_KEYS[problem] });
      return;
    }
    setBusy(true);
    try {
      await api.partnerRegister(partnerRegisterBody(form, lang));
      haptics.success();
      setDone(true);
    } catch (e) {
      haptics.error();
      setMessage(isApiError(e) ? registerErrorKeys(e.serverCode, e.code) : registerErrorKeys(null, 'unknown'));
    } finally {
      setBusy(false);
    }
  };

  const field = (f: PartnerTextField, label: string, extra: Partial<ComponentProps<typeof Field>> = {}) => (
    <Field label={label} value={form[f]} onChangeText={set(f)} onBlur={blur(f)} error={fieldError(f)} maxLength={PARTNER_LIMITS[f]} {...extra} />
  );

  const check = (key: 'termsAccepted' | 'taxConfirmed', label: string) => {
    const on = form[key];
    return (
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on }}
        accessibilityLabel={label}
        onPress={() => {
          haptics.select();
          setForm((prev) => ({ ...prev, [key]: !prev[key] }));
        }}
        style={({ pressed }) => [styles.check, on && styles.checkOn, submitted && !on && styles.checkMissing, pressed && styles.pressed]}
      >
        <Icon name={on ? 'checkbox' : 'square-outline'} size={24} />
        <AppText variant="small" style={styles.flex}>
          {label}
        </AppText>
      </Pressable>
    );
  };

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: t('partner.signup.title') }} />
      <PageTitle title={t('partner.signup.title')} lead={t('partner.signup.subtitle')} />
      {done ? (
        <Appear>
          <Panel tone="feature" style={styles.success}>
            <View style={styles.disc}>
              <Icon name="checkmark" size={30} />
            </View>
            <AppText variant="title" center accessibilityLiveRegion="polite">
              {t('partner.signup.successTitle')}
            </AppText>
            <AppText muted center>
              {t('partner.signup.successBody')}
            </AppText>
            <Notice text={t('partner.app.afterApproval')} />
            <Button label={t('partner.app.done')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/partner' as Href))} />
          </Panel>
        </Appear>
      ) : (
        <>
          <Panel>
            {field('firstName', t('partner.signup.firstName'), { autoComplete: 'given-name', textContentType: 'givenName' })}
            {field('lastName', t('partner.signup.lastName'), { autoComplete: 'family-name', textContentType: 'familyName' })}
            {field('company', t('partner.signup.company'), { autoComplete: 'organization', textContentType: 'organizationName' })}
            {field('address', t('partner.signup.address'), { autoComplete: 'street-address', textContentType: 'fullStreetAddress', multiline: true, style: styles.address })}
            {field('country', t('partner.signup.country'), { autoComplete: 'country', textContentType: 'countryName' })}
            {field('email', t('partner.signup.email'), {
              keyboardType: 'email-address',
              autoCapitalize: 'none',
              autoCorrect: false,
              autoComplete: 'email',
              textContentType: 'emailAddress',
            })}
          </Panel>

          <Panel>
            <SectionHeader title={t('partner.signup.payout')} />
            {field('iban', t('partner.signup.iban'), { autoCapitalize: 'characters', autoCorrect: false, autoComplete: 'off' })}
            {field('paypalEmail', t('partner.signup.paypal'), { keyboardType: 'email-address', autoCapitalize: 'none', autoCorrect: false, autoComplete: 'off' })}
          </Panel>

          <Panel>
            {field('socialMediaLink', t('partner.signup.social'), { keyboardType: 'url', autoCapitalize: 'none', autoCorrect: false, autoComplete: 'url' })}
          </Panel>

          {check('termsAccepted', t('partner.signup.terms'))}
          <AppText variant="small" style={styles.termsLink}>
            <Text accessibilityRole="link" onPress={() => router.push('/legal/affiliate-terms' as Href)} style={styles.link}>
              {t('partner.signup.agbLink')}
            </Text>
          </AppText>
          {check('taxConfirmed', t('partner.signup.tax'))}

          {message ? message.body ? <Notice tone="error" title={t(message.title)} text={t(message.body)} /> : <Notice tone="error" text={t(message.title)} /> : null}
          <Button icon="paper-plane-outline" label={t('partner.signup.submit')} busy={busy} onPress={() => void submit()} />
        </>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1 },
  address: { minHeight: 80 },
  check: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
    minHeight: HIT,
    padding: space.md,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceSunken,
  },
  checkOn: { borderColor: c.lineStrong, backgroundColor: c.accentSoft },
  checkMissing: { borderColor: c.dangerLine },
  pressed: { opacity: 0.8 },
  termsLink: { marginTop: -space.sm, paddingLeft: space.md },
  link: { color: c.link, textDecorationLine: 'underline' },
  success: { alignItems: 'center', paddingVertical: space.xxl, gap: space.lg },
  disc: { width: 68, height: 68, borderRadius: 34, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
}));
