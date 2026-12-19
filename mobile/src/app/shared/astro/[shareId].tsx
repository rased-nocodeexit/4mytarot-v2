import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import type { SharedAstro, SharedSign } from '@/api/shareTypes';
import { Section } from '@/features/personal/views';
import { shareMessage, shareText } from '@/features/share/share';
import { useShared } from '@/features/shared/useShared';
import type { StringKey } from '@/i18n/types';
import { isSign, SIGN_GLYPHS, signElement } from '@/lib/astro';
import { useT } from '@/state/settings';
import { Button, IconButton } from '@/ui/Button';
import { Icon, type IconName } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { PageTitle } from '@/ui/SectionHeader';
import { EmptyState, ErrorState, SkeletonCard } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

const w = (key: string) => `forYou.web.${key}` as StringKey;

/**
 * A shared astro chart analysis (website /<lang>/astro-profil/<shareId>/, universal link):
 * the three signs, the personality text, strengths, shadow sides with growth tips, relationships
 * and career, as the public page shows them. The text stays in the language it was written in.
 */
export default function SharedAstroScreen() {
  const { shareId } = useLocalSearchParams<{ shareId: string }>();
  const t = useT();
  const { state, reload } = useShared('astro', shareId);
  const title = t('sharing.astro.title');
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
          <SkeletonCard lines={2} />
          <SkeletonCard lines={5} />
        </>
      ) : state.status === 'notFound' ? (
        <EmptyState
          icon="link-outline"
          title={t('sharing.astro.notFoundTitle')}
          text={t('sharing.astro.notFoundText')}
          action={t('sharing.astro.start')}
          onAction={() => router.replace('/astro')}
        />
      ) : state.status === 'error' ? (
        <ErrorState code={state.code} onRetry={reload} />
      ) : (
        <SharedAstroView data={state.data} />
      )}
    </Screen>
  );
}

function SharedAstroView({ data }: { data: SharedAstro }) {
  const t = useT();
  const styles = useStyles();
  const { tablet } = useLayout();
  const { analysis } = data;
  const paragraphs = analysis.personality.split(/\n{2,}/).filter((p) => p.trim());
  return (
    <>
      <PageTitle eyebrow={t('sharing.astro.badge')} title={t('sharing.astro.title')} lead={t('sharing.astro.description')} />
      <Appear>
        <Panel tone="feature">
          <View style={styles.tiles}>
            <SignTile icon="sunny" label={t(w('astroChart.sunSign'))} sign={data.sun} />
            <SignTile icon="moon" label={t(w('astroChart.moonSign'))} sign={data.moon} />
            {data.rising ? <SignTile icon="arrow-up-circle" label={t(w('astroChart.risingSign'))} sign={data.rising} /> : null}
          </View>
        </Panel>
      </Appear>
      {paragraphs.length ? (
        <Appear index={1}>
          <Panel>
            <Section label={t(w('astroChart.personality'))} icon="person-outline">
              {paragraphs.map((p, i) => (
                <AppText key={i}>{p.trim()}</AppText>
              ))}
            </Section>
          </Panel>
        </Appear>
      ) : null}
      <View style={[styles.cols, tablet && styles.colsWide]}>
        {analysis.strengths.length ? (
          <Appear index={2} style={tablet ? styles.flex : undefined}>
            <Panel>
              <Section label={t(w('astroChart.strengths'))} icon="trending-up-outline">
                {analysis.strengths.map((s, i) => (
                  <Item key={i} n={i + 1} title={s.title} text={s.description} tone="strength" />
                ))}
              </Section>
            </Panel>
          </Appear>
        ) : null}
        {analysis.weaknesses.length ? (
          <Appear index={3} style={tablet ? styles.flex : undefined}>
            <Panel>
              <Section label={t(w('astroChart.shadows'))} icon="contrast-outline">
                {analysis.weaknesses.map((s, i) => (
                  <Item key={i} n={i + 1} title={s.title} text={s.description} growth={s.growth} tone="shadow" />
                ))}
              </Section>
            </Panel>
          </Appear>
        ) : null}
      </View>
      <View style={[styles.cols, tablet && styles.colsWide]}>
        {analysis.relationships ? (
          <Appear index={4} style={tablet ? styles.flex : undefined}>
            <Panel>
              <Section label={t(w('astroChart.relationships'))} text={analysis.relationships} icon="heart-outline" />
            </Panel>
          </Appear>
        ) : null}
        {analysis.career ? (
          <Appear index={5} style={tablet ? styles.flex : undefined}>
            <Panel>
              <Section label={t(w('astroChart.career'))} text={analysis.career} icon="briefcase-outline" />
            </Panel>
          </Appear>
        ) : null}
      </View>
      <AppText variant="caption" center>
        {t('sharing.astro.disclaimer')}
      </AppText>
      <Panel tone="accent" style={styles.cta}>
        <Icon name="sparkles" size={24} />
        <AppText variant="heading" center>
          {t('sharing.astro.tryOwn')}
        </AppText>
        <AppText muted center>
          {t(w('astroChart.subtitle'))}
        </AppText>
        <Button icon="planet-outline" label={t('sharing.astro.start')} onPress={() => router.push('/astro')} />
      </Panel>
    </>
  );
}

function SignTile({ icon, label, sign }: { icon: IconName; label: string; sign: SharedSign }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const known = isSign(sign.sign);
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label}: ${sign.name}`}>
      <View style={styles.tileHead}>
        <Icon name={icon} size={14} />
        <AppText variant="caption" numberOfLines={1}>
          {label}
        </AppText>
      </View>
      <AppText style={[styles.glyph, known && { color: colors.chart[signElement(sign.sign as never)] }]}>{known ? SIGN_GLYPHS[sign.sign as never] : '✦'}</AppText>
      <AppText variant="subheading" center numberOfLines={1} adjustsFontSizeToFit>
        {sign.name}
      </AppText>
    </View>
  );
}

function Item({ n, title, text, growth, tone }: { n: number; title: string; text: string; growth?: string; tone: 'strength' | 'shadow' }) {
  const t = useT();
  const styles = useStyles();
  return (
    <View style={styles.item}>
      <View style={[styles.num, tone === 'shadow' && styles.numShadow]}>
        <AppText variant="smallStrong" accent={tone === 'strength'}>
          {n}
        </AppText>
      </View>
      <View style={styles.flex}>
        <AppText variant="bodyStrong">{title}</AppText>
        {text ? (
          <AppText variant="small" muted>
            {text}
          </AppText>
        ) : null}
        {growth ? (
          <View style={styles.growth}>
            <Icon name="bulb-outline" size={15} />
            <AppText variant="small" style={styles.flex}>
              <AppText variant="smallStrong" accent>
                {t(w('astroChart.growthTip'))}{' '}
              </AppText>
              {growth}
            </AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  tiles: { flexDirection: 'row', gap: space.sm },
  tile: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: space.md, paddingHorizontal: space.xs, borderRadius: radius.control, backgroundColor: c.surfaceSunken, borderWidth: 1, borderColor: c.line },
  tileHead: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  glyph: { fontSize: 38, lineHeight: 46, color: c.accent },
  cols: { gap: space.lg },
  colsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  flex: { flex: 1 },
  item: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  num: { width: 30, height: 30, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', backgroundColor: c.accentSoft },
  numShadow: { backgroundColor: c.surfaceSunken, borderWidth: 1, borderColor: c.line },
  growth: { flexDirection: 'row', gap: space.xs, alignItems: 'flex-start', marginTop: space.xs, padding: space.sm, borderRadius: radius.control, backgroundColor: c.accentSoft },
  cta: { alignItems: 'center', gap: space.sm, paddingVertical: space.xl },
}));
