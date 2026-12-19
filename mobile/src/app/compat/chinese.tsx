import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import type { ChinesePair, CompatBundle } from '@/api/compatTypes';
import { useBundleText, useCompatBundle } from '@/features/compat/hooks';
import { PairPicker, type PickOption } from '@/features/compat/PairPicker';
import { ScoreBars, ScoreHeadline } from '@/features/compat/ScoreBlock';
import { compatPdfHtml } from '@/features/compat/pdf';
import { CompatShareCard } from '@/features/compat/ShareCard';
import { Locked, usePremium } from '@/features/premium/Locked';
import { PdfActions } from '@/features/share/PdfActions';
import { useShareImage } from '@/features/share/ShareFrame';
import { siteUrl } from '@/i18n/links';
import { animalOfYear, CHINESE_EMOJI, isChineseSign } from '@/lib/chinese';
import { compatSharePayload, findChinese } from '@/lib/compat';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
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

type Mode = 'signs' | 'years';
type BundleText = (key: string, params?: Record<string, string | number>) => string;

/** Two Chinese animals (ordered: person 1 first, as on the website), or two birth years. */
export default function ChineseCompat() {
  const params = useLocalSearchParams<{ a?: string; b?: string }>();
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const { premium } = usePremium();
  const bundle = useCompatBundle();
  const bt = useBundleText(bundle.data);
  const share = useShareImage();
  const [mode, setMode] = useState<Mode>('signs');
  const [a, setA] = useState<string | null>(isChineseSign(params.a) ? params.a : null);
  const [b, setB] = useState<string | null>(isChineseSign(params.b) ? params.b : null);
  const [years, setYears] = useState({ one: '', two: '' });
  const [yearError, setYearError] = useState(false);

  const options: PickOption[] = useMemo(
    () => (bundle.data?.chinese ?? []).map((s) => ({ key: s.key, name: s.name, symbol: isChineseSign(s.key) ? CHINESE_EMOJI[s.key] : '✦' })),
    [bundle.data],
  );
  const nameOf = (key: string) => options.find((o) => o.key === key)?.name ?? key;
  const title = bt('chineseComparison.title') || t('compat.chinese.compare');
  const url = siteUrl(lang, 'chineseZodiacComparison');

  const fromYears = () => {
    const now = new Date().getFullYear();
    const y1 = Number.parseInt(years.one, 10);
    const y2 = Number.parseInt(years.two, 10);
    const ok = (y: number) => Number.isInteger(y) && y >= 1900 && y <= now;
    if (!ok(y1) || !ok(y2)) {
      setYearError(true);
      return;
    }
    setYearError(false);
    setA(animalOfYear(y1));
    setB(animalOfYear(y2));
  };

  return (
    <Screen underHeader wide>
      <Stack.Screen options={{ title }} />
      <RemoteView state={bundle} skeleton={<SkeletonCard lines={6} />}>
        {(data) => {
          const pair = a && b ? findChinese(data, a, b) : null;
          return (
            <View style={[styles.layout, tablet && styles.layoutWide]}>
              <View style={[styles.col, tablet && styles.flex]}>
                <PageTitle title={title} lead={bt('chineseComparison.subtitle')} />
                <Segmented
                  label={title}
                  value={mode}
                  onChange={setMode}
                  options={[
                    { value: 'signs', label: bt('chineseComparison.tabs.selectSigns') },
                    { value: 'years', label: bt('chineseComparison.tabs.birthYearQuiz') },
                  ]}
                />
                {mode === 'signs' ? (
                  <PairPicker
                    options={options}
                    a={a}
                    b={b}
                    onChange={(na, nb) => {
                      setA(na);
                      setB(nb);
                    }}
                    labels={{ first: bt('chineseComparison.firstSign'), second: bt('chineseComparison.secondSign'), select: bt('chineseComparison.selectSign') }}
                  />
                ) : (
                  <Panel>
                    <AppText muted>{bt('chineseQuiz.intro')}</AppText>
                    <View style={styles.years}>
                      <View style={styles.flex}>
                        <Field
                          label={`${bt('chineseQuiz.person1.title')} · ${bt('chineseQuiz.birthYearLabel')}`}
                          placeholder={bt('chineseQuiz.birthYearPlaceholder')}
                          value={years.one}
                          onChangeText={(v) => setYears((y) => ({ ...y, one: v.replace(/\D/g, '').slice(0, 4) }))}
                          keyboardType="number-pad"
                          maxLength={4}
                        />
                      </View>
                      <View style={styles.flex}>
                        <Field
                          label={`${bt('chineseQuiz.person2.title')} · ${bt('chineseQuiz.birthYearLabel')}`}
                          placeholder={bt('chineseQuiz.birthYearPlaceholder')}
                          value={years.two}
                          onChangeText={(v) => setYears((y) => ({ ...y, two: v.replace(/\D/g, '').slice(0, 4) }))}
                          keyboardType="number-pad"
                          maxLength={4}
                        />
                      </View>
                    </View>
                    <AppText variant="caption">{yearError ? t('compat.yearInvalid') : bt('chineseQuiz.birthYearHint')}</AppText>
                    <Button label={bt('chineseQuiz.calculateButton')} onPress={fromYears} disabled={!years.one || !years.two} />
                  </Panel>
                )}
              </View>
              <View style={[styles.col, tablet && styles.flex]}>
                {pair && a && b ? (
                  <>
                    <PairResult key={`${a}-${b}`} data={data} pair={pair} premium={premium} bt={bt} nameOf={nameOf} />
                    <Button
                      kind="secondary"
                      icon="share-outline"
                      label={t('ui.share')}
                      busy={share.busy}
                      onPress={() => share.share(compatSharePayload({ title, first: nameOf(a), second: nameOf(b), score: pair.scores.overall, url }))}
                    />
                    <PdfActions
                      title={title}
                      html={() => {
                        const element = (key: string) => {
                          const el = data.chinese.find((s) => s.key === key)?.element;
                          return el ? ` · ${bt('chineseComparison.element')}: ${bt(`chineseElement.${el}`)}` : '';
                        };
                        return compatPdfHtml({
                          lang,
                          t,
                          title,
                          people: [pair.a, pair.b].map((key) => `${nameOf(key)}${element(key)}`),
                          overall: { label: bt('chineseComparison.overallCompatibility'), value: pair.scores.overall, dynamics: bt(`chineseZodiac.compatibility.dynamics.${pair.dynamics}`) },
                          scores: premium
                            ? [{ label: bt('chineseComparison.detailedAnalysis'), items: (['love', 'friendship', 'business', 'communication'] as const).map((k) => ({ label: bt(`chineseZodiac.compatibility.score.${k}`), value: pair.scores[k] })) }]
                            : [],
                          texts: pair.trineGroup ? [{ text: bt('chineseZodiac.compatibility.trineBonus') }] : [],
                        });
                      }}
                    />
                    <Button kind="ghost" icon="book-outline" label={t('compat.chinese.title')} onPress={() => router.push(`/chinese/${a}` as Href)} />
                    <CompatShareCard
                      frameRef={share.ref}
                      url={url}
                      title={title}
                      left={{ symbol: isChineseSign(a) ? CHINESE_EMOJI[a] : '✦', name: nameOf(a) }}
                      right={{ symbol: isChineseSign(b) ? CHINESE_EMOJI[b] : '✦', name: nameOf(b) }}
                      score={pair.scores.overall}
                      dynamics={bt(`chineseZodiac.compatibility.dynamics.${pair.dynamics}`)}
                    />
                  </>
                ) : (
                  <EmptyState icon="paw-outline" title={title} text={bt('chineseComparison.emptyState')} />
                )}
              </View>
            </View>
          );
        }}
      </RemoteView>
    </Screen>
  );
}

function PairResult({ data, pair, premium, bt, nameOf }: { data: CompatBundle; pair: ChinesePair; premium: boolean; bt: BundleText; nameOf: (key: string) => string }) {
  const styles = useStyles();
  const element = (key: string) => {
    const el = data.chinese.find((s) => s.key === key)?.element;
    return el ? bt(`chineseElement.${el}`) : '';
  };
  return (
    <Animate style={styles.col}>
      <Appear>
        <Panel tone="feature" elevated>
          <ScoreHeadline
            score={pair.scores.overall}
            label={bt('chineseComparison.overallCompatibility')}
            dynamics={bt(`chineseZodiac.compatibility.dynamics.${pair.dynamics}`)}
            extra={pair.trineGroup ? bt('chineseComparison.trineBonus') : undefined}
          />
          <View style={styles.people}>
            {[pair.a, pair.b].map((key, i) => (
              <View key={`${key}-${i}`} style={styles.person}>
                <AppText style={styles.emoji} importantForAccessibility="no">
                  {isChineseSign(key) ? CHINESE_EMOJI[key] : '✦'}
                </AppText>
                <AppText variant="bodyStrong" center>
                  {nameOf(key)}
                </AppText>
                <AppText variant="caption" center>
                  {bt('chineseComparison.element')}: {element(key)}
                </AppText>
              </View>
            ))}
          </View>
          {pair.trineGroup ? (
            <AppText variant="small" center accent>
              {bt('chineseZodiac.compatibility.trineBonus')}
            </AppText>
          ) : null}
        </Panel>
      </Appear>
      <Appear index={1}>
        {premium ? (
          <Panel>
            <AppText variant="eyebrow">{bt('chineseComparison.detailedAnalysis')}</AppText>
            <ScoreBars
              items={(['love', 'friendship', 'business', 'communication'] as const).map((k) => ({ label: bt(`chineseZodiac.compatibility.score.${k}`), value: pair.scores[k] }))}
            />
          </Panel>
        ) : (
          <Locked
            title={bt('chineseZodiac.compatibility.premium.title')}
            text={bt('chineseComparison.premium.description')}
            features={['feature1', 'feature2', 'feature3'].map((k) => bt(`chineseZodiac.compatibility.premium.${k}`)).filter(Boolean)}
          />
        )}
      </Appear>
    </Animate>
  );
}

const useStyles = makeStyles(() => ({
  layout: { gap: space.xl },
  layoutWide: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xxl },
  col: { gap: space.lg },
  flex: { flex: 1 },
  years: { flexDirection: 'row', gap: space.md, flexWrap: 'wrap' },
  people: { flexDirection: 'row', gap: space.md },
  person: { flex: 1, alignItems: 'center', gap: 2 },
  emoji: { fontSize: 38, lineHeight: 46 },
}));
