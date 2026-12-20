import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useReducer } from 'react';
import { Pressable, View } from 'react-native';

import { Locked } from '@/features/premium/Locked';
import { AgeGate, useAgeGate } from '@/features/reading/AgeGate';
import { copyText, useReadingContent } from '@/features/reading/content';
import { SignChips } from '@/features/reading/SignChips';
import { spreadAccess } from '@/lib/access';
import { isSign, SIGN_GLYPHS } from '@/lib/astro';
import { haptics } from '@/lib/haptics';
import { canAdvance, flowReducer, initialFlow, progress, questionLength, ritualParams, signsFrom, type FlowStep } from '@/lib/readingFlow';
import { useAuth } from '@/state/auth';
import { useBirth } from '@/state/birth';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Icon, type IconName } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';
import { quoteText } from '@/i18n/quotes';

const TOPIC_ICONS: Record<string, IconName> = {
  love: 'heart-outline',
  career: 'briefcase-outline',
  decision: 'git-branch-outline',
  personal: 'leaf-outline',
  family: 'people-outline',
  spiritual: 'sparkles-outline',
  general: 'compass-outline',
};

const PERSPECTIVE_ICONS: Record<string, IconName> = { current: 'radio-button-on-outline', nextWeeks: 'calendar-outline', nextStep: 'trending-up-outline' };

/**
 * The reading tool (website /reading): topic → subtopic → question → sun and moon sign → time
 * perspective → spread, then the card ritual. `?spread=` preselects the spread (spread pages).
 */
export default function NewReading() {
  const { spread: spreadParam } = useLocalSearchParams<{ spread?: string }>();
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { status, user, entitlements } = useAuth();
  const { birth } = useBirth();
  const { content, spread: findSpread } = useContent();
  const { reading } = useReadingContent();
  const { verified } = useAgeGate();
  const copy = reading.copy;
  const rules = reading.rules;

  const fixed = spreadParam && findSpread(spreadParam) ? spreadParam : null;
  const profileSigns = status === 'signedIn' ? (user?.signs ?? null) : null;
  const initialSigns = signsFrom({ sun: profileSigns?.sun, moon: profileSigns?.moon }, birth.date);
  const [state, dispatch] = useReducer(flowReducer, undefined, () =>
    initialFlow({ spread: fixed, sun: initialSigns.sun, moon: initialSigns.moon, birthDate: birth.date }),
  );

  // The profile arrives late (signed-in start): take its signs while the user has not reached that step.
  useEffect(() => {
    if (state.step === 'topic' && (initialSigns.sun !== state.sun || initialSigns.moon !== state.moon) && !state.topic) {
      dispatch({ type: 'signs', sun: initialSigns.sun, moon: initialSigns.moon, birthDate: birth.date });
    }
  }, [initialSigns.sun, initialSigns.moon, birth.date, state.step, state.sun, state.moon, state.topic]);

  const { current, total } = progress(state);
  const topic = reading.topics.find((x) => x.id === state.topic) ?? null;
  const subtopic = topic?.subtopics.find((x) => x.id === state.subtopic) ?? null;
  const chosenSpread = state.spread ? findSpread(state.spread) : undefined;
  const chosenAccess = chosenSpread ? spreadAccess(chosenSpread, entitlements) : null;
  const ready = canAdvance(state, rules);
  const last = current === total;

  const titles: Record<FlowStep, [string, string]> = {
    topic: [copy.chooseTheme, copy.themeSubtitle],
    subtopic: [copy.chooseSubtopic, topic ? t(`topics.${topic.id}` as never) : ''],
    question: [copy.yourQuestion, copy.questionSubtitle],
    signs: [copy.personalization, copy.personalizationSubtitle],
    perspective: [copy.perspective, copy.perspectiveSubtitle],
    spread: [copy.layoutTitle, copy.layoutSubtitle],
  };

  const start = () => {
    const params = ritualParams(state);
    if (!params) return;
    haptics.success();
    router.push({ pathname: '/draw/[spread]', params: { ...params } });
  };

  const next = () => {
    if (!ready) return;
    if (last) start();
    else dispatch({ type: 'next', rules });
  };

  const fixedLocked = fixed && chosenAccess && !chosenAccess.open;

  if (!verified) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('readingFlow.title') }} />
        <AgeGate />
      </Screen>
    );
  }

  return (
    <Screen
      underHeader
      wide
      footer={
        fixedLocked ? null : (
          <View style={styles.footer}>
            {current > 1 ? (
              <Button kind="secondary" compact icon="chevron-back" label={copy.back || t('common.back')} onPress={() => dispatch({ type: 'back' })} style={styles.backButton} />
            ) : null}
            <Button
              label={last ? copy.drawCards || t('readingFlow.start') : copy.next || t('common.continue')}
              trailingIcon={last ? 'sparkles' : 'chevron-forward'}
              disabled={!ready || (last && chosenAccess !== null && !chosenAccess.open)}
              onPress={next}
              style={styles.nextButton}
            />
          </View>
        )
      }
    >
      <Stack.Screen options={{ title: chosenSpread && state.fixedSpread ? chosenSpread.name : t('readingFlow.title') }} />

      {fixedLocked && chosenSpread ? (
        <>
          <AppText variant="title">{chosenSpread.name}</AppText>
          <AppText muted>{chosenSpread.description}</AppText>
          <Locked
            title={chosenSpread.subscriptionOnly ? copy.subscriptionRequired : copy.premiumRequired}
            text={chosenSpread.subscriptionOnly ? copy.subscriptionLayoutHint : copy.premiumLayoutHint}
          />
        </>
      ) : (
        <>
          <View style={styles.progressWrap} accessible accessibilityRole="progressbar" accessibilityLabel={t('ui.stepOf', { current, total })} accessibilityValue={{ min: 1, max: total, now: current }}>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${(current / total) * 100}%` }]} />
            </View>
            <AppText variant="caption">{t('ui.stepOf', { current, total })}</AppText>
          </View>

          <Appear key={state.step}>
            <View style={styles.head}>
              <AppText variant="title">{titles[state.step][0]}</AppText>
              {titles[state.step][1] ? <AppText muted>{titles[state.step][1]}</AppText> : null}
            </View>
          </Appear>

          {state.step === 'topic' && (
            <View style={styles.grid}>
              {reading.topics.map((x, i) => (
                <Appear key={x.id} index={i} style={styles.gridItem}>
                  <OptionCard
                    icon={TOPIC_ICONS[x.id] ?? 'ellipse-outline'}
                    title={t(`topics.${x.id}` as never)}
                    compact
                    selected={state.topic === x.id}
                    onPress={() => {
                      const suggested = x.suggestedLayout ? findSpread(x.suggestedLayout) : undefined;
                      dispatch({ type: 'topic', id: x.id, suggested: x.suggestedLayout, suggestedAllowed: !!suggested && spreadAccess(suggested, entitlements).open });
                    }}
                  />
                </Appear>
              ))}
            </View>
          )}

          {state.step === 'subtopic' && topic && (
            <View style={styles.list}>
              {topic.subtopics.map((s, i) => (
                <Appear key={s.id} index={i}>
                  <OptionRow title={s.name ?? s.label} selected={state.subtopic === s.id} onPress={() => dispatch({ type: 'subtopic', id: s.id })} />
                </Appear>
              ))}
            </View>
          )}

          {state.step === 'question' && (
            <>
              <View style={styles.chipsRow}>
                {topic ? <Badge label={t(`topics.${topic.id}` as never)} icon={TOPIC_ICONS[topic.id]} /> : null}
                {subtopic ? <Badge tone="neutral" label={subtopic.name ?? subtopic.label} /> : null}
              </View>
              <Field
                label={copy.yourQuestion}
                placeholder={copy.questionPlaceholder}
                value={state.question}
                onChangeText={(text) => dispatch({ type: 'question', text })}
                maxLength={rules.maxQuestionLength}
                multiline
                autoFocus
                counter
                hint={
                  questionLength(state.question) < rules.minQuestionLength
                    ? `${rules.minQuestionLength} ${copy.minChars}`
                    : undefined
                }
              />
            </>
          )}

          {state.step === 'signs' && (
            <>
              <Panel tone="sunken">
                <View style={styles.signHead}>
                  <View style={styles.signBadge}>
                    <AppText style={styles.glyph}>{state.sun ? SIGN_GLYPHS[state.sun] : '☉'}</AppText>
                  </View>
                  <View style={styles.flex}>
                    <AppText variant="caption">{copy.yourSign}</AppText>
                    <AppText variant="bodyStrong">{state.sun ? t(`signNames.${state.sun}`) : t('readingFlow.signs.none')}</AppText>
                  </View>
                  <View style={styles.signBadge}>
                    <AppText style={styles.glyph}>{state.moon ? SIGN_GLYPHS[state.moon] : '☽'}</AppText>
                  </View>
                  <View style={styles.flex}>
                    <AppText variant="caption">{copy.yourMoonSign}</AppText>
                    <AppText variant="bodyStrong">{state.moon ? t(`signNames.${state.moon}`) : t('readingFlow.signs.none')}</AppText>
                  </View>
                </View>
                <AppText variant="small" muted>
                  {isSign(profileSigns?.sun) || isSign(profileSigns?.moon) ? copy.profileSigns : birth.date ? t('readingFlow.signs.fromBirth') : copy.noProfileSigns}
                </AppText>
              </Panel>
              <SignChips label={t('readingFlow.signs.sun')} value={state.sun} noneLabel={t('readingFlow.signs.none')} onChange={(sun) => dispatch({ type: 'signs', sun, moon: state.moon })} />
              <SignChips label={t('readingFlow.signs.moon')} value={state.moon} noneLabel={t('readingFlow.signs.none')} onChange={(moon) => dispatch({ type: 'signs', sun: state.sun, moon })} />
              <AppText variant="caption">{copy.birthdateNote}</AppText>
              <Button kind="ghost" icon="person-circle-outline" label={copy.editAstroProfile || copy.createAstroProfile} onPress={() => router.push('/profile/birth')} />
            </>
          )}

          {state.step === 'perspective' && (
            <>
              <View style={styles.list}>
                {reading.perspectives.map((p, i) => (
                  <Appear key={p.id} index={i}>
                    <OptionCard
                      wide
                      icon={PERSPECTIVE_ICONS[p.id] ?? 'time-outline'}
                      title={p.label}
                      text={`${p.description}\n${p.snapshot}`}
                      selected={state.perspective === p.id}
                      onPress={() => dispatch({ type: 'perspective', id: p.id })}
                    />
                  </Appear>
                ))}
              </View>
              <AppText variant="caption">{copy.perspectiveNote}</AppText>
            </>
          )}

          {state.step === 'spread' && (
            <View style={styles.list}>
              {content.spreads.map((s, i) => {
                const access = spreadAccess(s, entitlements);
                const suggested = topic?.suggestedLayout === s.id;
                return (
                  <Appear key={s.id} index={i}>
                    <SpreadOption
                      name={s.name}
                      text={s.description}
                      count={t('common.cards', { count: s.cardCount })}
                      badge={s.access === 'free' ? copy['layout.basicFree'] : s.subscriptionOnly ? copy['layout.subscriptionOnly'] : copy['layout.premium']}
                      premium={s.access === 'premium'}
                      suggested={suggested ? copy['layout.suggested'] : null}
                      locked={!access.open}
                      selected={state.spread === s.id}
                      onPress={() => dispatch({ type: 'spread', id: s.id })}
                    />
                    {/* Right under the chosen locked spread: at the end of the list it was off screen, next to a disabled button. */}
                    {state.spread === s.id && !access.open ? (
                      <View style={styles.inlineLock}>
                        <Locked
                          title={s.subscriptionOnly ? copy.subscriptionRequired : copy.premiumRequired}
                          text={s.subscriptionOnly ? copy.subscriptionLayoutHint : copy.premiumLayoutHint}
                          compact
                        />
                      </View>
                    ) : null}
                  </Appear>
                );
              })}
            </View>
          )}

          {last && chosenSpread && chosenAccess?.open && chosenAccess.via === 'credit' ? (
            <Notice text={t('draw.creditNote', { count: entitlements?.singleReadings ?? 0 })} />
          ) : null}

          {last && chosenSpread && chosenAccess?.open ? (
            <Panel tone="feature">
              <AppText variant="eyebrow">{copy.ready}</AppText>
              <AppText variant="heading">{chosenSpread.name}</AppText>
              <AppText variant="small" muted>
                {copyText(copy, 'readySubtitleCount', { count: chosenSpread.cardCount })}
              </AppText>
              <AppText variant="small" italic>
                {quoteText(lang, state.question.trim())}
              </AppText>
            </Panel>
          ) : null}

        </>
      )}
    </Screen>
  );
}

function OptionCard({ icon, title, text, selected, onPress, wide, compact }: { icon: IconName; title: string; text?: string; selected: boolean; onPress: () => void; wide?: boolean; compact?: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={text ? `${title}. ${text}` : title}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [styles.option, wide && styles.optionWide, compact && styles.optionCompact, selected && styles.optionOn, pressed && styles.pressed]}
    >
      <View style={[styles.optionIcon, compact && styles.optionIconSmall, selected && styles.optionIconOn]}>
        <Icon name={icon} size={compact ? 18 : 22} color={selected ? colors.accentInk : colors.accent} />
      </View>
      <View style={wide || compact ? styles.flex : styles.optionBody}>
        <AppText variant="bodyStrong" numberOfLines={compact ? 2 : undefined}>{title}</AppText>
        {text ? (
          <AppText variant="small" muted numberOfLines={wide ? undefined : 3}>
            {text}
          </AppText>
        ) : null}
      </View>
      {selected ? (
        <View style={wide || compact ? undefined : styles.optionCheck}>
          <Icon name="checkmark-circle" size={22} />
        </View>
      ) : null}
    </Pressable>
  );
}

function OptionRow({ title, selected, onPress }: { title: string; selected: boolean; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={title}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [styles.row, selected && styles.optionOn, pressed && styles.pressed]}
    >
      <View style={[styles.radio, selected && styles.radioOn]}>{selected ? <View style={styles.radioDot} /> : null}</View>
      <AppText style={styles.flex}>{title}</AppText>
    </Pressable>
  );
}

function SpreadOption(props: {
  name: string;
  text: string;
  count: string;
  badge: string;
  premium: boolean;
  suggested: string | null;
  locked: boolean;
  selected: boolean;
  onPress: () => void;
}) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: props.selected, checked: props.selected }}
      accessibilityLabel={`${props.name}, ${props.count}, ${props.badge}${props.suggested ? `, ${props.suggested}` : ''}`}
      accessibilityHint={props.text}
      onPress={() => {
        haptics.select();
        props.onPress();
      }}
      style={({ pressed }) => [styles.spread, props.selected && styles.optionOn, props.locked && styles.spreadLocked, pressed && styles.pressed]}
    >
      <View style={styles.spreadHead}>
        <AppText variant="bodyStrong" style={styles.flex}>
          {props.name}
        </AppText>
        {props.locked ? <Icon name="lock-closed" size={16} /> : props.selected ? <Icon name="checkmark-circle" size={20} /> : null}
      </View>
      <AppText variant="small" muted numberOfLines={3}>
        {props.text}
      </AppText>
      <View style={styles.chipsRow}>
        <Badge label={props.badge} tone={props.premium ? 'premium' : 'free'} />
        <AppText variant="caption">{props.count}</AppText>
        {props.suggested ? <Badge label={props.suggested} tone="success" icon="star" /> : null}
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  footer: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.md, width: '100%', maxWidth: 640, alignSelf: 'center' },
  backButton: { alignSelf: 'center' },
  nextButton: { flex: 1 },
  progressWrap: { gap: space.xs },
  track: { height: 4, borderRadius: 2, backgroundColor: c.surfaceSunken, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, backgroundColor: c.accent },
  head: { gap: space.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  gridItem: { flexGrow: 1, flexBasis: '46%' },
  list: { gap: space.sm },
  // Grid tiles stack icon over text (long topic names in German / Turkish need the full width).
  option: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: space.sm,
    minHeight: HIT + 24,
    padding: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
    height: '100%',
  },
  optionWide: { height: undefined, flexDirection: 'row', alignItems: 'center', gap: space.md },
  // Topic tiles: icon beside a short name, one row high (the long website subtitles made each tile ~150 pt tall).
  optionCompact: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: HIT + 8, paddingVertical: space.sm, paddingHorizontal: space.md },
  optionIconSmall: { width: 32, height: 32, borderRadius: 10 },
  optionCheck: { position: 'absolute', top: space.md, right: space.md },
  optionOn: { borderColor: c.accent, backgroundColor: c.accentSoft },
  optionBody: { alignSelf: 'stretch', gap: 2 },
  optionIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  optionIconOn: { backgroundColor: c.accent },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: HIT + 8,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
  },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: c.accent },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: c.accent },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  signHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  signBadge: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  glyph: { fontSize: 20, lineHeight: 24, color: c.accent },
  flex: { flex: 1 },
  spread: { gap: space.sm, padding: space.lg, borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised },
  spreadLocked: { backgroundColor: c.surface },
  inlineLock: { marginTop: space.sm },
  spreadHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
}));
