import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, Stack, type Href } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { api } from '@/api';
import type { RauhnaechteBundle } from '@/api/astroTypes';
import { useTools } from '@/content/tools';
import { Blocks } from '@/features/blocks/Blocks';
import { Faq } from '@/features/lifePath/Faq';
import { WISH_COUNT, wishSheetHtml } from '@/features/rauhnaechte/pdf';
import { PdfActions } from '@/features/share/PdfActions';
import { haptics } from '@/lib/haptics';
import { currentNight, daysUntilStart, drawNightCard, NIGHT_COUNT, parseDrawn, rauhnachtSeason, rauhnaechtePhase, storageKey } from '@/lib/rauhnaechte';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { useDialog } from '@/ui/Dialog';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { PageTitle, SectionHeader } from '@/ui/SectionHeader';
import { EmptyState } from '@/ui/states';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { fonts, radius, space } from '@/ui/theme';

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

/**
 * Rauhnächte (German only, as on the website): twelve nights, one card each from one shared
 * deck, upright, kept on this device for the season; guide, counts, FAQ. Seasonal: open from
 * 24 December to 6 January, a teaser the days before, a calm closed state otherwise.
 */
export default function Rauhnaechte() {
  const { lang, t } = useSettings();
  const tools = useTools();
  const bundle = tools.rauhnaechte;
  const phase = rauhnaechtePhase(new Date());

  if (lang !== 'de' || !bundle) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('profile.rauh.title') }} />
        <EmptyState icon="moon-outline" title={t('profile.rauh.title')} text={t('profile.rauh.onlyGerman')} action={t('profile.rauh.switchLanguage')} onAction={() => router.push('/settings')} />
      </Screen>
    );
  }
  if (phase === 'closed') {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('profile.rauh.title') }} />
        <EmptyState
          icon="moon-outline"
          title={t('profile.rauh.closedTitle')}
          text={t('profile.rauh.closedText')}
          action={t('profile.rauh.yearCard')}
          onAction={() => router.push('/tools/year-card')}
          secondary={bundle.guide.newYear.link}
          onSecondary={() => router.push('/new-year' as Href)}
        />
      </Screen>
    );
  }
  return <Ritual bundle={bundle} open={phase === 'open'} />;
}

function Ritual({ bundle, open }: { bundle: RauhnaechteBundle; open: boolean }) {
  const { settings, update, t, lang } = useSettings();
  const { status, user } = useAuth();
  const { card } = useContent();
  const dialog = useDialog();
  const tools = useTools();
  const styles = useStyles();
  const { tablet } = useLayout();
  const today = new Date();
  const season = rauhnachtSeason(today);
  const tonight = currentNight(today);
  const key = storageKey(season);
  const [drawn, setDrawn] = useState<Record<number, number>>({});
  const [askAge, setAskAge] = useState<number | null>(null);
  const adult = settings.ageConfirmed || (status === 'signedIn' && (user as { ageVerified?: boolean } | null)?.ageVerified === true);

  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((raw) => setDrawn(parseDrawn(raw)))
      .catch(() => undefined);
  }, [key]);

  const save = async (next: Record<number, number>) => {
    setDrawn(next);
    await AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => undefined);
  };

  const draw = async (night: number) => {
    if (!adult) {
      setAskAge(night);
      return;
    }
    const id = drawNightCard(Object.values(drawn));
    if (id === null) return;
    haptics.flip();
    await save({ ...drawn, [night]: id });
  };

  const confirmAge = async () => {
    await update({ ageConfirmed: true });
    if (status === 'signedIn') api.ageVerified().catch(() => undefined);
    const night = askAge;
    setAskAge(null);
    if (night !== null) {
      const id = drawNightCard(Object.values(drawn));
      if (id !== null) {
        haptics.flip();
        await save({ ...drawn, [night]: id });
      }
    }
  };

  const reset = async () => {
    const ok = await dialog.confirm({ icon: 'refresh', title: t('profile.rauh.resetConfirm'), confirmLabel: bundle.copy.reset, destructive: true });
    if (!ok) return;
    await save({});
    dialog.toast(t('dialog.rauhReset'));
  };

  const count = Object.keys(drawn).length;
  const name = (id: number) => tools.names[id] ?? card(id)?.name ?? '';
  const nights = useMemo(() => bundle.nights.slice(0, NIGHT_COUNT), [bundle.nights]);
  const g = bundle.guide;

  return (
    <Screen underHeader wide>
      <Stack.Screen options={{ title: t('profile.rauh.title') }} />
      <PageTitle eyebrow={bundle.seasonLabel} title={bundle.title} lead={bundle.lead} />

      {open ? (
        <View style={styles.progress} accessible accessibilityLabel={t('profile.rauh.progress', { count })}>
          <View style={styles.dots}>
            {nights.map((n, i) => (
              <View key={n.night} style={[styles.dot, drawn[i] !== undefined && styles.dotOn, tonight === i && styles.dotTonight]} />
            ))}
          </View>
          <AppText variant="caption">{t('profile.rauh.progress', { count })}</AppText>
        </View>
      ) : (
        <Panel tone="feature">
          <View style={styles.inline}>
            <Icon name="hourglass-outline" size={20} />
            <AppText variant="subheading" style={styles.flex}>
              {t('profile.rauh.teaserTitle')}
            </AppText>
          </View>
          <AppText>{t('profile.rauh.teaserText', { count: daysUntilStart(today) })}</AppText>
        </Panel>
      )}

      {askAge !== null ? (
        <Panel tone="accent">
          <AppText variant="bodyStrong">{t('profile.rauh.ageTitle')}</AppText>
          <AppText variant="small">{t('account.ageConfirm')}</AppText>
          <Button label={t('account.ageConfirm')} icon="checkmark-circle-outline" onPress={() => void confirmAge()} />
          <Button kind="ghost" label={t('common.cancel')} onPress={() => setAskAge(null)} />
        </Panel>
      ) : null}

      <View style={[styles.nights, tablet && styles.nightsWide]}>
        {nights.map((n, i) => {
          const id = drawn[i];
          const has = id !== undefined;
          return (
            <Appear key={n.night} index={i} style={tablet ? styles.nightWide : undefined}>
              <View style={[styles.night, has && styles.nightDrawn, tonight === i && styles.nightTonight]}>
                <View style={styles.nightText}>
                  <View style={styles.nightBadges}>
                    <Badge label={fill(bundle.copy.standsFor, { month: n.month })} icon="moon" />
                    {tonight === i ? <Badge label={t('profile.rauh.tonight')} tone="new" /> : null}
                  </View>
                  <AppText variant="subheading">{fill(bundle.copy.night, { n: n.night, date: n.label })}</AppText>
                  <AppText variant="small" muted>
                    {n.question}
                  </AppText>
                  {has ? (
                    <Pressable
                      accessibilityRole="link"
                      onPress={() => router.push({ pathname: '/card/[id]', params: { id: String(id) } })}
                      style={({ pressed }) => [styles.cardLink, pressed && styles.pressed]}
                    >
                      <AppText style={styles.cardName}>{name(id)}</AppText>
                      <Icon name="arrow-forward" size={16} />
                    </Pressable>
                  ) : open ? (
                    <Button kind="secondary" small compact icon="sparkles-outline" label={bundle.copy.draw} onPress={() => void draw(i)} />
                  ) : null}
                </View>
                <View style={styles.slot}>
                  {has && card(id) ? (
                    <CardImage cardKey={card(id)!.key} width={72} label={name(id)} />
                  ) : (
                    <View style={styles.empty} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                      <View style={styles.emptyInner} />
                      <AppText style={styles.emptyNo}>{n.night}</AppText>
                    </View>
                  )}
                </View>
              </View>
            </Appear>
          );
        })}
      </View>
      {count > 0 ? <Button kind="ghost" icon="refresh" label={bundle.copy.reset} onPress={() => void reset()} /> : null}

      <SectionHeader title={g.start.title} text={g.start.lead} />
      {g.start.paragraphs.map((p, i) => (
        <AppText key={i}>{p}</AppText>
      ))}

      <SectionHeader title={t('profile.rauh.counts')} />
      <View style={[styles.counts, tablet && styles.countsWide]}>
        {bundle.counts.map((c) => (
          <Panel key={c.label} style={tablet ? styles.countWide : undefined}>
            <AppText variant="bodyStrong">{c.label}</AppText>
            <AppText variant="small">
              {g.start.from} {c.first} · {g.start.to} {c.last}
            </AppText>
            <AppText variant="caption">
              {g.start.firstEvening}: {c.firstEvening} · {g.start.nights}: {c.nights}
            </AppText>
            <AppText variant="small" muted>
              {c.note}
            </AppText>
          </Panel>
        ))}
      </View>

      <Panel tone="feature">
        <AppText variant="heading">{g.wishes.title}</AppText>
        <AppText>{g.wishes.lead}</AppText>
        <AppText variant="eyebrow">{g.wishes.needTitle}</AppText>
        {g.wishes.need.map((x, i) => (
          <Bullet key={i} text={x} />
        ))}
        <AppText variant="eyebrow">{g.wishes.stepsTitle}</AppText>
        {g.wishes.steps.map((x, i) => (
          <Bullet key={i} text={x} n={i + 1} />
        ))}
        <AppText variant="eyebrow">{g.wishes.troubleTitle}</AppText>
        {g.wishes.trouble.map((x, i) => (
          <Bullet key={i} text={x} />
        ))}
        <Notice title={g.wishes.honestTitle} text={g.wishes.honest} />
      </Panel>

      <Panel>
        <AppText variant="subheading">{g.wishes.printTitle}</AppText>
        <AppText variant="small" muted>
          {g.wishes.printIntro}
        </AppText>
        <View style={styles.sheet} accessible accessibilityLabel={`${g.wishes.sheetTitle}. ${g.wishes.sheetNote}`}>
          <AppText style={styles.sheetTitle}>{g.wishes.sheetTitle}</AppText>
          <AppText variant="caption">{g.wishes.sheetNote}</AppText>
          <View style={styles.sheetLines}>
            {Array.from({ length: WISH_COUNT }, (_, i) => (
              <View key={i} style={styles.sheetLine}>
                <AppText variant="smallStrong" accent>
                  {i + 1}.
                </AppText>
              </View>
            ))}
          </View>
        </View>
        <PdfActions
          title={g.wishes.sheetTitle}
          printLabel={g.wishes.printButton}
          html={() => wishSheetHtml(g.wishes, lang, `${t('disclaimer.text')} · 4mytarot.com`)}
        />
      </Panel>

      <Panel>
        <AppText variant="subheading">{g.switzerland.title}</AppText>
        {g.switzerland.paragraphs.map((p, i) => (
          <AppText key={i} variant="small">
            {p}
          </AppText>
        ))}
      </Panel>

      {bundle.explainer.length ? (
        <>
          <SectionHeader title={t('profile.rauh.background')} />
          <Blocks blocks={bundle.explainer} />
        </>
      ) : null}

      <Faq title={g.faqTitle} items={g.faq} />

      <Panel tone="accent" onPress={() => router.push('/new-year' as Href)} accessibilityLabel={`${g.newYear.title}. ${g.newYear.link}`}>
        <AppText variant="subheading">{g.newYear.title}</AppText>
        <AppText variant="small">{g.newYear.text}</AppText>
        <View style={styles.inline}>
          <AppText variant="smallStrong" accent>
            {g.newYear.link}
          </AppText>
          <Icon name="arrow-forward" size={16} />
        </View>
      </Panel>
    </Screen>
  );
}

function Bullet({ text, n }: { text: string; n?: number }) {
  const styles = useStyles();
  return (
    <View style={styles.bullet}>
      <AppText style={styles.marker} importantForAccessibility="no">
        {n ? `${n}.` : '•'}
      </AppText>
      <AppText style={styles.flex}>{text}</AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  inline: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  progress: { gap: space.sm },
  dots: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: c.lineStrong, backgroundColor: c.surfaceSunken },
  dotOn: { backgroundColor: c.accent, borderColor: c.accent },
  dotTonight: { borderWidth: 2, borderColor: c.accent },
  nights: { gap: space.md },
  nightsWide: { flexDirection: 'row', flexWrap: 'wrap' },
  nightWide: { width: '48.8%' },
  night: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceSunken,
  },
  nightDrawn: { backgroundColor: c.surfaceRaised },
  nightTonight: { borderColor: c.lineStrong },
  nightText: { flex: 1, gap: space.sm, alignItems: 'flex-start' },
  nightBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  cardLink: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 44 },
  cardName: { fontFamily: fonts.display, fontSize: 20, lineHeight: 24, color: c.ink },
  pressed: { opacity: 0.7 },
  slot: { width: 72 },
  empty: { width: 72, height: 108, borderRadius: radius.sm, backgroundColor: c.surfaceRaised, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
  emptyInner: { position: 'absolute', top: 5, left: 5, right: 5, bottom: 5, borderRadius: radius.xs, borderWidth: 1, borderStyle: 'dashed', borderColor: c.lineStrong },
  emptyNo: { fontFamily: fonts.display, fontSize: 28, lineHeight: 32, color: c.inkFaint },
  counts: { gap: space.md },
  countsWide: { flexDirection: 'row' },
  countWide: { flex: 1 },
  bullet: { flexDirection: 'row', gap: space.sm },
  marker: { color: c.accent, minWidth: 18 },
  sheet: { gap: space.xs, padding: space.lg, borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceSunken },
  sheetTitle: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, color: c.ink },
  sheetLines: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, marginTop: space.sm },
  sheetLine: { width: '46%', flexGrow: 1, minHeight: 34, justifyContent: 'flex-end', borderBottomWidth: 1, borderStyle: 'dashed', borderBottomColor: c.lineStrong, paddingBottom: 2 },
}));
