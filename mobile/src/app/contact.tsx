import { router, Stack, type Href } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { api, isApiError, type ApiErrorCode } from '@/api';
import { CONTACT_LIMITS, contactBody, contactErrors, type ContactField, type ContactInput } from '@/features/library/forms';
import { haptics } from '@/lib/haptics';
import { useAuth } from '@/state/auth';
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
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** The website's contact form, native: same fields, honeypot, validation and limits. */
export default function Contact() {
  const { lang, t } = useSettings();
  const { user } = useAuth();
  const styles = useStyles();
  const [input, setInput] = useState<ContactInput>(() => ({ name: user?.displayName ?? '', email: user?.email ?? '', subject: '', message: '' }));
  const [shown, setShown] = useState<ContactField[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiErrorCode | null>(null);
  const [sent, setSent] = useState(false);

  const errors = contactErrors(input);
  const fieldError = (f: ContactField) =>
    shown.includes(f) && errors.includes(f)
      ? t(f === 'name' ? 'library.contact.errorName' : f === 'email' ? 'library.contact.errorEmail' : f === 'subject' ? 'library.contact.errorSubject' : 'library.contact.errorMessage')
      : null;
  const set = (f: ContactField) => (value: string) => setInput((prev) => ({ ...prev, [f]: value }));

  const send = async () => {
    setShown(['name', 'email', 'subject', 'message']);
    if (errors.length) {
      haptics.warning();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.contact(contactBody(input, lang));
      haptics.success();
      setSent(true);
    } catch (e) {
      haptics.error();
      setError(isApiError(e) ? e.code : 'unknown');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: t('library.contact.title') }} />
      <PageTitle title={t('library.contact.title')} lead={t('library.contact.subtitle')} />
      {sent ? (
        <Appear>
          <Panel tone="feature" style={styles.success}>
            <View style={styles.disc}>
              <Icon name="checkmark" size={30} />
            </View>
            <AppText variant="title" center accessibilityLiveRegion="polite">
              {t('library.contact.successTitle')}
            </AppText>
            <AppText muted center>
              {t('library.contact.successText')}
            </AppText>
            <Button
              kind="secondary"
              label={t('library.contact.another')}
              onPress={() => {
                setInput((prev) => ({ ...prev, subject: '', message: '' }));
                setShown([]);
                setSent(false);
              }}
            />
          </Panel>
        </Appear>
      ) : (
        <>
          <Notice title={t('library.contact.noticeTitle')} text={t('library.contact.noticeText')} />
          <Field
            label={t('library.contact.name')}
            placeholder={t('library.contact.namePlaceholder')}
            value={input.name}
            onChangeText={set('name')}
            onBlur={() => setShown((s) => [...s, 'name'])}
            error={fieldError('name')}
            maxLength={CONTACT_LIMITS.name}
            autoComplete="name"
            textContentType="name"
          />
          <Field
            label={t('library.contact.email')}
            placeholder={t('library.contact.emailPlaceholder')}
            value={input.email}
            onChangeText={set('email')}
            onBlur={() => setShown((s) => [...s, 'email'])}
            error={fieldError('email')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
          />
          <Field
            label={t('library.contact.subject')}
            placeholder={t('library.contact.subjectPlaceholder')}
            value={input.subject}
            onChangeText={set('subject')}
            onBlur={() => setShown((s) => [...s, 'subject'])}
            error={fieldError('subject')}
            maxLength={CONTACT_LIMITS.subject}
          />
          <Field
            label={t('library.contact.message')}
            placeholder={t('library.contact.messagePlaceholder')}
            value={input.message}
            onChangeText={set('message')}
            onBlur={() => setShown((s) => [...s, 'message'])}
            error={fieldError('message')}
            multiline
            counter
            maxLength={CONTACT_LIMITS.messageMax}
            style={styles.message}
          />
          <AppText variant="small" muted>
            {t('library.contact.privacy')}{' '}
            <Text accessibilityRole="link" onPress={() => router.push('/legal/privacy' as Href)} style={styles.link}>
              {t('library.contact.privacyLink')}
            </Text>{' '}
            {t('library.contact.privacySuffix')}
          </AppText>
          {error === 'rate_limited' ? (
            <Notice tone="error" title={t('library.contact.rateLimitTitle')} text={t('library.contact.rateLimitText')} />
          ) : error === 'offline' || error === 'network' || error === 'timeout' ? (
            <Notice tone="error" text={t(`errors.${error}`)} />
          ) : error ? (
            <Notice tone="error" title={t('library.contact.errorTitle')} text={t('library.contact.errorText')} />
          ) : null}
          <Button icon="paper-plane-outline" label={busy ? t('library.contact.submitting') : t('library.contact.submit')} busy={busy} onPress={send} />
          <AppText variant="caption" center>
            {t('library.contact.honest')}
          </AppText>
        </>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  message: { minHeight: 160 },
  link: { color: c.link, textDecorationLine: 'underline' },
  success: { alignItems: 'center', paddingVertical: space.xxl, gap: space.lg },
  disc: { width: 68, height: 68, borderRadius: 34, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
}));
