import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import type { CompatBundle, MoonPair, SunPair } from '@/api/compatTypes';
import { compatPdfHtml } from '@/features/compat/pdf';
import { CompatShareCard } from '@/features/compat/ShareCard';
import { PairPicker, type PickOption } from '@/features/compat/PairPicker';
import { ScoreBars, ScoreHeadline } from '@/features/compat/ScoreBlock';
import { useBundleText, useCompatBundle } from '@/features/compat/hooks';
import { Locked, usePremium } from '@/features/premium/Locked';
import { PdfActions } from '@/features/share/PdfActions';
import { useShareImage } from '@/features/share/ShareFrame';
import { siteUrl } from '@/i18n/links';
import { isSign, SIGN_GLYPHS } from '@/lib/astro';
import { compatSharePayload, findMoon, findSun, moonView, ratingFor, tipView } from '@/lib/compat';
import { useBirth } from '@/state/birth';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Animate, Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { PageTitle } from '@/ui/SectionHeader';
import { EmptyState, SkeletonCard } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

type Mode = 'sun' | 'moon';

/** Two western signs: sun-sign comparison (love, communication, trust, values, premium tip) or the moon layer. */
export default function WesternCompat() {
  const params = useLocalSearchParams<{ a?: string; b?: string; mode?: string }>();
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const { sign: mySign } = useBirth();
  const { premium } = usePremium();
  const bundle = useCompatBundle();
  const bt = useBundleText(bundle.data);
  const [mode, setMode] = useState<Mode>(params.mode === 'moon' ? 'moon' : 'sun');
  const [a, setA] = useState<string | null>(isSign(params.a) ? params.a : (mySign ?? null));
  const [b, setB] = useState<string | null>(isSign(params.b) ? params.b : null);
  const share = useShareImage();

  const options: PickOption[] = useMemo(
    () => (bundle.data?.western ?? []).map((s) => ({ key: s.key, name: s.name, symbol: isSign(s.key) ? SIGN_GLYPHS[s.key] : '✦' })),
    [bundle.data],
  );
  const nameOf = (key: string) => options.find((o) => o.key === key)?.name ?? key;
  const elementOf = (key: string) => bundle.data?.western.find((s) => s.key === key)?.element ?? '';
  const title = mode === 'sun' ? bt('zodiacComparison.title') || t('compat.sunTab') : bt('moonCompatibility.title') || t('compat.moonTab');

  return (
    <Screen underHeader wide>
      <Stack.Screen options={{ title }} />
      <RemoteView state={bundle} skeleton={<SkeletonCard lines={6} />}>
        {(data) => {
          const sun = a && b ? findSun(data, a, b) : null;
          const moon = a && b ? findMoon(data, a, b) : null;
          const url = siteUrl(lang, 'zodiacComparison');
          const shareScore = mode === 'sun' ? sun?.scores.overall : moon?.scores.overall;
          const shareDynamics = mode === 'sun' && sun ? bt(`zodiac.compatibility.dynamics.${sun.dynamics}`) : moon ? bt(moon.dynamicsKey) : '';
          // The result as a PDF: what the result panels show (free for everyone, as on the website).
          const pdfHtml = () => {
            if (!a || !b) return '';
            const people = [`${mode === 'sun' ? bt('combinedCompatibility.sunSign') : bt('combinedCompatibility.moonSign')}: ${nameOf(a)} & ${nameOf(b)}`];
            if (mode === 'sun' && sun) {
              const tip = tipView(sun, data.texts, premium);
              const rating = ratingFor(sun.scores.overall, data.ratingMin);
              return compatPdfHtml({
                lang,
                t,
                title,
                people,
                overall: { label: bt('zodiacComparison.overallCompatibility'), value: sun.scores.overall, dynamics: shareDynamics, rating: bt(`zodiacComparison.table.rating.${rating}`) },
                scores: [{ label: bt('zodiacComparison.detailedAnalysis'), items: (['love', 'communication', 'trust', 'values'] as const).map((k) => ({ label: bt(`zodiac.compatibility.score.${k}`), value: sun.scores[k] })) }],
                texts: tip.kind === 'tip' ? [{ label: bt('zodiac.compatibility.relationshipTip'), text: tip.text, quote: true }] : [],
              });
            }
            if (!moon) return '';
            const view = moonView(moon, data.texts, premium, elementOf);
            return compatPdfHtml({
              lang,
              t,
              title,
              people,
              overall: { label: bt('moonCompatibility.overallScore'), value: view.overall, dynamics: view.dynamics },
              scores: view.details ? [{ label: bt('moonCompatibility.detailedScores'), items: (['emotional', 'intuition', 'comfort'] as const).map((k) => ({ label: bt(`moonCompatibility.score.${k}`), value: view.details!.scores[k] })) }] : [],
              texts: view.details ? [{ label: bt('moonCompatibility.emotionalInsight'), text: [view.details.elementInfluence, view.details.insight].filter(Boolean).join('\n\n') }] : [],
            });
          };
          const result =
            a && b ? (
              mode === 'sun' && sun ? (
                <SunResult key={`sun-${a}-${b}`} data={data} sun={sun} a={a} b={b} premium={premium} bt={bt} nameOf={nameOf} />
              ) : mode === 'moon' && moon ? (
                <MoonResult key={`moon-${a}-${b}`} data={data} moon={moon} a={a} b={b} premium={premium} bt={bt} nameOf={nameOf} elementOf={elementOf} />
              ) : null
            ) : (
              <EmptyState icon="planet-outline" title={title} text={mode === 'sun' ? bt('zodiacComparison.emptyState') : bt('moonCompatibility.subtitle')} />
            );

          return (
            <View style={[styles.layout, tablet && styles.layoutWide]}>
              <View style={[styles.pickCol, tablet && styles.col]}>
                <PageTitle title={title} lead={mode === 'sun' ? bt('zodiacComparison.subtitle') : bt('moonCompatibility.subtitle')} />
                <Segmented
                  label={title}
                  value={mode}
                  onChange={setMode}
                  options={[
                    { value: 'sun', label: bt('combinedCompatibility.sunSign') || t('compat.sunTab') },
                    { value: 'moon', label: bt('combinedCompatibility.moonSign') || t('compat.moonTab') },
                  ]}
                />
                <PairPicker
                  options={options}
                  a={a}
                  b={b}
                  onChange={(na, nb) => {
                    setA(na);
                    setB(nb);
                  }}
                  labels={{ first: bt('zodiacComparison.firstSign'), second: bt('zodiacComparison.secondSign'), select: bt('zodiacComparison.selectSign') }}
                />
                {mySign && a !== mySign ? <Button kind="ghost" small compact icon="person-outline" label={t('compat.mySign')} onPress={() => setA(mySign)} /> : null}
              </View>
              <View style={[styles.resultCol, tablet && styles.col]}>
                {result}
                {a && b && shareScore !== undefined ? (
                  <>
                    <View style={styles.actions}>
                      <Button
                        kind="secondary"
                        icon="share-outline"
                        label={t('ui.share')}
                        busy={share.busy}
                        onPress={() =>
                          share.share(compatSharePayload({ title, first: nameOf(a), second: nameOf(b), score: shareScore, url }))
                        }
                      />
                      <PdfActions title={title} html={pdfHtml} />
                      <Button kind="ghost" icon="grid-outline" label={t('compat.tableOpen')} onPress={() => router.push('/compat/table')} />
                    </View>
                    <CompatShareCard
                      frameRef={share.ref}
                      url={url}
                      title={title}
                      left={{ symbol: isSign(a) ? SIGN_GLYPHS[a] : '✦', name: nameOf(a) }}
                      right={{ symbol: isSign(b) ? SIGN_GLYPHS[b] : '✦', name: nameOf(b) }}
                      score={shareScore}
                      dynamics={shareDynamics}
                    />
                  </>
                ) : null}
              </View>
            </View>
          );
        }}
      </RemoteView>
    </Screen>
  );
}

type BundleText = (key: string, params?: Record<string, string | number>) => string;

interface ResultProps {
  data: CompatBundle;
  a: string;
  b: string;
  premium: boolean;
  bt: BundleText;
  nameOf: (key: string) => string;
}

function SunResult({ data, sun, a, b, premium, bt, nameOf }: ResultProps & { sun: SunPair }) {
  const styles = useStyles();
  const tip = tipView(sun, data.texts, premium);
  const rating = ratingFor(sun.scores.overall, data.ratingMin);
  return (
    <Animate style={styles.result}>
      <Appear>
        <Panel tone="feature" elevated>
          <ScoreHeadline
            score={sun.scores.overall}
            label={bt('zodiacComparison.overallCompatibility')}
            dynamics={bt(`zodiac.compatibility.dynamics.${sun.dynamics}`)}
            rating={rating}
            ratingLabel={bt(`zodiacComparison.table.rating.${rating}`)}
          />
          <PairLine a={a} b={b} bt={bt} nameOf={nameOf} />
        </Panel>
      </Appear>
      <Appear index={1}>
        <Panel>
          <AppText variant="eyebrow">{bt('zodiacComparison.detailedAnalysis')}</AppText>
          <ScoreBars
            items={(['love', 'communication', 'trust', 'values'] as const).map((k) => ({ label: bt(`zodiac.compatibility.score.${k}`), value: sun.scores[k] }))}
          />
        </Panel>
      </Appear>
      {tip.kind === 'tip' ? (
        <Appear index={2}>
          <Panel tone="accent">
            <View style={styles.tipHead}>
              <Icon name="heart-outline" size={18} />
              <AppText variant="eyebrow">{bt('zodiac.compatibility.relationshipTip')}</AppText>
            </View>
            <AppText italic variant="subheading">
              {tip.text}
            </AppText>
          </Panel>
        </Appear>
      ) : tip.kind === 'teaser' ? (
        <Appear index={2}>
          <Locked title={bt('zodiacComparison.premium.unlock') || bt('zodiac.compatibility.relationshipTip')} text={bt('zodiacComparison.premium.description')} />
        </Appear>
      ) : null}
    </Animate>
  );
}

function MoonResult({ data, moon, a, b, premium, bt, nameOf, elementOf }: ResultProps & { moon: MoonPair; elementOf: (key: string) => string }) {
  const styles = useStyles();
  const view = moonView(moon, data.texts, premium, elementOf);
  return (
    <Animate style={styles.result}>
      <Appear>
        <Panel tone="feature" elevated>
          <ScoreHeadline score={view.overall} label={bt('moonCompatibility.overallScore')} dynamics={view.dynamics} />
          <PairLine a={a} b={b} bt={bt} nameOf={nameOf} moon />
        </Panel>
      </Appear>
      {view.details ? (
        <>
          <Appear index={1}>
            <Panel>
              <AppText variant="eyebrow">{bt('moonCompatibility.detailedScores')}</AppText>
              <ScoreBars items={(['emotional', 'intuition', 'comfort'] as const).map((k) => ({ label: bt(`moonCompatibility.score.${k}`), value: view.details!.scores[k] }))} />
            </Panel>
          </Appear>
          {view.details.elementInfluence || view.details.insight ? (
            <Appear index={2}>
              <Panel tone="accent">
                <AppText variant="eyebrow">{bt('moonCompatibility.emotionalInsight')}</AppText>
                {view.details.elementInfluence ? <AppText variant="bodyStrong">{view.details.elementInfluence}</AppText> : null}
                {view.details.insight ? <AppText>{view.details.insight}</AppText> : null}
              </Panel>
            </Appear>
          ) : null}
        </>
      ) : (
        <Appear index={1}>
          <Locked
            title={bt('moonCompatibility.premium.unlock')}
            features={['moonCompatibility.premium.feature1', 'moonCompatibility.premium.feature2', 'moonCompatibility.premium.feature3'].map((k) => bt(k)).filter(Boolean)}
          />
        </Appear>
      )}
    </Animate>
  );
}

function PairLine({ a: first, b: second, moon: isMoon, bt, nameOf }: { a: string; b: string; moon?: boolean; bt: BundleText; nameOf: (key: string) => string }) {
  const label = isMoon ? bt('combinedCompatibility.moonSign') : bt('combinedCompatibility.sunSign');
  return (
    <AppText variant="small" muted center>
      {label}: {nameOf(first)} & {nameOf(second)}
    </AppText>
  );
}


const useStyles = makeStyles(() => ({
  layout: { gap: space.xl },
  layoutWide: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xxl },
  col: { flex: 1 },
  pickCol: { gap: space.lg },
  resultCol: { gap: space.lg },
  result: { gap: space.lg },
  tipHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  actions: { gap: space.sm },
}));
