import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { api, isApiError, type ApiErrorCode } from '@/api';
import type { CompatAnalysis, CompatAnalysisPerson } from '@/api/compatTypes';
import { useBundleText, useCompatBundle } from '@/features/compat/hooks';
import { emptyPerson, personFrom, PersonFields, type PersonDraft } from '@/features/compat/PersonFields';
import { ScoreBars, ScoreHeadline } from '@/features/compat/ScoreBlock';
import { compatPdfHtml } from '@/features/compat/pdf';
import { CompatShareCard } from '@/features/compat/ShareCard';
import { Locked } from '@/features/premium/Locked';
import { PdfActions } from '@/features/share/PdfActions';
import { ShareActions, useShareLink } from '@/features/share/ShareActions';
import { useShareImage } from '@/features/share/ShareFrame';
import { siteUrl } from '@/i18n/links';
import { isSign, SIGN_GLYPHS } from '@/lib/astro';
import { CHINESE_EMOJI, isChineseSign } from '@/lib/chinese';
import { compatSharePayload, isoFromParts, normalizeTime } from '@/lib/compat';
import { haptics } from '@/lib/haptics';
import { useAuth } from '@/state/auth';
import { useBirth } from '@/state/birth';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { ScoreBar } from '@/ui/Score';
import { Screen } from '@/ui/Screen';
import { PageTitle } from '@/ui/SectionHeader';
import { SkeletonCard } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

type BundleText = (key: string, params?: Record<string, string | number>) => string;
type Errors = { p1Date?: boolean; p1Time?: boolean; p2Date?: boolean; p2Time?: boolean };

/**
 * The East-West analysis (the website's quiz): two people's dates of birth → western sun and
 * moon signs and Chinese animals, each layer scored, a combined score, premium synthesis; save
 * to the account and share as a picture.
 */
export default function CompatAnalysisScreen() {
  const params = useLocalSearchParams<{ p1n?: string; p1d?: string; p1t?: string; p2n?: string; p2d?: string; p2t?: string; auto?: string }>();
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const { status, user } = useAuth();
  const { birth } = useBirth();
  const bundle = useCompatBundle();
  const bt = useBundleText(bundle.data);
  const share = useShareImage();
  const links = useShareLink();

  const [p1, setP1] = useState<PersonDraft>(() =>
    params.p1d ? personFrom(params.p1n, params.p1d, params.p1t) : personFrom(user?.displayName ?? '', birth.date, birth.time),
  );
  const [p2, setP2] = useState<PersonDraft>(() => (params.p2d ? personFrom(params.p2n, params.p2d, params.p2t) : emptyPerson));
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<ApiErrorCode | null>(null);
  const [result, setResult] = useState<CompatAnalysis | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  // Id of the saved analysis: the public link is made from it (website EastWestQuiz savedId).
  const [savedId, setSavedId] = useState<string | null>(null);

  const calculate = async (first = p1, second = p2) => {
    const d1 = isoFromParts(first.day, first.month, first.year);
    const d2 = isoFromParts(second.day, second.month, second.year);
    const t1 = normalizeTime(first.time);
    const t2 = normalizeTime(second.time);
    const next: Errors = { p1Date: !d1, p2Date: !d2, p1Time: t1 === undefined, p2Time: t2 === undefined };
    setErrors(next);
    if (!d1 || !d2 || t1 === undefined || t2 === undefined) {
      haptics.warning();
      return;
    }
    setBusy(true);
    setFailure(null);
    try {
      const res = await api.compatAnalysis({
        lang,
        person1: { name: first.name.trim() || null, birthDate: d1, birthTime: t1 },
        person2: { name: second.name.trim() || null, birthDate: d2, birthTime: t2 },
      });
      haptics.success();
      setSaveState('idle');
      setSavedId(null);
      setResult(res);
    } catch (e) {
      haptics.error();
      setFailure(isApiError(e) ? e.code : 'unknown');
    } finally {
      setBusy(false);
    }
  };

  // Opened from a saved analysis: compute it again at once.
  const autoRan = useRef(false);
  useEffect(() => {
    if (params.auto === '1' && !autoRan.current && params.p1d && params.p2d) {
      autoRan.current = true;
      void calculate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.auto]);

  /** Saves the result to the account; the id, or null when saving failed. */
  const save = async (): Promise<string | null> => {
    if (!result) return null;
    if (savedId) return savedId;
    setSaveState('saving');
    try {
      const { id } = await api.compatSave(result.save);
      haptics.success();
      setSavedId(id);
      setSaveState('saved');
      return id;
    } catch {
      haptics.error();
      setSaveState('error');
      return null;
    }
  };

  const title = bt('combinedCompatibility.pageTitle') || t('compat.title');
  const fieldLabels = {
    name: bt('combinedCompatibility.nameLabel'),
    namePlaceholder: bt('combinedCompatibility.namePlaceholder'),
    date: bt('combinedCompatibility.birthDateLabel'),
    time: `${bt('combinedCompatibility.birthTimeLabel')} (${bt('zodiacQuiz.optional')})`,
    timeHint: bt('combinedCompatibility.birthTimeHint'),
  };
  const url = siteUrl(lang, 'combinedCompatibility');
  const personName = (p: CompatAnalysisPerson, fallback: string) => p.name || fallback;
  const payloadFor = (r: CompatAnalysis, shareUrl: string) =>
    compatSharePayload({
      title,
      first: personName(r.person1, bt('combinedCompatibility.person1')),
      second: personName(r.person2, bt('combinedCompatibility.person2')),
      score: r.combinedScore,
      url: shareUrl,
    });

  /** The analysis as a PDF (the website's East-West PDF): people, the three layers, the combined score, the premium synthesis. */
  const pdfHtml = (r: CompatAnalysis) => {
    const sub = (scores: Record<string, number>, keys: readonly string[], prefix: string) =>
      keys.filter((k) => typeof scores[k] === 'number').map((k) => ({ label: bt(`${prefix}.${k}`), value: scores[k] }));
    const person = (p: CompatAnalysisPerson, fallback: string) =>
      `${personName(p, fallback)}: ☉ ${p.sun.name} · ☽ ${p.moon ? `${p.moon.name}${p.moon.exact ? '' : ' ~'}` : '–'} · ${p.chinese.name}`;
    return compatPdfHtml({
      lang,
      t,
      title,
      subtitle: t('extras.pdf.compatTitle'),
      people: [person(r.person1, bt('combinedCompatibility.person1')), person(r.person2, bt('combinedCompatibility.person2'))],
      overall: { label: bt('combinedCompatibility.overallScore'), value: r.combinedScore, dynamics: r.western.dynamicsLabel },
      scores: [
        { label: bt('combinedCompatibility.westernComparison'), items: [{ label: bt('zodiacComparison.overallCompatibility'), value: r.western.scores.overall ?? 0 }, ...sub(r.western.scores, ['love', 'communication', 'trust', 'values'], 'zodiac.compatibility.score')] },
        ...(r.moon ? [{ label: bt('combinedCompatibility.moonSigns'), items: [{ label: bt('moonCompatibility.overallScore'), value: r.moon.scores.overall ?? 0 }] }] : []),
        {
          label: bt('combinedCompatibility.chineseComparison'),
          items: [{ label: bt('chineseComparison.overallCompatibility'), value: r.chinese.scores.overall ?? 0 }, ...sub(r.chinese.scores, ['love', 'friendship', 'business', 'communication'], 'chineseZodiac.compatibility.score')],
        },
      ],
      texts: [
        { label: bt('combinedCompatibility.moonSigns'), text: r.moon ? r.moon.dynamicsLabel : bt('moonCompatibility.needBothMoons') },
        { label: bt('combinedCompatibility.chineseComparison'), text: [r.chinese.dynamicsLabel, r.chinese.trineGroup ? bt('combinedCompatibility.trineBonus') : ''].filter(Boolean).join(' · ') },
        ...(r.insights
          ? [
              { label: r.insights.title, text: r.insights.synthesis },
              { label: r.insights.strengthsTitle, text: r.insights.strength },
              { label: r.insights.challengesTitle, text: r.insights.challenge },
            ]
          : []),
      ],
    });
  };

  if (bundle.status === 'loading') {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title }} />
        <SkeletonCard lines={6} />
      </Screen>
    );
  }

  return (
    <Screen underHeader wide>
      <Stack.Screen options={{ title }} />
      {!result ? (
        <>
          <PageTitle eyebrow={bt('combinedCompatibility.subtitle')} title={title} lead={bt('combinedCompatibility.pageDescription')} />
          <View style={[styles.people, tablet && styles.peopleWide]}>
            {(
              [
                [p1, setP1, bt('combinedCompatibility.person1'), errors.p1Date, errors.p1Time],
                [p2, setP2, bt('combinedCompatibility.person2'), errors.p2Date, errors.p2Time],
              ] as const
            ).map(([value, set, label, dateError, timeError], i) => (
              <Appear key={i} index={i} style={tablet ? styles.flex : undefined}>
                <Panel>
                  <View style={styles.personHead}>
                    <View style={styles.badgeNum}>
                      <AppText variant="smallStrong" accent>
                        {i + 1}
                      </AppText>
                    </View>
                    <AppText variant="heading">{label}</AppText>
                  </View>
                  <PersonFields
                    value={value}
                    onChange={set}
                    labels={fieldLabels}
                    dateError={dateError ? t('compat.dateInvalid') : null}
                    timeError={timeError ? t('compat.timeInvalid') : null}
                  />
                </Panel>
              </Appear>
            ))}
          </View>
          {failure ? <Notice tone="error" text={t(`errors.${failure}`)} /> : null}
          <Button icon="sparkles" label={bt('combinedCompatibility.calculate')} busy={busy} onPress={() => void calculate()} />
          <View style={styles.info}>
            {(['western', 'moon', 'chinese'] as const).map((k) => (
              <Panel key={k} tone="sunken" dense style={tablet ? styles.flex : undefined}>
                <AppText variant="smallStrong">{bt(`combinedCompatibility.info.${k}.title`)}</AppText>
                <AppText variant="small" muted>
                  {bt(`combinedCompatibility.info.${k}.description`)}
                </AppText>
              </Panel>
            ))}
          </View>
        </>
      ) : (
        <Result
          result={result}
          bt={bt}
          personName={personName}
          tablet={tablet}
          actions={
            <View style={styles.actions}>
              {status === 'signedIn' ? (
                saveState === 'saved' ? (
                  <Notice tone="success" text={bt('eastWest.saved')} />
                ) : (
                  <>
                    {saveState === 'error' ? <Notice tone="error" text={bt('eastWest.saveError')} /> : null}
                    <Button icon="bookmark-outline" label={bt('eastWest.save')} busy={saveState === 'saving'} onPress={() => void save()} />
                  </>
                )
              ) : (
                <Button kind="secondary" icon="person-circle-outline" label={bt('eastWest.loginToSave')} onPress={() => router.push('/account')} />
              )}
              <ShareActions
                links={links}
                link={
                  status === 'signedIn'
                    ? {
                        // A link needs the saved analysis: saved first when it is not yet.
                        request: async () => {
                          const id = await save();
                          return id ? { kind: 'compatibility', id, lang } : null;
                        },
                        payload: (shareUrl) => payloadFor(result, shareUrl),
                      }
                    : null
                }
                hint={saveState === 'saved' ? null : t('sharing.saveFirst')}
                image={{ onPress: () => void share.share(payloadFor(result, url)), busy: share.busy }}
              />
              <PdfActions title={title} html={() => pdfHtml(result)} />
              {status === 'signedIn' ? <Button kind="ghost" icon="bookmarks-outline" label={t('compat.savedTitle')} onPress={() => router.push('/compat/saved')} /> : null}
              <Button
                kind="ghost"
                icon="refresh"
                label={bt('combinedCompatibility.newAnalysis')}
                onPress={() => {
                  setResult(null);
                  setSavedId(null);
                  setP2(emptyPerson);
                }}
              />
              <AppText variant="caption" center>
                {bt('eastWest.shareDisclaimer')}
              </AppText>
              <CompatShareCard
                frameRef={share.ref}
                url={url}
                title={title}
                left={{ symbol: SIGN_GLYPHS[isSign(result.person1.sun.sign) ? result.person1.sun.sign : 'aries'], name: personName(result.person1, result.person1.sun.name) }}
                right={{ symbol: SIGN_GLYPHS[isSign(result.person2.sun.sign) ? result.person2.sun.sign : 'aries'], name: personName(result.person2, result.person2.sun.name) }}
                score={result.combinedScore}
                dynamics={result.western.dynamicsLabel}
              />
            </View>
          }
        />
      )}
    </Screen>
  );
}

function Result({
  result,
  bt,
  personName,
  tablet,
  actions,
}: {
  result: CompatAnalysis;
  bt: BundleText;
  personName: (p: CompatAnalysisPerson, fallback: string) => string;
  tablet: boolean;
  actions: ReactNode;
}) {
  const styles = useStyles();
  const approximate = [result.person1, result.person2].some((p) => p.moon && !p.moon.exact);
  const nearBoundary = [result.person1, result.person2].some((p) => p.moon?.nearBoundary);
  const sub = (scores: Record<string, number>, keys: readonly string[], prefix: string) =>
    keys.filter((k) => typeof scores[k] === 'number').map((k) => ({ label: bt(`${prefix}.${k}`), value: scores[k] }));
  return (
    <View style={styles.result}>
      <Appear>
        <Panel tone="feature" elevated>
          <ScoreHeadline score={result.combinedScore} label={bt('combinedCompatibility.overallScore')} dynamics={result.western.dynamicsLabel} />
          <View style={styles.pair}>
            <PersonCard p={result.person1} name={personName(result.person1, bt('combinedCompatibility.person1'))} bt={bt} />
            <AppText style={styles.amp} importantForAccessibility="no">
              &
            </AppText>
            <PersonCard p={result.person2} name={personName(result.person2, bt('combinedCompatibility.person2'))} bt={bt} />
          </View>
        </Panel>
      </Appear>
      {approximate || nearBoundary ? (
        <Notice text={[approximate ? bt('combinedCompatibility.moonApproximate') : '', nearBoundary ? bt('moonCompatibility.boundaryWarning') : ''].filter(Boolean).join(' ')} />
      ) : null}
      <View style={[styles.sections, tablet && styles.sectionsWide]}>
        <Appear index={1} style={tablet ? styles.flex : undefined}>
          <Panel>
            <SectionTitle icon="sunny-outline" title={bt('combinedCompatibility.westernComparison')} />
            <ScoreBar label={bt('zodiacComparison.overallCompatibility')} value={result.western.scores.overall ?? 0} />
            <Badge label={result.western.dynamicsLabel} tone="free" />
            <ScoreBars items={sub(result.western.scores, ['love', 'communication', 'trust', 'values'], 'zodiac.compatibility.score')} />
          </Panel>
        </Appear>
        <Appear index={2} style={tablet ? styles.flex : undefined}>
          <Panel>
            <SectionTitle icon="moon-outline" title={bt('combinedCompatibility.moonSigns')} />
            {result.moon ? (
              <>
                <ScoreBar label={bt('moonCompatibility.overallScore')} value={result.moon.scores.overall ?? 0} />
                <Badge label={result.moon.dynamicsLabel} tone="free" />
              </>
            ) : (
              <AppText variant="small" muted>
                {bt('moonCompatibility.needBothMoons')}
              </AppText>
            )}
          </Panel>
        </Appear>
        <Appear index={3} style={tablet ? styles.flex : undefined}>
          <Panel>
            <SectionTitle icon="paw-outline" title={bt('combinedCompatibility.chineseComparison')} />
            <ScoreBar label={bt('chineseComparison.overallCompatibility')} value={result.chinese.scores.overall ?? 0} />
            <View style={styles.badges}>
              <Badge label={result.chinese.dynamicsLabel} tone="free" />
              {result.chinese.trineGroup ? <Badge label={bt('combinedCompatibility.trineBonus')} tone="success" icon="triangle-outline" /> : null}
            </View>
            <ScoreBars items={sub(result.chinese.scores, ['love', 'friendship', 'business', 'communication'], 'chineseZodiac.compatibility.score')} />
          </Panel>
        </Appear>
      </View>
      <Appear index={4}>
        {result.insights ? (
          <Panel tone="accent">
            <SectionTitle icon="sparkles" title={result.insights.title} />
            <AppText>{result.insights.synthesis}</AppText>
            <View style={styles.insight}>
              <AppText variant="smallStrong" accent>
                {result.insights.strengthsTitle}
              </AppText>
              <AppText>{result.insights.strength}</AppText>
            </View>
            <View style={styles.insight}>
              <AppText variant="smallStrong" accent>
                {result.insights.challengesTitle}
              </AppText>
              <AppText>{result.insights.challenge}</AppText>
            </View>
          </Panel>
        ) : (
          <Locked title={bt('combinedCompatibility.premiumInsights')} text={bt('combinedCompatibility.premiumTeaser')} cta={bt('combinedCompatibility.unlockPremium') || undefined} />
        )}
      </Appear>
      <Appear index={5}>
        <Panel dense>
          <AppText variant="eyebrow">{bt('combinedCompatibility.exploreMore')}</AppText>
          <View style={styles.explore}>
            <Button
              kind="ghost"
              small
              compact
              icon="sunny-outline"
              label={bt('combinedCompatibility.westernComparison')}
              onPress={() => router.push(`/compat/western?a=${result.person1.sun.sign}&b=${result.person2.sun.sign}` as Href)}
            />
            {result.person1.moon && result.person2.moon ? (
              <Button
                kind="ghost"
                small
                compact
                icon="moon-outline"
                label={bt('combinedCompatibility.moonSigns')}
                onPress={() => router.push(`/compat/western?mode=moon&a=${result.person1.moon!.sign}&b=${result.person2.moon!.sign}` as Href)}
              />
            ) : null}
            <Button
              kind="ghost"
              small
              compact
              icon="paw-outline"
              label={bt('combinedCompatibility.chineseComparison')}
              onPress={() => router.push(`/compat/chinese?a=${result.person1.chinese.sign}&b=${result.person2.chinese.sign}` as Href)}
            />
          </View>
        </Panel>
      </Appear>
      {actions}
    </View>
  );
}

function SectionTitle({ icon, title }: { icon: 'sunny-outline' | 'moon-outline' | 'paw-outline' | 'sparkles'; title: string }) {
  const styles = useStyles();
  return (
    <View style={styles.sectionTitle}>
      <Icon name={icon} size={18} />
      <AppText variant="subheading" style={styles.flex}>
        {title}
      </AppText>
    </View>
  );
}

function PersonCard({ p, name, bt }: { p: CompatAnalysisPerson; name: string; bt: BundleText }) {
  const styles = useStyles();
  const sunGlyph = isSign(p.sun.sign) ? SIGN_GLYPHS[p.sun.sign] : '✦';
  const moonText = p.moon ? `${p.moon.name}${p.moon.exact ? '' : ' ~'}` : '–';
  const animal = isChineseSign(p.chinese.sign) ? CHINESE_EMOJI[p.chinese.sign] : '';
  return (
    <View
      style={styles.person}
      accessible
      accessibilityLabel={`${name}. ${bt('combinedCompatibility.sunSign')}: ${p.sun.name}. ${bt('combinedCompatibility.moonSign')}: ${p.moon?.name ?? '–'}. ${bt('combinedCompatibility.chineseSign')}: ${p.chinese.name}`}
    >
      <AppText style={styles.glyph}>{sunGlyph}</AppText>
      <AppText variant="bodyStrong" center numberOfLines={2}>
        {name}
      </AppText>
      <AppText variant="caption" center>
        ☉ {p.sun.name}
      </AppText>
      <AppText variant="caption" center>
        ☽ {moonText}
      </AppText>
      <AppText variant="caption" center>
        {animal} {p.chinese.name}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  people: { gap: space.lg },
  peopleWide: { flexDirection: 'row', alignItems: 'flex-start' },
  flex: { flex: 1 },
  personHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  badgeNum: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: c.lineStrong, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  info: { gap: space.sm },
  result: { gap: space.lg },
  pair: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  amp: { fontSize: 26, color: c.inkMuted },
  person: { flex: 1, alignItems: 'center', gap: 2 },
  glyph: { fontSize: 34, lineHeight: 40, color: c.accent },
  sections: { gap: space.lg },
  sectionsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  insight: { gap: 2 },
  explore: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  actions: { gap: space.sm },
}));
