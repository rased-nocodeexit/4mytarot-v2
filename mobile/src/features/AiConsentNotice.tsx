import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { legalUrl } from '@/i18n/links';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { AppText } from '@/ui/Text';
import { colors, HIT, space } from '@/ui/theme';

/** The four facts of the consent: what is sent, to whom, no advertising, can be turned off. */
export function AiConsentFacts() {
  const { lang, t } = useSettings();
  const facts = [
    { icon: 'document-text-outline', text: t('consent.what') },
    { icon: 'server-outline', text: t('consent.who') },
    { icon: 'ban-outline', text: t('consent.noAds') },
    { icon: 'toggle-outline', text: t('consent.withdraw') },
  ] as const;
  const privacy = legalUrl(lang, 'privacy');
  return (
    <View style={styles.facts}>
      {facts.map((f) => (
        <View key={f.icon} style={styles.fact}>
          <Ionicons name={f.icon} size={20} color={colors.accent} style={styles.icon} importantForAccessibility="no" />
          <AppText variant="small" style={styles.factText}>
            {f.text}
          </AppText>
        </View>
      ))}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t('consent.privacyLink')}
        onPress={() => WebBrowser.openBrowserAsync(privacy).catch(() => Linking.openURL(privacy))}
        style={({ pressed }) => [styles.link, pressed && styles.pressed]}
      >
        <AppText variant="small" style={styles.linkText}>
          {t('consent.privacyLink')}
        </AppText>
        <Ionicons name="open-outline" size={16} color={colors.link} importantForAccessibility="no" />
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

const styles = StyleSheet.create({
  notice: { gap: space.md },
  facts: { gap: space.sm },
  fact: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  icon: { marginTop: 1 },
  factText: { flex: 1 },
  link: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: HIT },
  linkText: { color: colors.link, textDecorationLine: 'underline' },
  pressed: { opacity: 0.7 },
});
