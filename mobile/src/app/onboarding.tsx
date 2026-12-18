import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, View } from 'react-native';

import { LANGS } from '@/content/types';
import { ChoiceRow, SettingsGroup } from '@/features/settings/rows';
import { LANGUAGE_NAMES } from '@/i18n/translate';
import { haptics } from '@/lib/haptics';
import { DEFAULT_REMINDER_TIME, shiftTime } from '@/notifications/links';
import { ensurePermission } from '@/notifications/reminder';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon, type IconName } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { TimeStepper } from '@/ui/TimeStepper';
import { MAX_WIDTH, radius, space } from '@/ui/theme';

const STEPS = 4;

/** First start: language, what the app is, the disclaimer, and an optional reminder time. */
export default function Onboarding() {
  const { lang, t, update } = useSettings();
  const styles = useStyles();
  const [step, setStep] = useState(0);
  const [time, setTime] = useState(DEFAULT_REMINDER_TIME);
  const [denied, setDenied] = useState(false);
  const [asking, setAsking] = useState(false);

  const go = (next: number) => {
    haptics.select();
    setStep(next);
  };

  const finish = async (reminderTime: string | null) => {
    haptics.success();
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
          {step === 0 && <Button label={t('common.continue')} trailingIcon="arrow-forward" onPress={() => go(1)} />}
          {step === 1 && <Button label={t('common.continue')} trailingIcon="arrow-forward" onPress={() => go(2)} />}
          {step === 2 && <Button label={t('onboarding.accept')} icon="checkmark" onPress={() => go(3)} />}
          {step === 3 &&
            (denied ? (
              <>
                <Button kind="secondary" label={t('settings.openSystemSettings')} onPress={() => Linking.openSettings()} />
                <Button label={t('common.continue')} onPress={() => finish(null)} />
              </>
            ) : (
              <>
                <Button label={t('onboarding.reminderAt', { time })} icon="notifications-outline" busy={asking} onPress={remind} />
                <Button kind="ghost" label={t('onboarding.notNow')} onPress={() => finish(null)} />
              </>
            ))}
        </View>
      }
    >
      <View style={styles.top}>
        {step > 0 ? (
          <Button kind="ghost" compact small icon="chevron-back" label={t('common.back')} onPress={() => go(step - 1)} style={styles.back} />
        ) : (
          <AppText variant="eyebrow">4mytarot</AppText>
        )}
        <AppText variant="caption">{t('onboarding.step', { current: step + 1, total: STEPS })}</AppText>
      </View>
      <View style={styles.progress} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length: STEPS }, (_, i) => (
          <View key={i} style={[styles.bar, i <= step && styles.barOn]} />
        ))}
      </View>

      {step === 0 && (
        <Appear key="s0">
          <View style={styles.block}>
            <AppText variant="display">{t('onboarding.languageTitle')}</AppText>
            <AppText muted>{t('onboarding.languageText')}</AppText>
            <SettingsGroup>
              {LANGS.map((code) => (
                <ChoiceRow key={code} title={LANGUAGE_NAMES[code]} selected={code === lang} onPress={() => void update({ lang: code })} />
              ))}
            </SettingsGroup>
          </View>
        </Appear>
      )}

      {step === 1 && (
        <Appear key="s1">
          <View style={styles.block}>
            <View style={styles.fan} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <CardImage cardKey="major-17-star" width={96} style={[styles.fanCard, { transform: [{ rotate: '-11deg' }, { translateY: 12 }] }]} />
              <CardImage cardKey="major-19-sun" width={112} style={[styles.fanCard, styles.fanCenter]} />
              <CardImage cardKey="major-18-moon" width={96} style={[styles.fanCard, { transform: [{ rotate: '11deg' }, { translateY: 12 }] }]} />
            </View>
            <AppText variant="display">{t('onboarding.introTitle')}</AppText>
            <AppText muted>{t('onboarding.introText')}</AppText>
            <View style={styles.list}>
              <Bullet icon="sunny-outline" text={t('onboarding.introDaily')} />
              <Bullet icon="hand-left-outline" text={t('onboarding.introDraw')} />
              <Bullet icon="book-outline" text={t('onboarding.introJournal')} />
            </View>
          </View>
        </Appear>
      )}

      {step === 2 && (
        <Appear key="s2">
          <View style={styles.block}>
            <View style={styles.disc}>
              <Icon name="eye-outline" size={30} />
            </View>
            <AppText variant="display">{t('onboarding.disclaimerTitle')}</AppText>
            <Panel tone="feature">
              <AppText>{t('disclaimer.text')}</AppText>
            </Panel>
          </View>
        </Appear>
      )}

      {step === 3 && (
        <Appear key="s3">
          <View style={styles.block}>
            <View style={styles.disc}>
              <Icon name="notifications-outline" size={30} />
            </View>
            <AppText variant="display">{t('onboarding.reminderTitle')}</AppText>
            <AppText muted>{t('onboarding.reminderText')}</AppText>
            <Panel>
              <TimeStepper
                value={time}
                label={t('settings.reminderTime')}
                earlierLabel={t('settings.earlier')}
                laterLabel={t('settings.later')}
                onChange={(delta) => setTime((v) => shiftTime(v, delta))}
              />
            </Panel>
            {denied && <Notice tone="error" text={t('onboarding.reminderDenied')} />}
          </View>
        </Appear>
      )}
    </Screen>
  );
}

function Bullet({ icon, text }: { icon: IconName; text: string }) {
  const styles = useStyles();
  return (
    <View style={styles.bullet}>
      <View style={styles.bulletIcon}>
        <Icon name={icon} size={20} />
      </View>
      <AppText style={styles.bulletText}>{text}</AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  back: { marginLeft: -space.md },
  progress: { flexDirection: 'row', gap: space.xs },
  bar: { flex: 1, height: 3, borderRadius: 2, backgroundColor: c.line },
  barOn: { backgroundColor: c.accent },
  block: { gap: space.lg, paddingTop: space.md },
  fan: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', paddingVertical: space.lg },
  fanCard: { marginHorizontal: -12 },
  fanCenter: { zIndex: 2 },
  disc: { width: 64, height: 64, borderRadius: 32, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  list: { gap: space.md },
  bullet: { flexDirection: 'row', gap: space.md, alignItems: 'center', padding: space.md, borderRadius: radius.control, backgroundColor: c.surfaceRaised, borderWidth: 1, borderColor: c.line },
  bulletIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  bulletText: { flex: 1 },
  footer: { paddingHorizontal: space.xl, paddingBottom: space.lg, paddingTop: space.md, gap: space.sm, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
}));
