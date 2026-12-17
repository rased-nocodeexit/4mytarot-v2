import { router, Stack, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { api, isApiError, type ApiErrorCode } from '@/api';
import { newsletterErrors } from '@/features/library/forms';
import { SIGN_GLYPHS, SIGNS, type Sign } from '@/lib/astro';
import { haptics } from '@/lib/haptics';
import { useAuth } from '@/state/auth';
import { useBirth } from '@/state/birth';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { PageTitle } from '@/ui/SectionHeader';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

/**
 * The free daily horoscope by e-mail (the website's double opt-in sign-up). Members switch it
 * in Settings (e-mail preferences) instead.
 */
export default function Newsletter() {
  const { lang, t } = useSettings();
  const { status } = useAuth();
  const { sign: mySign } = useBirth();
  const styles = useStyles();
  const [email, setEmail] = useState('');
  const [sign, setSign] = useState<Sign | null>(mySign);
  const [consent, setConsent] = useState(false);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiErrorCode | null>(null);
  const [done, setDone] = useState(false);
  const errors = newsletterErrors({ email, sign, consent });

  const submit = async () => {
    setTried(true);
    if (errors.length || !sign) {
      haptics.warning();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.newsletter({ email: email.trim(), sign, locale: lang, consent: true, website: '', source: 'daily' });
      haptics.success();
      setDone(true);
    } catch (e) {
      haptics.error();
      setError(isApiError(e) ? e.code : 'unknown');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: t('library.newsletter.memberLabel') }} />
      <PageTitle eyebrow={t('library.newsletter.eyebrow')} title={t('library.newsletter.title')} lead={t('library.newsletter.intro')} />
      {status === 'signedIn' ? (
        <Panel tone="accent">
          <View style={styles.row}>
            <Icon name="mail-unread-outline" size={22} />
            <AppText variant="bodyStrong" style={styles.flex}>
              {t('library.newsletter.memberLabel')}
            </AppText>
          </View>
          <AppText variant="small">{t('library.newsletter.memberText')}</AppText>
          <AppText variant="small" muted>
            {t('library.newsletter.memberNote')}
          </AppText>
          <Button kind="secondary" icon="settings-outline" label={t('library.newsletter.openSettings')} onPress={() => router.push('/settings' as Href)} />
        </Panel>
      ) : done ? (
        <Appear>
          <Panel tone="feature" style={styles.success}>
            <View style={styles.disc}>
              <Icon name="mail-open-outline" size={30} />
            </View>
            <AppText variant="heading" center accessibilityLiveRegion="polite">
              {t('library.newsletter.successTitle')}
            </AppText>
            <AppText muted center>
              {t('library.newsletter.successText')}
            </AppText>
          </Panel>
        </Appear>
      ) : (
        <>
          <Field
            label={t('library.newsletter.email')}
            placeholder={t('library.newsletter.emailPlaceholder')}
            value={email}
            onChangeText={setEmail}
            error={tried && errors.includes('email') ? t('library.contact.errorEmail') : null}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
          />
          <View style={styles.block}>
            <AppText variant="small" style={styles.label}>
              {t('library.newsletter.sign')}
            </AppText>
            <View style={styles.signs} accessibilityRole="radiogroup" accessibilityLabel={t('library.newsletter.sign')}>
              {SIGNS.map((s) => (
                <SignOption key={s} sign={s} selected={sign === s} label={t(`signNames.${s}`)} onPress={() => setSign(s)} />
              ))}
            </View>
            {tried && errors.includes('sign') ? (
              <AppText variant="small" style={styles.error}>
                {t('library.newsletter.signPlaceholder')}
              </AppText>
            ) : null}
          </View>
          <Checkbox
            checked={consent}
            onToggle={() => setConsent((c) => !c)}
            error={tried && errors.includes('consent') ? t('library.newsletter.consentRequired') : null}
            accessibilityLabel={`${t('library.newsletter.consentBefore')} ${t('library.newsletter.consentLink')}${t('library.newsletter.consentAfter')}`}
          >
            {t('library.newsletter.consentBefore')}{' '}
            <Text accessibilityRole="link" onPress={() => router.push('/legal/privacy' as Href)} style={styles.link}>
              {t('library.newsletter.consentLink')}
            </Text>
            {t('library.newsletter.consentAfter')}
          </Checkbox>
          {error === 'rate_limited' ? (
            <Notice tone="error" title={t('library.newsletter.errorTitle')} text={t('library.newsletter.rateLimited')} />
          ) : error === 'offline' || error === 'network' || error === 'timeout' ? (
            <Notice tone="error" text={t(`errors.${error}`)} />
          ) : error ? (
            <Notice tone="error" title={t('library.newsletter.errorTitle')} text={t('library.newsletter.errorText')} />
          ) : null}
          <Button icon="mail-outline" label={busy ? t('library.newsletter.submitting') : t('library.newsletter.submit')} busy={busy} onPress={submit} />
        </>
      )}
    </Screen>
  );
}

function SignOption({ sign, selected, label, onPress }: { sign: Sign; selected: boolean; label: string; onPress: () => void }) {
  const styles = useStyles();
  const { t } = useSettings();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={t('library.newsletter.signA11y', { sign: label })}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [styles.sign, selected && styles.signSelected, pressed && styles.pressed]}
    >
      <AppText style={[styles.glyph, selected && styles.selectedText]} importantForAccessibility="no">
        {SIGN_GLYPHS[sign]}
      </AppText>
      <AppText variant="caption" numberOfLines={1} style={selected ? styles.selectedText : styles.signLabel}>
        {label}
      </AppText>
    </Pressable>
  );
}

function Checkbox({ checked, onToggle, children, error, accessibilityLabel }: { checked: boolean; onToggle: () => void; children: React.ReactNode; error: string | null; accessibilityLabel: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.block}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={accessibilityLabel}
        onPress={() => {
          haptics.select();
          onToggle();
        }}
        style={styles.check}
      >
        <View style={[styles.box, checked && styles.boxOn, !!error && styles.boxError]}>{checked ? <Icon name="checkmark" size={16} color={colors.accentInk} /> : null}</View>
        <AppText variant="small" style={styles.flex}>
          {children}
        </AppText>
      </Pressable>
      {error ? (
        <AppText variant="small" style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  block: { gap: space.sm },
  label: { fontFamily: 'Geist_500Medium' },
  signs: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  sign: {
    width: '31.5%',
    minHeight: HIT + 16,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: space.sm,
    paddingHorizontal: space.xs,
    gap: 2,
  },
  signSelected: { backgroundColor: c.accent, borderColor: c.accent },
  glyph: { fontSize: 20, lineHeight: 24, color: c.accent },
  signLabel: { color: c.ink },
  selectedText: { color: c.accentInk },
  pressed: { opacity: 0.8 },
  check: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start', minHeight: HIT },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: c.lineStrong, backgroundColor: c.surfaceSunken, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  boxOn: { backgroundColor: c.accent, borderColor: c.accent },
  boxError: { borderColor: c.danger },
  error: { color: c.danger },
  link: { color: c.link, textDecorationLine: 'underline' },
  success: { alignItems: 'center', paddingVertical: space.xxl, gap: space.lg },
  disc: { width: 68, height: 68, borderRadius: 34, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
}));
