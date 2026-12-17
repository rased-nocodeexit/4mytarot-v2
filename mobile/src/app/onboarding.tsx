import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';

import { LANGS } from '@/content/types';
import { LANGUAGE_NAMES } from '@/i18n/translate';
import { DEFAULT_REMINDER_TIME, shiftTime } from '@/notifications/links';
import { ensurePermission } from '@/notifications/reminder';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { TimeStepper } from '@/ui/TimeStepper';
import { colors, space } from '@/ui/theme';

const STEPS = 4;

/** First start: language, what the app is, the disclaimer, and an optional reminder time. */
export default function Onboarding() {
  const { lang, t, update } = useSettings();
  const [step, setStep] = useState(0);
  const [time, setTime] = useState(DEFAULT_REMINDER_TIME);
  const [denied, setDenied] = useState(false);
  const [asking, setAsking] = useState(false);

  const finish = async (reminderTime: string | null) => {
    await update({ onboarded: true, reminderTime });
    router.replace('/');
  };

  // The system asks for notification permission only here, when the user chose a reminder.
  const remind = async () => {
    if (Platform.OS === 'web') return finish(time);
    setAsking(true);
    const granted = await ensurePermission().catch(() => false);
    setAsking(false);
    if (granted) await finish(time);
    else setDenied(true);
  };

  return (
    <Screen
      footer={
        <View style={styles.footer}>
          {step === 0 && <Button label={t('common.continue')} onPress={() => setStep(1)} />}
          {step === 1 && <Button label={t('common.continue')} onPress={() => setStep(2)} />}
          {step === 2 && <Button label={t('onboarding.accept')} onPress={() => setStep(3)} />}
          {step === 3 && (
            <>
              {denied ? (
                <>
                  <Button kind="secondary" label={t('settings.openSystemSettings')} onPress={() => Linking.openSettings()} />
                  <Button label={t('common.continue')} onPress={() => finish(null)} />
                </>
              ) : (
                <>
                  <Button label={t('onboarding.reminderAt', { time })} busy={asking} onPress={remind} />
                  <Button kind="ghost" label={t('onboarding.notNow')} onPress={() => finish(null)} />
                </>
              )}
            </>
          )}
        </View>
      }
    >
      <View style={styles.top}>
        <AppText variant="caption">{t('onboarding.step', { current: step + 1, total: STEPS })}</AppText>
        {step > 0 && (
          <Button kind="ghost" compact label={t('common.back')} onPress={() => setStep(step - 1)} style={styles.back} />
        )}
      </View>

      {step === 0 && (
        <>
          <AppText variant="display">{t('onboarding.languageTitle')}</AppText>
          <AppText muted>{t('onboarding.languageText')}</AppText>
          <View style={styles.langs} accessibilityRole="radiogroup">
            {LANGS.map((code) => (
              <Chip key={code} label={LANGUAGE_NAMES[code]} selected={code === lang} onPress={() => update({ lang: code })} />
            ))}
          </View>
        </>
      )}

      {step === 1 && (
        <>
          <View style={styles.fan} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <CardImage cardKey="major-17-star" width={92} style={[styles.fanCard, { transform: [{ rotate: '-10deg' }, { translateY: 8 }] }]} />
            <CardImage cardKey="major-19-sun" width={104} style={styles.fanCard} />
            <CardImage cardKey="major-18-moon" width={92} style={[styles.fanCard, { transform: [{ rotate: '10deg' }, { translateY: 8 }] }]} />
          </View>
          <AppText variant="display">{t('onboarding.introTitle')}</AppText>
          <AppText muted>{t('onboarding.introText')}</AppText>
          <View style={styles.list}>
            <Bullet icon="sunny-outline" text={t('onboarding.introDaily')} />
            <Bullet icon="hand-left-outline" text={t('onboarding.introDraw')} />
            <Bullet icon="book-outline" text={t('onboarding.introJournal')} />
          </View>
        </>
      )}

      {step === 2 && (
        <>
          <AppText variant="display">{t('onboarding.disclaimerTitle')}</AppText>
          <Panel tone="accent">
            <AppText>{t('disclaimer.text')}</AppText>
          </Panel>
        </>
      )}

      {step === 3 && (
        <>
          <AppText variant="display">{t('onboarding.reminderTitle')}</AppText>
          <AppText muted>{t('onboarding.reminderText')}</AppText>
          <TimeStepper
            value={time}
            label={t('settings.reminderTime')}
            earlierLabel={t('settings.earlier')}
            laterLabel={t('settings.later')}
            onChange={(delta) => setTime((v) => shiftTime(v, delta))}
          />
          {denied && <Notice tone="error" text={t('onboarding.reminderDenied')} />}
        </>
      )}
    </Screen>
  );
}

function Bullet({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.bullet}>
      <Ionicons name={icon} size={22} color={colors.accent} accessibilityElementsHidden importantForAccessibility="no" />
      <AppText style={styles.bulletText}>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  back: { marginRight: -space.lg },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  fan: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: -18, paddingVertical: space.md },
  fanCard: { marginHorizontal: -10 },
  list: { gap: space.md },
  bullet: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  bulletText: { flex: 1 },
  footer: { paddingHorizontal: space.xl, paddingBottom: space.xxl, paddingTop: space.md, gap: space.sm, width: '100%', maxWidth: 560, alignSelf: 'center' },
});
