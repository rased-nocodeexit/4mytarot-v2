import { router, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { TodayAstro } from '@/features/astro/TodayAstro';
import { useTools } from '@/content/tools';
import { useCardText } from '@/features/cardText';
import { shareMessage } from '@/features/share/share';
import { ShareFrame, useShareImage } from '@/features/share/ShareFrame';
import { useLanguageSync } from '@/features/settings/useLanguageSync';
import { TabHeader } from '@/features/TabHeader';
import { StreakBadge } from '@/features/today/StreakBadge';
import { useDailyCard } from '@/features/today/useDailyCard';
import { siteUrl } from '@/i18n/links';
import { haptics } from '@/lib/haptics';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { CardHalo, CardImage, FlipCard } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { darkPalette, fonts, radius, space } from '@/ui/theme';

/** Greeting by the hour of the day. */
function greetingKey(hour: number) {
  if (hour >= 5 && hour < 11) return 'profile.today.greetingMorning' as const;
  if (hour >= 18 || hour < 5) return 'profile.today.greetingEvening' as const;
  return 'profile.today.greetingDay' as const;
}

/**
 * Today: the daily card (the same as on the website when signed in, offline on the device
 * otherwise), turned over by touch, with its meaning; the daily-card streak; Moon and sign.
 */
export default function Today() {
  const { lang, t } = useSettings();
  const { user, status } = useAuth();
  const { card } = useContent();
  const cardText = useCardText();
  const styles = useStyles();
  const { width, height, tablet } = useLayout();
  const daily = useDailyCard();
  const tools = useTools();
  // The account's language (e-mails, website) follows the app language.
  useLanguageSync();
  const shot = useShareImage();
  const [refreshing, setRefreshing] = useState(false);

  const info = card(daily.card.cardId);
  const revealed = daily.revealed;
  const reversed = daily.card.reversed;
  // Tablets: the card grows with the screen height (a fixed 260 left the lower half of a portrait iPad empty).
  const cardWidth = tablet ? Math.max(260, Math.min(380, Math.round((height - 580) * 0.6))) : Math.min(Math.round(width * 0.56), 240);
  const now = new Date();
  const date = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  const name = status === 'signedIn' ? user?.displayName?.trim().split(/\s+/)[0] : null;
  const greeting = t(greetingKey(now.getHours()));

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await daily.refresh();
    setRefreshing(false);
  }, [daily]);

  const reveal = () => {
    haptics.flip();
    void daily.reveal();
  };

  const share = () => {
    if (!info) return;
    const url = siteUrl(lang, 'dailyCard');
    void shot.share({ title: t('profile.today.share'), message: shareMessage(t('profile.today.shareLine', { card: cardText.label(info.id, reversed) }), url), url });
  };

  const cardStage = info ? (
    <View style={styles.stage}>
      <CardHalo width={cardWidth}>
        <FlipCard
          cardKey={info.key}
          reversed={reversed}
          revealed={revealed}
          width={cardWidth}
          onReveal={daily.revealing ? undefined : reveal}
          hiddenLabel={t('today.revealA11y')}
          hiddenHint={t('today.revealHint')}
          revealedLabel={cardText.label(daily.card.cardId, reversed)}
        />
      </CardHalo>
      {!revealed ? (
        <View style={styles.hint}>
          <Icon name="hand-left-outline" size={16} />
          <AppText variant="small" muted center>
            {t('today.tapToReveal')}
          </AppText>
        </View>
      ) : null}
    </View>
  ) : null;

  const details =
    revealed && info ? (
      <View style={styles.details}>
        <Appear index={0} style={styles.titleBlock}>
          <AppText variant="eyebrow" center={!tablet}>
            {t('today.eyebrow')}
          </AppText>
          <AppText variant="display" center={!tablet} accessibilityRole="header">
            {info.name}
          </AppText>
          <View style={[styles.badges, !tablet && styles.center]}>
            <Badge label={reversed ? t('common.reversed') : t('common.upright')} tone="neutral" icon={reversed ? 'arrow-down' : 'arrow-up'} />
            {daily.source === 'server' ? <Badge label={t('profile.today.sameAsWeb')} icon="globe-outline" /> : null}
          </View>
        </Appear>

        <Appear index={1}>
          <View style={[styles.keywords, !tablet && styles.center]}>
            {(reversed ? info.keywords.reversed : info.keywords.upright).map((k) => (
              <View key={k} style={styles.keyword}>
                <AppText variant="small">{k}</AppText>
              </View>
            ))}
          </View>
        </Appear>

        <Appear index={2}>
          <Panel>
            <AppText variant="eyebrow">{t('today.meaning')}</AppText>
            <AppText>{reversed ? info.meaning.reversed : info.meaning.upright}</AppText>
          </Panel>
        </Appear>

        {!reversed && (info.love || info.career) ? (
          <Appear index={3}>
            <Panel>
              {info.love ? (
                <View style={styles.section}>
                  <View style={styles.sectionHead}>
                    <Icon name="heart-outline" size={16} />
                    <AppText variant="eyebrow">{t('today.love')}</AppText>
                  </View>
                  <AppText>{info.love}</AppText>
                </View>
              ) : null}
              {info.love && info.career ? <View style={styles.rule} /> : null}
              {info.career ? (
                <View style={styles.section}>
                  <View style={styles.sectionHead}>
                    <Icon name="briefcase-outline" size={16} />
                    <AppText variant="eyebrow">{t('today.career')}</AppText>
                  </View>
                  <AppText>{info.career}</AppText>
                </View>
              ) : null}
            </Panel>
          </Appear>
        ) : null}

        <Appear index={4} style={styles.pair}>
          {info.advice ? (
            <Panel style={styles.pairItem}>
              <AppText variant="eyebrow">{t('today.advice')}</AppText>
              <AppText>{info.advice}</AppText>
            </Panel>
          ) : null}
          {info.yesNo ? (
            <Panel tone="sunken" style={styles.yesNo}>
              <AppText variant="eyebrow">{t('today.yesNo')}</AppText>
              <AppText variant="title">{t(`common.${info.yesNo}`)}</AppText>
            </Panel>
          ) : null}
        </Appear>

        <Appear index={5}>
          <Panel tone="feature">
            <AppText variant="eyebrow">{t('today.reflectionTitle')}</AppText>
            <AppText variant="subheading" italic>
              {t('today.reflection')}
            </AppText>
          </Panel>
        </Appear>

        <Appear index={6} style={styles.actions}>
          <Button kind="secondary" icon="share-outline" label={t('profile.today.share')} busy={shot.busy} onPress={share} style={styles.action} />
          <Button kind="ghost" icon="book-outline" label={t('profile.today.openCard')} onPress={() => router.push({ pathname: '/card/[id]', params: { id: String(info.id) } })} style={styles.action} />
        </Appear>
        <AppText variant="small" muted center>
          {t('today.tomorrow')}
        </AppText>
        <Button label={t('today.layReading')} icon="layers-outline" onPress={() => router.navigate('/draw')} />
        {tools.quickDraw ? <Button kind="ghost" small icon="flash-outline" label={tools.quickDraw.label} onPress={() => router.push('/quick-draw' as Href)} /> : null}
      </View>
    ) : null;

  return (
    <Screen wide onRefresh={onRefresh} refreshing={refreshing}>
      <TabHeader eyebrow={date} title={name ? `${greeting}, ${name}` : greeting} />

      {daily.streak ? <StreakBadge current={daily.streak.current} best={daily.streak.best} drawnToday={revealed} /> : null}

      {tablet ? (
        <View style={styles.columns}>
          <View style={[styles.left, { width: cardWidth + space.xl * 2 }]}>
            <Panel tone="feature" style={styles.stagePanel}>
              {cardStage}
            </Panel>
            {details ? <TodayAstro /> : null}
          </View>
          {/* Before the reveal the sky and the ways to go on fill the second column; afterwards the card's meaning. */}
          <View style={styles.right}>
            {details ?? (
              <>
                <TodayAstro />
                <Panel style={styles.next}>
                  <Button label={t('today.layReading')} icon="layers-outline" onPress={() => router.navigate('/draw')} />
                  {tools.quickDraw ? <Button kind="ghost" small icon="flash-outline" label={tools.quickDraw.label} onPress={() => router.push('/quick-draw' as Href)} /> : null}
                </Panel>
              </>
            )}
          </View>
        </View>
      ) : (
        <>
          <Panel tone="feature" style={styles.stagePanel}>
            {cardStage}
          </Panel>
          {details}
          <TodayAstro />
        </>
      )}

      {/* The picture that is shared (off screen). */}
      {info && revealed ? (
        <View style={styles.offscreen} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <ShareFrame frameRef={shot.ref} url={siteUrl(lang, 'dailyCard')}>
            <AppText style={styles.shareEyebrow}>{t('today.eyebrow')}</AppText>
            <CardImage cardKey={info.key} reversed={reversed} width={200} />
            <AppText style={styles.shareName}>{info.name}</AppText>
            <AppText style={styles.shareKeywords}>{(reversed ? info.keywords.reversed : info.keywords.upright).slice(0, 3).join(' · ')}</AppText>
          </ShareFrame>
        </View>
      ) : null}
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  stagePanel: { alignItems: 'center', paddingVertical: space.xl },
  stage: { alignItems: 'center', gap: space.lg },
  hint: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  details: { gap: space.lg },
  titleBlock: { gap: space.sm },
  badges: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  center: { justifyContent: 'center' },
  keywords: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  keyword: { paddingHorizontal: space.md, paddingVertical: space.xs + 2, borderRadius: radius.pill, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.line },
  section: { gap: space.xs },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  rule: { height: 1, backgroundColor: c.line },
  pair: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  pairItem: { flexGrow: 1, flexBasis: 220 },
  yesNo: { flexGrow: 1, flexBasis: 140, alignItems: 'flex-start' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  action: { flexGrow: 1, flexBasis: 160 },
  columns: { flexDirection: 'row', gap: space.xl, alignItems: 'flex-start' },
  left: { gap: space.lg },
  right: { flex: 1, gap: space.lg },
  next: { gap: space.sm },
  offscreen: { position: 'absolute', left: -10000, top: 0 },
  shareEyebrow: { color: darkPalette.accent, fontFamily: fonts.bodyMedium, fontSize: 12, letterSpacing: 1.6, textAlign: 'center' },
  shareName: { fontFamily: fonts.display, fontSize: 34, lineHeight: 38, color: darkPalette.ink, textAlign: 'center' },
  shareKeywords: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: darkPalette.inkMuted, textAlign: 'center' },
}));
