import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { api } from '@/api';
import type { LexiconEntry } from '@/api/astroTypes';
import { DECK_SIZE } from '@/content/types';
import { haptics } from '@/lib/haptics';
import { useRemote } from '@/lib/remote';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Icon } from '@/ui/Icon';
import { HeaderTitleAnchor } from '@/ui/LargeTitle';
import { Appear } from '@/ui/motion';
import { NavRow } from '@/ui/NavRow';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { StaleNote } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { Segmented } from '@/ui/Segmented';
import { EmptyState, SkeletonCard } from '@/ui/states';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { HIT, space } from '@/ui/theme';

/**
 * One card of the lexicon (deep link fourmytarot://card/<0–77>): meanings, keywords, love,
 * career, advice and yes/no from the offline content; the long lexicon text loads online
 * (GET /api/app/v1/lexicon) and is kept for offline reading.
 */
export default function CardScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { colors } = useTheme();
  const { tablet, width } = useLayout();
  const { card } = useContent();
  const id = /^\d{1,2}$/.test(params.id ?? '') ? Number(params.id) : -1;
  const info = id >= 0 && id < DECK_SIZE ? card(id) : undefined;
  const [side, setSide] = useState<'upright' | 'reversed'>('upright');
  const reversed = side === 'reversed';
  const long = useRemote<LexiconEntry>(info ? `lexicon.${lang}.${id}` : null, () => api.lexicon(lang, id), 7 * 24 * 60 * 60_000);
  const entry = long.data && long.data.cardId === id && long.data.lang === lang ? long.data : null;

  if (!info) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('lexicon.title') }} />
        <EmptyState icon="help-circle-outline" title={t('errors.not_found')} action={t('lexicon.title')} onAction={() => router.replace('/lexicon')} />
      </Screen>
    );
  }

  const go = (next: number) => {
    haptics.select();
    router.setParams({ id: String((next + DECK_SIZE) % DECK_SIZE) });
  };
  // The short sections already shown from the offline content are not repeated.
  const sections = entry?.sections.filter((s) => s.id !== 'yesno') ?? [];
  const keywords = reversed ? info.keywords.reversed : info.keywords.upright;
  const imageWidth = Math.min(tablet ? 260 : Math.round(width * 0.5), 240);

  const hero = (
    <View style={styles.hero}>
      <Appear>
        <View style={styles.cardShadow}>
          <CardImage cardKey={info.key} width={imageWidth} reversed={reversed} label={`${info.name}${reversed ? `, ${t('common.reversed')}` : ''}`} />
        </View>
      </Appear>
      <View style={styles.titleBlock}>
        <HeaderTitleAnchor title={info.name}>
          <AppText variant="display" center>
            {info.name}
          </AppText>
        </HeaderTitleAnchor>
        {entry?.otherNames ? (
          <AppText variant="small" muted center>
            {entry.otherNames}
          </AppText>
        ) : null}
        <View style={styles.badges}>
          {info.yesNo ? <Badge label={`${t('lexicon.yesNo')}: ${t(`common.${info.yesNo}`)}`} tone="neutral" /> : null}
          {entry?.element ? <Badge label={`${t('lexicon.element')}: ${entry.element}`} tone="neutral" /> : null}
        </View>
      </View>
      <Segmented
        label={info.name}
        value={side}
        onChange={setSide}
        options={[
          { value: 'upright', label: t('lexicon.upright') },
          { value: 'reversed', label: t('lexicon.reversed') },
        ]}
      />
    </View>
  );

  const short = (
    <View style={styles.stack}>
      <Panel tone="feature">
        <AppText variant="eyebrow">{reversed ? t('lexicon.reversed') : t('lexicon.upright')}</AppText>
        <AppText style={styles.lead}>{reversed ? info.meaning.reversed : info.meaning.upright}</AppText>
        <View style={styles.keywords} accessible accessibilityLabel={`${t('lexicon.keywords')}: ${keywords.join(', ')}`}>
          {keywords.map((k) => (
            <Badge key={k} label={k} />
          ))}
        </View>
      </Panel>
      {(['love', 'career', 'advice'] as const).map((k) =>
        info[k] ? (
          <Panel key={k}>
            <View style={styles.labelRow}>
              <Icon name={k === 'love' ? 'heart-outline' : k === 'career' ? 'briefcase-outline' : 'compass-outline'} size={18} />
              <AppText variant="eyebrow">{t(`lexicon.${k}`)}</AppText>
            </View>
            <AppText>{info[k]}</AppText>
          </Panel>
        ) : null,
      )}
    </View>
  );

  const deep = (
    <View style={styles.stack}>
      <SectionHeader title={t('lexicon.more')} />
      {long.error && long.cachedAt ? <StaleNote at={long.cachedAt} onRetry={long.reload} /> : null}
      {long.status === 'loading' && !entry ? <SkeletonCard lines={5} /> : null}
      {long.status === 'error' ? <Notice text={t('lexicon.offlineMore')} /> : null}
      {entry ? (
        <>
          {sections.map((s) => (
            <Panel key={s.id}>
              <AppText variant="subheading" accessibilityRole="header">
                {s.heading}
              </AppText>
              {s.paragraphs.map((p, i) => (
                <AppText key={i}>{p}</AppText>
              ))}
            </Panel>
          ))}
          {entry.feelings ? (
            <Panel>
              <AppText variant="subheading" accessibilityRole="header">
                {entry.feelings.heading}
              </AppText>
              <AppText>{reversed ? entry.feelings.reversed : entry.feelings.upright}</AppText>
            </Panel>
          ) : null}
          {entry.layers ? (
            <Panel tone="sunken">
              {entry.layers.core ? <Layer title={entry.layers.core.title} text={entry.layers.core.text} /> : null}
              {entry.layers.reflection ? <Layer title={entry.layers.reflection.title} text={entry.layers.reflection.text} /> : null}
              {entry.layers.questions ? (
                <View style={styles.layer}>
                  <AppText variant="bodyStrong">{entry.layers.questions.title}</AppText>
                  {entry.layers.questions.items.map((q, i) => (
                    <View key={i} style={styles.bullet}>
                      <Icon name="help-circle-outline" size={16} />
                      <AppText variant="small" style={styles.flex}>
                        {q}
                      </AppText>
                    </View>
                  ))}
                </View>
              ) : null}
              {entry.layers.delimitation ? <Layer title={entry.layers.delimitation.title} text={entry.layers.delimitation.text} /> : null}
            </Panel>
          ) : null}
          {entry.deepDive && entry.deepDive.blocks.length > 0 ? (
            <Panel>
              <AppText variant="heading" accessibilityRole="header">
                {entry.deepDive.title}
              </AppText>
              {entry.deepDive.blocks.map((b, i) =>
                b.type === 'heading' ? (
                  <AppText key={i} variant="subheading" accessibilityRole="header" style={styles.blockHeading}>
                    {b.text}
                  </AppText>
                ) : b.type === 'paragraph' ? (
                  <AppText key={i}>{b.text}</AppText>
                ) : (
                  <View key={i} style={styles.layer}>
                    {b.items.map((item, j) => (
                      <View key={j} style={styles.bullet}>
                        <AppText accent>{b.ordered ? `${j + 1}.` : '•'}</AppText>
                        <AppText style={styles.flex}>{item}</AppText>
                      </View>
                    ))}
                  </View>
                ),
              )}
            </Panel>
          ) : null}
        </>
      ) : null}
    </View>
  );

  return (
    <Screen underHeader wide={tablet} onRefresh={long.reload}>
      <Stack.Screen options={{ title: info.name }} />
      {tablet ? (
        <View style={styles.columns}>
          <View style={styles.side}>{hero}</View>
          <View style={[styles.flex, styles.stack]}>
            {short}
            {deep}
          </View>
        </View>
      ) : (
        <>
          {hero}
          {short}
          {deep}
        </>
      )}

      <NavRow
        icon="git-compare-outline"
        title={t('cosmos.lexicon.combinations')}
        text={t('cosmos.rows.combinationsText')}
        onPress={() => router.push('/combinations' as Href)}
      />
      <View style={styles.nav}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('lexicon.prev')}: ${card((id + DECK_SIZE - 1) % DECK_SIZE)?.name ?? ''}`}
          onPress={() => go(id - 1)}
          style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
        >
          <Icon name="chevron-back" size={20} />
          <AppText variant="smallStrong" accent numberOfLines={1} style={styles.flex}>
            {card((id + DECK_SIZE - 1) % DECK_SIZE)?.name}
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('lexicon.next')}: ${card((id + 1) % DECK_SIZE)?.name ?? ''}`}
          onPress={() => go(id + 1)}
          style={({ pressed }) => [styles.navButton, styles.navRight, pressed && styles.pressed]}
        >
          <AppText variant="smallStrong" accent numberOfLines={1} style={[styles.flex, styles.right]}>
            {card((id + 1) % DECK_SIZE)?.name}
          </AppText>
          <Icon name="chevron-forward" size={20} color={colors.accent} />
        </Pressable>
      </View>
      <AppText variant="caption" center>
        {t('cosmos.lexicon.deck')}
      </AppText>
    </Screen>
  );
}

function Layer({ title, text }: { title: string; text: string }) {
  const styles = useStyles();
  return (
    <View style={styles.layer}>
      <AppText variant="bodyStrong">{title}</AppText>
      <AppText>{text}</AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1 },
  stack: { gap: space.md },
  columns: { flexDirection: 'row', gap: space.xl, alignItems: 'flex-start' },
  side: { width: 300, gap: space.lg },
  hero: { alignItems: 'center', gap: space.lg },
  cardShadow: {
    shadowColor: c.shadow,
    shadowOpacity: c.scheme === 'dark' ? 0.6 : 0.2,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
  },
  titleBlock: { alignItems: 'center', gap: space.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' },
  lead: { fontSize: 17, lineHeight: 27 },
  keywords: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  layer: { gap: space.xs },
  bullet: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  blockHeading: { marginTop: space.sm },
  nav: { flexDirection: 'row', gap: space.md },
  navButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: HIT,
    paddingHorizontal: space.md,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
  },
  navRight: { justifyContent: 'flex-end' },
  right: { textAlign: 'right' },
  pressed: { opacity: 0.7 },
}));
