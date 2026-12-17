import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { api } from '@/api';
import type { LexiconEntry } from '@/api/astroTypes';
import { API_BASE } from '@/config';
import { DECK_SIZE } from '@/content/types';
import { useRemote } from '@/lib/remote';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Chip } from '@/ui/Chip';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { colors, HIT, space } from '@/ui/theme';

/**
 * One card of the lexicon (deep link fourmytarot://card/<0–77>): meanings, keywords, love,
 * career, advice and yes/no from the offline content; the long lexicon text loads online
 * (GET /api/app/v1/lexicon) and is kept for offline reading.
 */
export default function CardScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const { lang, t } = useSettings();
  const { card } = useContent();
  const id = /^\d{1,2}$/.test(params.id ?? '') ? Number(params.id) : -1;
  const info = id >= 0 && id < DECK_SIZE ? card(id) : undefined;
  const [reversed, setReversed] = useState(false);
  const long = useRemote<LexiconEntry>(info ? `lexicon.${lang}.${id}` : null, () => api.lexicon(lang, id), 7 * 24 * 60 * 60_000);
  const entry = long.data && long.data.cardId === id && long.data.lang === lang ? long.data : null;

  if (!info) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('lexicon.title') }} />
        <Notice text={t('errors.not_found')} />
      </Screen>
    );
  }

  const go = (next: number) => router.setParams({ id: String((next + DECK_SIZE) % DECK_SIZE) });
  const open = (url: string) => WebBrowser.openBrowserAsync(url).catch(() => Linking.openURL(url));
  // The short sections already shown from the offline content are not repeated.
  const sections = entry?.sections.filter((s) => s.id !== 'yesno') ?? [];

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: info.name }} />
      <View style={styles.hero}>
        <CardImage cardKey={info.key} width={180} reversed={reversed} label={`${info.name}${reversed ? `, ${t('common.reversed')}` : ''}`} />
        <View style={styles.toggle}>
          <Chip label={t('lexicon.upright')} selected={!reversed} onPress={() => setReversed(false)} />
          <Chip label={t('lexicon.reversed')} selected={reversed} onPress={() => setReversed(true)} />
        </View>
      </View>
      <View style={styles.titleRow}>
        <AppText variant="display" center accessibilityRole="header">
          {info.name}
        </AppText>
        {entry?.otherNames ? (
          <AppText variant="small" muted center>
            {entry.otherNames}
          </AppText>
        ) : null}
        <View style={styles.badges}>
          {info.yesNo && <Badge label={`${t('lexicon.yesNo')}: ${t(`common.${info.yesNo}`)}`} tone="neutral" />}
          {entry?.element ? <Badge label={`${t('lexicon.element')}: ${entry.element}`} tone="neutral" /> : null}
        </View>
      </View>

      <Panel>
        <AppText variant="eyebrow">{t('lexicon.keywords')}</AppText>
        <AppText>{(reversed ? info.keywords.reversed : info.keywords.upright).join(' · ')}</AppText>
      </Panel>
      <Panel tone="accent">
        <AppText variant="eyebrow">{reversed ? t('lexicon.reversed') : t('lexicon.upright')}</AppText>
        <AppText>{reversed ? info.meaning.reversed : info.meaning.upright}</AppText>
      </Panel>
      {(['love', 'career', 'advice'] as const).map((k) =>
        info[k] ? (
          <Panel key={k}>
            <AppText variant="eyebrow">{t(`lexicon.${k}`)}</AppText>
            <AppText>{info[k]}</AppText>
          </Panel>
        ) : null,
      )}

      <AppText variant="eyebrow" accessibilityRole="header">
        {t('lexicon.more')}
      </AppText>
      {long.status === 'loading' && !entry && <AppText muted>{t('lexicon.loadingMore')}</AppText>}
      {long.status === 'error' && <Notice text={t('lexicon.offlineMore')} />}
      {entry && (
        <>
          {sections.map((s) => (
            <Panel key={s.id}>
              <AppText variant="bodyStrong" accessibilityRole="header">
                {s.heading}
              </AppText>
              {s.paragraphs.map((p, i) => (
                <AppText key={i}>{p}</AppText>
              ))}
            </Panel>
          ))}
          {entry.feelings && (
            <Panel>
              <AppText variant="bodyStrong" accessibilityRole="header">
                {entry.feelings.heading}
              </AppText>
              <AppText>{reversed ? entry.feelings.reversed : entry.feelings.upright}</AppText>
            </Panel>
          )}
          {entry.layers && (
            <Panel>
              {entry.layers.core && <Layer title={entry.layers.core.title} text={entry.layers.core.text} />}
              {entry.layers.reflection && <Layer title={entry.layers.reflection.title} text={entry.layers.reflection.text} />}
              {entry.layers.questions && (
                <View style={styles.layer}>
                  <AppText variant="bodyStrong">{entry.layers.questions.title}</AppText>
                  {entry.layers.questions.items.map((q, i) => (
                    <AppText key={i} variant="small">
                      • {q}
                    </AppText>
                  ))}
                </View>
              )}
              {entry.layers.delimitation && <Layer title={entry.layers.delimitation.title} text={entry.layers.delimitation.text} />}
            </Panel>
          )}
          {entry.deepDive && entry.deepDive.blocks.length > 0 && (
            <Panel>
              <AppText variant="heading" accessibilityRole="header">
                {entry.deepDive.title}
              </AppText>
              {entry.deepDive.blocks.map((b, i) =>
                b.type === 'heading' ? (
                  <AppText key={i} variant="bodyStrong" accessibilityRole="header" style={styles.blockHeading}>
                    {b.text}
                  </AppText>
                ) : b.type === 'paragraph' ? (
                  <AppText key={i}>{b.text}</AppText>
                ) : (
                  <View key={i} style={styles.layer}>
                    {b.items.map((item, j) => (
                      <AppText key={j}>
                        {b.ordered ? `${j + 1}.` : '•'} {item}
                      </AppText>
                    ))}
                  </View>
                ),
              )}
            </Panel>
          )}
          {entry.path ? (
            <Pressable accessibilityRole="link" onPress={() => open(`${API_BASE}${entry.path}`)} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
              <AppText style={styles.linkText}>{t('lexicon.openWebsite')}</AppText>
              <Ionicons name="open-outline" size={18} color={colors.link} importantForAccessibility="no" />
            </Pressable>
          ) : null}
        </>
      )}

      <View style={styles.nav}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('lexicon.prev')} onPress={() => go(id - 1)} style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}>
          <Ionicons name="chevron-back" size={20} color={colors.accent} />
          <AppText style={styles.linkText} numberOfLines={1}>
            {card((id + DECK_SIZE - 1) % DECK_SIZE)?.name}
          </AppText>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t('lexicon.next')} onPress={() => go(id + 1)} style={({ pressed }) => [styles.navButton, styles.navRight, pressed && styles.pressed]}>
          <AppText style={styles.linkText} numberOfLines={1}>
            {card((id + 1) % DECK_SIZE)?.name}
          </AppText>
          <Ionicons name="chevron-forward" size={20} color={colors.accent} />
        </Pressable>
      </View>
    </Screen>
  );
}

function Layer({ title, text }: { title: string; text: string }) {
  return (
    <View style={styles.layer}>
      <AppText variant="bodyStrong">{title}</AppText>
      <AppText>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: space.md },
  toggle: { flexDirection: 'row', gap: space.sm },
  titleRow: { alignItems: 'center', gap: space.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' },
  layer: { gap: space.xs },
  blockHeading: { marginTop: space.sm },
  link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: HIT },
  linkText: { color: colors.link },
  nav: { flexDirection: 'row', gap: space.md },
  navButton: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: HIT },
  navRight: { justifyContent: 'flex-end' },
  pressed: { opacity: 0.7 },
});
