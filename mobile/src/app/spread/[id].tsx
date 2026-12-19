import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { Locked } from '@/features/premium/Locked';
import { copyText, useReadingContent } from '@/features/reading/content';
import { Faq } from '@/features/reading/Faq';
import { boardWidth } from '@/features/reading/logic';
import { SpreadBoard } from '@/features/reading/SpreadBoard';
import { spreadAccess } from '@/lib/access';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { HeaderTitleAnchor } from '@/ui/LargeTitle';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { ErrorState } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';
import { quoteText } from '@/i18n/quotes';

/** A spread's page (website /tarot-spreads/<slug>): what it is for, its layout, positions, example, FAQ, then start. */
export default function SpreadPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { content, spread: findSpread } = useContent();
  const { spreadsCopy } = useReadingContent();
  const { entitlements } = useAuth();
  const { width, tablet } = useLayout();
  const spread = findSpread(id);

  if (!spread) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: '' }} />
        <ErrorState code="not_found" />
      </Screen>
    );
  }

  const page = spreadsCopy.page;
  const detail = spread.detail;
  const access = spreadAccess(spread, entitlements);
  const accessText = spread.access === 'free' ? spreadsCopy.access.freeText : spread.subscriptionOnly ? spreadsCopy.access.subscriptionText : spreadsCopy.access.premiumText;
  const accessLabel = spread.access === 'free' ? spreadsCopy.access.free : spread.subscriptionOnly ? spreadsCopy.access.subscription : spreadsCopy.access.premium;
  const others = content.spreads.filter((s) => s.id !== spread.id && s.categories.some((c) => spread.categories.includes(c))).slice(0, 6);
  const start = () => router.push({ pathname: '/reading/new', params: { spread: spread.id } });

  return (
    <Screen
      underHeader
      wide
      footer={
        <View style={styles.footer}>
          <Button icon="sparkles" label={page.start} onPress={start} />
        </View>
      }
    >
      <Stack.Screen options={{ title: spread.name }} />

      <Appear style={styles.stack}>
        <View style={styles.badges}>
          <Badge label={accessLabel} tone={spread.access === 'premium' ? 'premium' : 'free'} />
          <Badge label={copyText({ c: page.cards }, 'c', { count: spread.cardCount })} tone="neutral" />
        </View>
        <HeaderTitleAnchor title={spread.name}>
          <AppText variant="display">{detail?.title ?? spread.name}</AppText>
        </HeaderTitleAnchor>
        <AppText muted>{spread.description}</AppText>
      </Appear>

      <View style={[styles.columns, tablet && styles.columnsWide]}>
        <View style={[styles.column, tablet && styles.columnHalf]}>
          {spread.diagram ? (
            <Appear index={1}>
              <Panel>
                <AppText variant="eyebrow">{page.diagramTitle}</AppText>
                <View style={styles.board}>
                  <SpreadBoard diagram={spread.diagram} width={Math.min(boardWidth(tablet ? width / 2 : width, false), 360)} label={t('readingFlow.boardA11y', { spread: spread.name, count: spread.cardCount })} />
                </View>
                <AppText variant="caption">{page.diagramNote}</AppText>
              </Panel>
            </Appear>
          ) : null}

          {detail ? (
            <Appear index={2}>
              <Panel tone="feature">
                <Fact icon="compass-outline" label={t('readingFlow.spread.bestFor')} text={detail.bestFor} />
                <Fact icon="eye-outline" label={t('readingFlow.spread.purpose')} text={detail.purpose} />
              </Panel>
            </Appear>
          ) : null}
        </View>

        <View style={[styles.column, tablet && styles.columnHalf]}>
          <SectionHeader title={page.positionsTitle} text={page.positionsIntro} />
          <View style={styles.positions}>
            {spread.positions.map((p, i) => (
              <View key={p.id} style={styles.position}>
                <View style={styles.number}>
                  <AppText variant="smallStrong" accent>
                    {i + 1}
                  </AppText>
                </View>
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{p.label}</AppText>
                  <AppText variant="small" muted>
                    {p.description}
                  </AppText>
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>

      {detail ? (
        <>
          <SectionHeader title={page.whenTitle} />
          <Panel>
            {detail.whenToUse.map((w, i) => (
              <Bullet key={i} text={w} />
            ))}
          </Panel>
          <SectionHeader title={page.notForTitle} />
          <Panel tone="sunken">
            <AppText variant="small">{detail.notFor}</AppText>
          </Panel>

          {detail.questions.length ? (
            <>
              <SectionHeader title={page.questionsTitle} />
              <View style={styles.questions}>
                {detail.questions.map((q, i) => (
                  <View key={i} style={styles.question}>
                    <AppText variant="small" italic>
                      {quoteText(lang, q)}
                    </AppText>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          <SectionHeader title={page.exampleTitle} text={page.exampleIntro} />
          <Panel>
            <AppText variant="eyebrow">{page.exampleQuestion}</AppText>
            <AppText variant="subheading" italic>
              {quoteText(lang, detail.example.question)}
            </AppText>
            {detail.example.steps.map((step, i) => (
              <View key={i} style={styles.position}>
                <View style={styles.number}>
                  <AppText variant="smallStrong" accent>
                    {i + 1}
                  </AppText>
                </View>
                <View style={styles.flex}>
                  <AppText variant="smallStrong">{spread.positions[i]?.label}</AppText>
                  <AppText variant="small" muted>
                    {step}
                  </AppText>
                </View>
              </View>
            ))}
            <AppText variant="caption">{page.exampleNote}</AppText>
          </Panel>

          {detail.background ? (
            <>
              <SectionHeader title={detail.background.title} />
              <Panel>
                {detail.background.paragraphs.map((para, i) => (
                  <AppText key={i} variant="small">
                    {para}
                  </AppText>
                ))}
              </Panel>
            </>
          ) : null}

          {detail.tips ? (
            <>
              <SectionHeader title={detail.tips.title} />
              <Panel tone="accent">
                {detail.tips.items.map((tip, i) => (
                  <Bullet key={i} text={tip} icon="bulb-outline" />
                ))}
              </Panel>
            </>
          ) : null}
        </>
      ) : null}

      <SectionHeader title={page.accessTitle} />
      {access.open ? (
        <Panel tone="sunken">
          <View style={styles.badges}>
            <Badge label={accessLabel} tone={spread.access === 'premium' ? 'premium' : 'free'} />
          </View>
          <AppText variant="small">{accessText}</AppText>
        </Panel>
      ) : (
        <Locked title={accessLabel} text={accessText} />
      )}

      {detail?.faq.length ? (
        <>
          <SectionHeader title={page.faqTitle} />
          <Faq items={detail.faq} />
        </>
      ) : null}

      <Panel tone="feature">
        <AppText variant="heading">{page.ctaTitle}</AppText>
        <AppText variant="small" muted>
          {page.ctaText}
        </AppText>
        <Button icon="sparkles" label={page.start} onPress={start} />
        <AppText variant="caption">{page.startNote}</AppText>
      </Panel>

      {others.length ? (
        <>
          <SectionHeader title={page.otherTitle} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.others} style={styles.othersBar}>
            {others.map((o) => (
              <Panel key={o.id} dense style={styles.other} onPress={() => router.push({ pathname: '/spread/[id]', params: { id: o.id } })} accessibilityLabel={o.name}>
                {o.diagram ? <SpreadBoard diagram={o.diagram} width={120} label="" /> : null}
                <AppText variant="smallStrong" numberOfLines={2}>
                  {o.name}
                </AppText>
                <AppText variant="caption">{t('common.cards', { count: o.cardCount })}</AppText>
              </Panel>
            ))}
          </ScrollView>
        </>
      ) : null}
    </Screen>
  );
}

function Fact({ icon, label, text }: { icon: 'compass-outline' | 'eye-outline'; label: string; text: string }) {
  const styles = useStyles();
  return (
    <View style={styles.fact}>
      <Icon name={icon} size={20} />
      <View style={styles.flex}>
        <AppText variant="eyebrow">{label}</AppText>
        <AppText variant="small">{text}</AppText>
      </View>
    </View>
  );
}

function Bullet({ text, icon = 'checkmark-circle-outline' }: { text: string; icon?: 'checkmark-circle-outline' | 'bulb-outline' }) {
  const styles = useStyles();
  return (
    <View style={styles.fact}>
      <Icon name={icon} size={18} />
      <AppText variant="small" style={styles.flex}>
        {text}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  footer: { paddingHorizontal: space.lg, paddingTop: space.md, width: '100%', maxWidth: 640, alignSelf: 'center' },
  stack: { gap: space.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  columns: { gap: space.lg },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  column: { gap: space.lg },
  columnHalf: { flex: 1 },
  board: { alignItems: 'center', paddingVertical: space.sm },
  positions: { gap: space.md },
  position: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  number: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: 2 },
  fact: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  questions: { gap: space.sm },
  question: { padding: space.md, borderRadius: radius.control, backgroundColor: c.surfaceSunken, borderLeftWidth: 2, borderLeftColor: c.accent },
  othersBar: { marginHorizontal: -space.xl, flexGrow: 0 },
  others: { gap: space.md, paddingHorizontal: space.xl },
  other: { width: 156, alignItems: 'center' },
}));
