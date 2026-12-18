import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, space } from '@/ui/theme';

/** The four facts of the consent: what is sent, to whom, no advertising, can be turned off. */
export function AiConsentFacts() {
  const { t } = useSettings();
  const styles = useStyles();
  const { colors } = useTheme();
  const facts = [
    { icon: 'document-text-outline', text: t('consent.what') },
    { icon: 'server-outline', text: t('consent.who') },
    { icon: 'ban-outline', text: t('consent.noAds') },
    { icon: 'toggle-outline', text: t('consent.withdraw') },
  ] as const;
  return (
    <View style={styles.facts}>
      {facts.map((f) => (
        <View key={f.icon} style={styles.fact}>
          <View style={styles.icon}>
            <Icon name={f.icon} size={20} />
          </View>
          <AppText variant="small" style={styles.factText}>
            {f.text}
          </AppText>
        </View>
      ))}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t('consent.privacyLink')}
        onPress={() => {
          haptics.tap();
          router.push('/legal/privacy');
        }}
        style={({ pressed }) => [styles.link, pressed && styles.pressed]}
      >
        <AppText variant="small" style={styles.linkText}>
          {t('consent.privacyLink')}
        </AppText>
        <Icon name="chevron-forward" size={16} color={colors.link} />
      </Pressable>
    </View>
  );
}

/**
 * Shown once before the first personal interpretation (App Review 5.1.2(i)), and again when
 * the user asks for one after declining or withdrawing. Nothing is sent before "Agree".
 */
export function AiConsentNotice({ onAgree, onDecline, busy }: { onAgree: () => void; onDecline: () => void; busy?: boolean }) {
  const { t } = useSettings();
  const styles = useStyles();
  return (
    <View style={styles.notice} accessibilityLiveRegion="polite">
      <AppText variant="bodyStrong" accessibilityRole="header">
        {t('consent.title')}
      </AppText>
      <AppText variant="small">{t('consent.intro')}</AppText>
      <AiConsentFacts />
      <Button label={t('consent.agree')} busy={busy} onPress={onAgree} />
      <Button kind="ghost" label={t('consent.decline')} onPress={onDecline} />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  notice: { gap: space.md },
  facts: { gap: space.sm },
  fact: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  icon: { marginTop: 1 },
  factText: { flex: 1 },
  link: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: HIT },
  linkText: { color: c.link, textDecorationLine: 'underline' },
  pressed: { opacity: 0.7 },
}));
