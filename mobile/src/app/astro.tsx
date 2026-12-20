import { router, Stack, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { api } from '@/api';
import type { AstroChartAnalysis } from '@/api/personalTypes';
import type { ShareLinkRequest } from '@/api/shareTypes';
import { astroProfilePdfHtml } from '@/features/astroProfile/pdf';
import { DYNAMIC_SCORE, elementDistribution, profileSigns, sortedElements, sunMoonDynamic, astroSharePayload, type ProfileSigns, type SignOrigin } from '@/features/astroProfile/calc';
import { ZodiacWheel } from '@/features/astroProfile/ZodiacWheel';
import { personalErrorKey } from '@/features/personal/hub';
import { useAccountSettings } from '@/features/personal/hooks';
import { Section } from '@/features/personal/views';
import { Locked, usePremium } from '@/features/premium/Locked';
import { PdfActions } from '@/features/share/PdfActions';
import { chooseShare, ShareActions, useShareLink, type ShareLinkSpec } from '@/features/share/ShareActions';
import { ShareFrame, useShareImage } from '@/features/share/ShareFrame';
import { siteUrl } from '@/i18n/links';
import type { StringKey } from '@/i18n/types';
import { haptics } from '@/lib/haptics';
import { SIGN_GLYPHS, signElement, type Sign } from '@/lib/astro';
import { useRemote } from '@/lib/remote';
import { useAuth } from '@/state/auth';
import { useBirth } from '@/state/birth';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button, IconButton } from '@/ui/Button';
import { useDialog } from '@/ui/Dialog';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { ScoreBar, ScoreRing } from '@/ui/Score';
import { SectionHeader } from '@/ui/SectionHeader';
import { EmptyState, SkeletonCard } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { darkPalette, fonts, radius, space } from '@/ui/theme';

const w = (key: string) => `forYou.web.${key}` as StringKey;

/** The birth data screen in its manual mode (signs chosen by hand). */
const MANUAL_HREF = '/profile/birth?mode=manual' as Href;

/**
 * The astro profile (website /astro-profile): sun, moon and rising sign, the elemental balance,
 * the sun–moon synergy, the premium AI personality analysis, and sharing as an image.
 */
export default function AstroProfile() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { status } = useAuth();
  const { birth, chosen } = useBirth();
  const settings = useAccountSettings();
  const { tablet } = useLayout();
  const share = useShareImage();
  const links = useShareLink();
  const dialog = useDialog();
  // Set by the premium analysis once one is stored: only then the website can make a public link.
  const [linkRequest, setLinkRequest] = useState<ShareLinkRequest | null>(null);
  const account = status === 'signedIn' ? (settings.data?.effectiveSigns ?? null) : null;
  const signs = profileSigns(account, birth, chosen);
  const name = (s: Sign | null) => (s ? t(`signNames.${s}`) : '–');
  const url = siteUrl(lang, 'astroProfile');

  const payload = (shareUrl: string) =>
    astroSharePayload({
      title: t('forYou.astro.shareTitle'),
      line: t('forYou.astro.shareLine', { sun: name(signs.sun), moon: name(signs.moon) }),
      rising: signs.rising ? t('forYou.astro.shareRising', { rising: name(signs.rising) }) : null,
      url: shareUrl,
    });
  const doShare = () => {
    if (!signs.sun || !signs.moon) return;
    void share.share(payload(url));
  };
  // The public link of the stored analysis (website astroChart.share): the sheet gets its URL.
  const link: ShareLinkSpec | null =
    linkRequest && signs.sun && signs.moon ? { request: async () => linkRequest, payload } : null;

  const title = t(w('astroProfile.title'));
  return (
    <Screen underHeader wide onRefresh={status === 'signedIn' ? settings.reload : undefined} refreshing={false}>
      <Stack.Screen
        options={{
          title,
          headerRight:
            signs.sun && signs.moon
              ? () => (
                  <IconButton
                    icon="share-outline"
                    label={t('ui.share')}
                    onPress={() => chooseShare(dialog, t, { link: link ? () => void links.share(link) : null, image: doShare })}
                    disabled={share.busy || links.busy !== null}
                  />
                )
              : undefined,
        }}
      />
      {status === 'signedIn' && settings.status === 'loading' ? (
        <SkeletonCard lines={2} />
      ) : !signs.sun ? (
        <EmptyState
          icon="planet-outline"
          title={title}
          text={t('astroPlus.signs.emptyText')}
          action={t('forYou.addBirth')}
          onAction={() => router.push('/profile/birth')}
          secondary={t('astroPlus.signs.chooseTitle')}
          onSecondary={() => router.push(MANUAL_HREF)}
        />
      ) : (
        <>
          <SignsHero signs={signs} />
          <Appear index={1}>
            <Panel>
              <SectionHeader title={t('astroPlus.wheel.title')} text={t('astroPlus.wheel.text')} />
              <ZodiacWheel sun={signs.sun} moon={signs.moon} rising={signs.rising} />
            </Panel>
          </Appear>
          <View style={[styles.cols, tablet && styles.colsTablet]}>
            <Appear index={1} style={tablet ? styles.col : undefined}>
              <ElementBalance signs={signs} />
            </Appear>
            {signs.moon ? (
              <Appear index={2} style={tablet ? styles.col : undefined}>
                <Synergy sun={signs.sun} moon={signs.moon} />
              </Appear>
            ) : null}
          </View>
          {signs.moon ? <Analysis sun={signs.sun} moon={signs.moon} rising={signs.rising} onLinkable={setLinkRequest} /> : null}
          {signs.moon ? <ShareActions links={links} link={link} image={{ onPress: doShare, busy: share.busy }} /> : null}

          {/* The picture that is shared (always the night palette), kept out of sight. */}
          {signs.moon ? (
            <View style={styles.offscreen} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <ShareFrame frameRef={share.ref} url={url}>
                <AppText style={styles.shareTitle}>{t('forYou.astro.shareTitle')}</AppText>
                <View style={styles.shareRow}>
                  {(
                    [
                      ['sunny', t(w('astroChart.sunSign')), signs.sun],
                      ['moon', t(w('astroChart.moonSign')), signs.moon],
                      ...(signs.rising ? ([['arrow-up-circle', t(w('astroChart.risingSign')), signs.rising]] as const) : []),
                    ] as const
                  ).map(([, label, sign]) => (
                    <View key={label} style={styles.shareSign}>
                      <AppText style={styles.shareGlyph}>{SIGN_GLYPHS[sign]}</AppText>
                      <AppText style={styles.shareName}>{name(sign)}</AppText>
                      <AppText style={styles.shareLabel}>{label}</AppText>
                    </View>
                  ))}
                </View>
                <AppText style={styles.shareDynamic}>{t(w(`astroSynergy.dynamic.${sunMoonDynamic(signs.sun, signs.moon)}`))}</AppText>
              </ShareFrame>
            </View>
          ) : null}
        </>
      )}
      <AppText variant="caption" center>
        {t('disclaimer.text')}
      </AppText>
    </Screen>
  );
}

function SignsHero({ signs }: { signs: ProfileSigns }) {
  const { t } = useSettings();
  const styles = useStyles();
  const { colors } = useTheme();
  const originLabel = (o: SignOrigin | null) => (o === 'chosen' ? t('astroPlus.signs.chosen') : o === 'birth' ? t('astroPlus.signs.fromBirth') : null);
  const tiles: { icon: 'sunny' | 'moon' | 'arrow-up-circle'; label: string; sign: Sign | null; hint?: string; origin: SignOrigin | null }[] = [
    { icon: 'sunny', label: t(w('astroChart.sunSign')), sign: signs.sun, origin: signs.origin.sun },
    { icon: 'moon', label: t(w('astroChart.moonSign')), sign: signs.moon, hint: signs.moonApprox ? t(w('astroProfile.precisionApprox')) : undefined, origin: signs.origin.moon },
    { icon: 'arrow-up-circle', label: t(w('astroChart.risingSign')), sign: signs.rising, origin: signs.origin.rising },
  ];
  return (
    <Appear>
      <Panel tone="feature">
        <View style={styles.tiles}>
          {tiles.map((tile) => (
            <View
              key={tile.icon}
              style={styles.tile}
              accessible
              accessibilityLabel={[`${tile.label}: ${tile.sign ? t(`signNames.${tile.sign}`) : t('forYou.astro.risingMissing')}`, originLabel(tile.origin), tile.hint].filter(Boolean).join(', ')}
            >
              <View style={styles.tileHead}>
                <Icon name={tile.icon} size={14} />
                <AppText variant="caption" numberOfLines={1}>
                  {tile.label}
                </AppText>
              </View>
              {tile.sign ? (
                <>
                  <AppText style={[styles.glyph, { color: colors.chart[signElement(tile.sign)] }]}>{SIGN_GLYPHS[tile.sign]}</AppText>
                  <AppText variant="subheading" center numberOfLines={1} adjustsFontSizeToFit>
                    {t(`signNames.${tile.sign}`)}
                  </AppText>
                  <AppText variant="caption">{t(w(`element.${signElement(tile.sign)}`))}</AppText>
                </>
              ) : (
                <AppText style={[styles.glyph, styles.unknown]}>?</AppText>
              )}
              {tile.origin ? (
                <View style={[styles.origin, tile.origin === 'chosen' && styles.originChosen]}>
                  <Icon name={tile.origin === 'chosen' ? 'hand-left-outline' : 'calendar-outline'} size={11} />
                  <AppText variant="caption" center style={[styles.originText, tile.origin === 'chosen' && styles.originChosenText]} maxFontSizeMultiplier={1.4}>
                    {originLabel(tile.origin)}
                  </AppText>
                </View>
              ) : null}
              {tile.hint ? <Badge label={tile.hint} tone="neutral" /> : null}
            </View>
          ))}
        </View>
        <AppText variant="caption" center>
          {signs.source === 'account'
            ? t('forYou.astro.fromAccount')
            : Object.values(signs.origin).includes('chosen')
              ? t('birth.local')
              : t('forYou.astro.fromDevice')}
        </AppText>
        {!signs.rising ? (
          <>
            <AppText variant="small" muted center>
              {t('forYou.astro.risingMissing')}
            </AppText>
            <Button kind="secondary" small icon="arrow-up-circle-outline" label={t('forYou.astro.calcRising')} onPress={() => router.push('/ascendant')} />
          </>
        ) : null}
        <View style={styles.editRow}>
          <Button kind="ghost" small compact icon="create-outline" label={t('forYou.astro.editBirth')} onPress={() => router.push('/profile/birth')} />
          <Button kind="ghost" small compact icon="hand-left-outline" label={t('astroPlus.signs.edit')} onPress={() => router.push(MANUAL_HREF)} />
        </View>
      </Panel>
    </Appear>
  );
}

function ElementBalance({ signs }: { signs: ProfileSigns }) {
  const { t } = useSettings();
  const styles = useStyles();
  const { colors } = useTheme();
  const sorted = sortedElements(elementDistribution(signs.sun, signs.moon, signs.rising));
  const dominant = sorted[0][0];
  return (
    <Panel style={styles.fill}>
      <SectionHeader title={t(w('elementBalanceTitle'))} />
      <View style={styles.stack} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {sorted
          .filter(([, p]) => p > 0)
          .map(([e, p]) => (
            <View key={e} style={{ width: `${p}%`, backgroundColor: colors.chart[e] }} />
          ))}
      </View>
      {sorted.map(([e, p]) => (
        <ScoreBar key={e} label={t(w(`element.${e}`))} value={p} color={colors.chart[e]} />
      ))}
      <View style={styles.note}>
        <AppText variant="small">{t(w(`elementInterpretation.${dominant}`))}</AppText>
      </View>
    </Panel>
  );
}

function Synergy({ sun, moon }: { sun: Sign; moon: Sign }) {
  const { tablet } = useLayout();
  const { t } = useSettings();
  const styles = useStyles();
  const { colors } = useTheme();
  const dynamic = sunMoonDynamic(sun, moon);
  const score = DYNAMIC_SCORE[dynamic];
  const sunEl = signElement(sun);
  const moonEl = signElement(moon);
  return (
    <Panel style={styles.fill}>
      <SectionHeader title={t(w('astroProfile.compatibility.title'))} text={t(w('astroSynergy.subtitle'))} />
      <View style={styles.synergyHead}>
        <ScoreRing value={score.score} size={96} label={t(w('astroProfile.compatibility.scoreLabel'))} />
        <View style={styles.flex}>
          <AppText variant="caption">{t(w('astroProfile.compatibility.scoreLabel'))}</AppText>
          <AppText variant="subheading" accent>
            {t(w(`astroProfile.compatibility.${score.label}`))}
          </AppText>
          <AppText variant="small" muted>
            {SIGN_GLYPHS[sun]} {t(`signNames.${sun}`)} · {SIGN_GLYPHS[moon]} {t(`signNames.${moon}`)}
          </AppText>
        </View>
      </View>
      <View style={styles.note}>
        <AppText variant="eyebrow">{t(w('astroSynergy.dynamicLabel'))}</AppText>
        <AppText variant="subheading">{t(w(`astroSynergy.dynamic.${dynamic}`))}</AppText>
        <AppText variant="small" muted>
          {t(w(`astroSynergy.dynamicDesc.${dynamic}`))}
        </AppText>
      </View>
      {[
        ['sunny', sunEl],
        ['moon', moonEl],
      ].map(([icon, el]) => (
        <View key={icon} style={styles.influence}>
          <Icon name={icon as 'sunny'} size={16} color={colors.chart[el as 'fire']} />
          <View style={styles.flex}>
            <AppText variant="smallStrong">{t(w(`astroSynergy.element.${el}`))}</AppText>
            <AppText variant="small" muted>
              {t(w(`astroSynergy.elementInfluence.${el}`))}
            </AppText>
          </View>
        </View>
      ))}
      <Section label={t(w('astroProfile.compatibility.analysisTitle'))} text={t(w(`astroProfile.compatibility.analysis.${sunEl}_${moonEl}`))} icon="sparkles-outline" />
      <Section label={t(w('astroProfile.compatibility.tarotTip'))} text={t(w(`astroSynergy.tarotInfluence.${dynamic}`))} icon="albums-outline" />
      <View style={styles.trio}>
        {(['strength', 'challenge', 'advice'] as const).map((k) => (
          <View key={k} style={[styles.trioItem, tablet ? styles.trioThird : styles.trioFull]}>
            <AppText variant="caption" center={tablet}>
              {t(w(`astroProfile.compatibility.${k}Label`))}
            </AppText>
            <AppText variant="smallStrong" center={tablet}>
              {t(w(`astroProfile.compatibility.${k}.${dynamic}`))}
            </AppText>
          </View>
        ))}
      </View>
    </Panel>
  );
}

/** The premium AI personality analysis (website astro chart), stored per sign combination. */
function Analysis({ sun, moon, rising, onLinkable }: { sun: Sign; moon: Sign; rising: Sign | null; onLinkable: (request: ShareLinkRequest | null) => void }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { user } = useAuth();
  const { premium } = usePremium();
  const key = premium && user ? `astroChart.${user.id}.${sun}.${moon}.${rising ?? '-'}.${lang}` : null;
  const remote = useRemote<{ analysis: AstroChartAnalysis | null }>(key, () => api.astroChart({ sun, moon, rising, lang }), 60 * 60_000);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<StringKey | null>(null);
  const [generated, setGenerated] = useState<AstroChartAnalysis | null>(null);
  const title = t('forYou.astro.analysisTitle');
  const stored = premium && (generated ?? remote.data?.analysis) ? true : false;
  useEffect(() => {
    onLinkable(stored ? { kind: 'astroChart', sunSign: sun, moonSign: moon, risingSign: rising, lang } : null);
    return () => onLinkable(null);
  }, [stored, sun, moon, rising, lang, onLinkable]);

  if (!premium) {
    return (
      <Appear index={3}>
        <Locked title={t(w('astroChart.title'))} text={t(w('astroChart.unlockDescription'))} features={[t(w('astroChart.personality')), t(w('astroChart.strengths')), t(w('astroChart.relationships')), t(w('astroChart.career'))]} />
      </Appear>
    );
  }
  const analysis = generated ?? remote.data?.analysis ?? null;
  const generate = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await api.astroChartGenerate({ sunSign: sun, moonSign: moon, risingSign: rising ?? '', language: lang });
      setGenerated(res);
      haptics.success();
      remote.reload();
    } catch (e) {
      haptics.error();
      setError(personalErrorKey(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.analysis}>
      <SectionHeader eyebrow={t(w('astroChart.title'))} title={title} text={t(w('astroChart.subtitle'))} />
      {remote.status === 'loading' ? (
        <SkeletonCard lines={4} />
      ) : !analysis ? (
        <Panel tone="feature" style={styles.center}>
          <Icon name="sparkles" size={28} />
          <AppText muted center>
            {t(w('astroChart.generatePrompt'))}
          </AppText>
          <Button icon="sparkles" label={t(w('astroChart.generateAnalysis'))} busy={busy} onPress={generate} />
        </Panel>
      ) : (
        <>
          <Appear index={0}>
            <Panel tone="feature">
              <Section label={t(w('astroChart.personality'))} icon="person-outline">
                {analysis.personalityAnalysis
                  .split(/\n{2,}/)
                  .filter((p) => p.trim())
                  .map((p, i) => (
                    <AppText key={i}>{p.trim()}</AppText>
                  ))}
              </Section>
            </Panel>
          </Appear>
          <Appear index={1}>
            <Panel>
              <Section label={t(w('astroChart.strengths'))} icon="trending-up-outline">
                {analysis.strengths.map((s, i) => (
                  <View key={i} style={styles.item}>
                    <AppText variant="bodyStrong">{s.title}</AppText>
                    <AppText variant="small" muted>
                      {s.description}
                    </AppText>
                  </View>
                ))}
              </Section>
            </Panel>
          </Appear>
          <Appear index={2}>
            <Panel>
              <Section label={t(w('astroChart.shadows'))} icon="contrast-outline">
                {analysis.weaknesses.map((s, i) => (
                  <View key={i} style={styles.item}>
                    <AppText variant="bodyStrong">{s.title}</AppText>
                    <AppText variant="small" muted>
                      {s.description}
                    </AppText>
                    {s.growth ? (
                      <AppText variant="small">
                        <AppText variant="smallStrong" accent>
                          {t(w('astroChart.growthTip'))}{' '}
                        </AppText>
                        {s.growth}
                      </AppText>
                    ) : null}
                  </View>
                ))}
              </Section>
            </Panel>
          </Appear>
          <Appear index={3}>
            <Panel>
              <Section label={t(w('astroChart.relationships'))} text={analysis.relationshipInsights} icon="heart-outline" />
            </Panel>
          </Appear>
          <Appear index={4}>
            <Panel>
              <Section label={t(w('astroChart.career'))} text={analysis.careerGuidance} icon="briefcase-outline" />
            </Panel>
          </Appear>
          <PdfActions title={t('extras.pdf.astroTitle')} html={() => astroProfilePdfHtml({ lang, t, sun, moon, rising, analysis })} />
          <Button kind="ghost" icon="refresh" label={t(w('astroChart.regenerate'))} busy={busy} onPress={generate} />
        </>
      )}
      {error ? <Notice tone="error" text={t(error)} /> : null}
      {remote.error && !analysis && remote.status === 'error' ? <Notice tone="error" text={t(`errors.${remote.error}`)} /> : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  cols: { gap: space.lg },
  colsTablet: { flexDirection: 'row', alignItems: 'stretch' },
  col: { flex: 1 },
  fill: { flexGrow: 1 },
  flex: { flex: 1, gap: 2 },
  tiles: { flexDirection: 'row', gap: space.sm },
  tile: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: space.md, paddingHorizontal: space.xs, borderRadius: radius.control, backgroundColor: c.surfaceSunken, borderWidth: 1, borderColor: c.line },
  tileHead: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  glyph: { fontSize: 38, lineHeight: 46 },
  unknown: { color: c.inkFaint, fontFamily: fonts.display },
  origin: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: space.xs + 2, paddingVertical: 2, borderRadius: radius.pill, borderWidth: 1, borderColor: c.line },
  originChosen: { backgroundColor: c.accentSoft, borderColor: c.lineStrong },
  originText: { flexShrink: 1, fontSize: 11, lineHeight: 14 },
  originChosenText: { color: c.accent },
  editRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm },
  stack: { flexDirection: 'row', height: 12, borderRadius: radius.pill, overflow: 'hidden', backgroundColor: c.surfaceSunken },
  note: { gap: space.xs, padding: space.md, borderRadius: radius.control, backgroundColor: c.surfaceSunken },
  synergyHead: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  influence: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  trio: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  trioThird: { flexBasis: 90 },
  trioFull: { flexBasis: '100%' },
  // Three short phrases side by side on tablets; stacked on phones, where three columns broke words apart.
  trioItem: { flexGrow: 1, gap: 2, padding: space.sm + 2, borderRadius: radius.control, backgroundColor: c.surfaceSunken },
  analysis: { gap: space.lg },
  center: { alignItems: 'center', paddingVertical: space.xl },
  item: { gap: 2 },
  offscreen: { position: 'absolute', left: -2000, top: 0 },
  shareTitle: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: darkPalette.ink, textAlign: 'center' },
  shareRow: { flexDirection: 'row', gap: space.md, justifyContent: 'center' },
  shareSign: { alignItems: 'center', gap: 2, minWidth: 90 },
  shareGlyph: { fontSize: 42, lineHeight: 50, color: darkPalette.accent },
  shareName: { fontFamily: fonts.display, fontSize: 21, lineHeight: 25, color: darkPalette.ink },
  shareLabel: { fontFamily: fonts.body, fontSize: 11, lineHeight: 14, color: darkPalette.inkMuted, letterSpacing: 1 },
  shareDynamic: { fontFamily: fonts.displayItalic, fontSize: 19, lineHeight: 24, color: darkPalette.accent, textAlign: 'center' },
}));
