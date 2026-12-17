import { router } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { TodayAstro } from '@/features/astro/TodayAstro';
import { useCardText } from '@/features/cardText';
import { haptics } from '@/lib/haptics';
import { localDay, todaysCard } from '@/lib/daily';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useJournal } from '@/state/journal';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { FlipCard } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

/** Today: the daily card (offline, the same all day), turned over by touch, with its meaning. */
export default function Today() {
  const { lang, settings, t } = useSettings();
  const { user } = useAuth();
  const { card } = useContent();
  const { dailyCards, logDaily } = useJournal();
  const { width } = useWindowDimensions();
  const cardText = useCardText();

  const today = localDay();
  const logged = dailyCards.find((d) => d.day === today) ?? null;
  const daily = todaysCard(user?.id ?? settings.installId, today, logged);
  const revealed = logged !== null;
  const info = card(daily.cardId);
  const cardWidth = Math.min(Math.round(width * 0.56), 240);
  const date = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  const reveal = () => {
    haptics.flip();
    void logDaily(daily);
  };

  return (
    <Screen>
      <View style={styles.head}>
        <AppText variant="eyebrow">{t('today.eyebrow')}</AppText>
        <AppText variant="title">{date}</AppText>
      </View>

      <View style={styles.stage}>
        {info && (
          <FlipCard
            cardKey={info.key}
            reversed={daily.reversed}
            revealed={revealed}
            width={cardWidth}
            onReveal={reveal}
            hiddenLabel={t('today.revealA11y')}
            hiddenHint={t('today.revealHint')}
            revealedLabel={cardText.label(daily.cardId, daily.reversed)}
          />
        )}
        {!revealed && (
          <AppText muted center>
            {t('today.tapToReveal')}
          </AppText>
        )}
      </View>

      {revealed && info && (
        <>
          <View style={styles.titleRow}>
            <AppText variant="display" center accessibilityRole="header">
              {info.name}
            </AppText>
            <View style={styles.badges}>
              <Badge label={daily.reversed ? t('common.reversed') : t('common.upright')} tone="neutral" />
            </View>
          </View>

          <Panel>
            <AppText variant="eyebrow">{t('today.keywords')}</AppText>
            <AppText>{(daily.reversed ? info.keywords.reversed : info.keywords.upright).join(' · ')}</AppText>
          </Panel>

          <Panel>
            <AppText variant="eyebrow">{t('today.meaning')}</AppText>
            <AppText>{daily.reversed ? info.meaning.reversed : info.meaning.upright}</AppText>
          </Panel>

          {!daily.reversed && (info.love || info.career) ? (
            <Panel>
              {info.love ? (
                <View style={styles.section}>
                  <AppText variant="eyebrow">{t('today.love')}</AppText>
                  <AppText>{info.love}</AppText>
                </View>
              ) : null}
              {info.career ? (
                <View style={styles.section}>
                  <AppText variant="eyebrow">{t('today.career')}</AppText>
                  <AppText>{info.career}</AppText>
                </View>
              ) : null}
            </Panel>
          ) : null}

          {info.advice ? (
            <Panel>
              <AppText variant="eyebrow">{t('today.advice')}</AppText>
              <AppText>{info.advice}</AppText>
            </Panel>
          ) : null}

          {info.yesNo && (
            <Panel>
              <AppText variant="eyebrow">{t('today.yesNo')}</AppText>
              <AppText variant="heading">{t(`common.${info.yesNo}`)}</AppText>
            </Panel>
          )}

          <Panel tone="accent">
            <AppText variant="eyebrow">{t('today.reflectionTitle')}</AppText>
            <AppText>{t('today.reflection')}</AppText>
          </Panel>

          <AppText muted center>
            {t('today.tomorrow')}
          </AppText>
          <Button label={t('today.layReading')} kind="secondary" onPress={() => router.navigate('/draw')} />
        </>
      )}

      <TodayAstro />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.xs },
  stage: { alignItems: 'center', gap: space.lg, paddingVertical: space.md },
  titleRow: { alignItems: 'center', gap: space.sm },
  badges: { flexDirection: 'row', gap: space.sm },
  section: { gap: space.xs },
});
