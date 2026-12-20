import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import type { SharedCompatibility, SharedPerson, SharedSystem } from '@/api/shareTypes';
import { ScoreHeadline } from '@/features/compat/ScoreBlock';
import { shareMessage, shareText } from '@/features/share/share';
import { useShared } from '@/features/shared/useShared';
import { isSign, SIGN_GLYPHS } from '@/lib/astro';
import { CHINESE_EMOJI, isChineseSign } from '@/lib/chinese';
import { useT } from '@/state/settings';
import { Button, IconButton } from '@/ui/Button';
import { Icon, type IconName } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { ScoreBar } from '@/ui/Score';
import { Screen } from '@/ui/Screen';
import { PageTitle } from '@/ui/SectionHeader';
import { EmptyState, ErrorState, SkeletonCard } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

const SYSTEM_ICONS: Record<SharedSystem['key'], IconName> = { western: 'sunny-outline', moon: 'moon-outline', chinese: 'paw-outline' };

/**
 * A shared East-West compatibility analysis (website /<lang>/kompatibilitaet-analyse/<shareId>/,
 * universal link): the combined score, the two people with their signs, each system's score and
 * its stored dynamics, as the public page shows them (never the birth dates).
 */
export default function SharedCompatScreen() {
  const { shareId } = useLocalSearchParams<{ shareId: string }>();
  const t = useT();
  const { state, reload } = useShared('compatibility', shareId);
  const title = t('sharing.compat.title');
  const ready = state.status === 'ready' ? state.data : null;

  return (
    <Screen underHeader wide>
      <Stack.Screen
        options={{
          title,
          headerRight: ready
            ? () => <IconButton icon="share-outline" label={t('ui.share')} onPress={() => void shareText({ title, message: shareMessage(title, ready.url), url: ready.url }).catch(() => undefined)} />
            : undefined,
        }}
      />
      {state.status === 'loading' ? (
        <>
          <SkeletonCard lines={3} />
          <SkeletonCard lines={4} />
        </>
      ) : state.status === 'notFound' ? (
        <EmptyState
          icon="link-outline"
          title={t('sharing.compat.notFoundTitle')}
          text={t('sharing.compat.notFoundText')}
          action={t('sharing.compat.start')}
          onAction={() => router.replace('/compat/analysis')}
        />
      ) : state.status === 'error' ? (
        <ErrorState code={state.code} onRetry={reload} />
      ) : (
        <SharedCompatView data={state.data} />
      )}
    </Screen>
  );
}

function SharedCompatView({ data }: { data: SharedCompatibility }) {
  const t = useT();
  const styles = useStyles();
  const { tablet } = useLayout();
  const [first, second] = data.people;
  const western = data.systems.find((s) => s.key === 'western');
  const texts = data.systems.filter((s) => s.label || s.detail);
  return (
    <>
      <PageTitle eyebrow={t('sharing.compat.badge')} title={t('sharing.compat.title')} lead={t('sharing.compat.description')} />
      <Appear>
        <Panel tone="feature" elevated>
          <ScoreHeadline score={data.combined} label={t('sharing.compat.overall')} dynamics={western?.label ?? undefined} />
          <View style={styles.pair}>
            <Person p={first} />
            <AppText style={styles.amp} importantForAccessibility="no">
              &
            </AppText>
            <Person p={second} />
          </View>
        </Panel>
      </Appear>
      <Appear index={1}>
        <Panel>
          {data.systems.map((s) => (
            <View key={s.key} style={styles.system}>
              <ScoreBar label={s.title} value={s.score} />
              <AppText variant="caption">{s.pair}</AppText>
            </View>
          ))}
        </Panel>
      </Appear>
      <View style={[styles.cols, tablet && styles.colsWide]}>
        {texts.map((s, i) => (
          <Appear key={s.key} index={i + 2} style={tablet ? styles.flex : undefined}>
            <Panel>
              <View style={styles.head}>
                <Icon name={SYSTEM_ICONS[s.key]} size={18} />
                <AppText variant="subheading" style={styles.flex}>
                  {s.title}
                </AppText>
              </View>
              {s.label ? <AppText variant="heading">{s.label}</AppText> : null}
              {s.detail ? <AppText muted>{s.detail}</AppText> : null}
            </Panel>
          </Appear>
        ))}
      </View>
      <AppText variant="caption" center>
        {t('sharing.compat.disclaimer')}
      </AppText>
      <Panel tone="accent" style={styles.cta}>
        <Icon name="heart-half-outline" size={24} />
        <AppText variant="heading" center>
          {t('sharing.compat.tryOwn')}
        </AppText>
        <Button icon="sparkles" label={t('sharing.compat.start')} onPress={() => router.push('/compat/analysis')} />
      </Panel>
    </>
  );
}

function Person({ p }: { p: SharedPerson }) {
  const t = useT();
  const styles = useStyles();
  const animal = isChineseSign(p.chinese.sign) ? CHINESE_EMOJI[p.chinese.sign] : '';
  return (
    <View
      style={styles.person}
      accessible
      accessibilityLabel={[
        p.label,
        `${t('sharing.compat.sunSign')}: ${p.sun.name}`,
        p.moon ? `${t('sharing.compat.moonSign')}: ${p.moon.name}` : null,
        `${t('sharing.compat.chineseSign')}: ${p.chinese.name}`,
      ]
        .filter(Boolean)
        .join('. ')}
    >
      <AppText style={styles.glyph}>{isSign(p.sun.sign) ? SIGN_GLYPHS[p.sun.sign] : '✦'}</AppText>
      <AppText variant="bodyStrong" center numberOfLines={2}>
        {p.label}
      </AppText>
      <AppText variant="caption" center>
        ☉ {p.sun.name}
      </AppText>
      {p.moon ? (
        <AppText variant="caption" center>
          ☽ {p.moon.name}
        </AppText>
      ) : null}
      <AppText variant="caption" center>
        {animal} {p.chinese.name}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  pair: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  amp: { fontSize: 26, color: c.inkMuted },
  person: { flex: 1, alignItems: 'center', gap: 2 },
  glyph: { fontSize: 34, lineHeight: 40, color: c.accent },
  system: { gap: 2 },
  cols: { gap: space.lg },
  colsWide: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start' },
  flex: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  cta: { alignItems: 'center', gap: space.sm, paddingVertical: space.xl },
}));
