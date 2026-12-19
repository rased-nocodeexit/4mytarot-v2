import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { View } from 'react-native';

import { api } from '@/api';
import type { ChineseSignInfo, ChineseYearText, SignsBundle } from '@/api/astroTypes';
import type { SignEssay } from '@/api/cosmosTypes';
import { Blocks } from '@/features/blocks/Blocks';
import { chineseNames } from '@/features/chinese/format';
import { useChineseBundle } from '@/features/compat/hooks';
import { CHINESE_EMOJI, isChineseSign, visibleYearText, zurichDay } from '@/lib/chinese';
import { useRemote } from '@/lib/remote';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { HeaderTitleAnchor } from '@/ui/LargeTitle';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { EmptyState, SkeletonCard } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

const WEEK = 7 * 24 * 60 * 60_000;

/** One Chinese animal: profile, lucky symbols, partners, the year's text for it and the long essay. */
export default function ChineseAnimal() {
  const { sign } = useLocalSearchParams<{ sign: string }>();
  const { t } = useSettings();
  const bundle = useChineseBundle();
  const valid = isChineseSign(sign);
  const name = bundle.data?.chinese?.find((s) => s.key === sign)?.name ?? '';
  return (
    <Screen underHeader wide>
      <Stack.Screen options={{ title: name || t('compat.chinese.title') }} />
      {!valid ? (
        <EmptyState icon="paw-outline" title={t('errors.not_found')} action={t('compat.chinese.title')} onAction={() => router.replace('/chinese')} />
      ) : (
        <RemoteView state={bundle} skeleton={<SkeletonCard lines={8} />}>
          {(data) => {
            const info = data.chinese?.find((s) => s.key === sign);
            return info ? <Animal data={data} info={info} /> : <EmptyState icon="paw-outline" title={t('errors.not_found')} />;
          }}
        </RemoteView>
      )}
    </Screen>
  );
}

function Animal({ data, info }: { data: SignsBundle; info: ChineseSignInfo }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const names = chineseNames(data);
  const yearText = visibleYearText(data.chineseYearTexts, zurichDay());
  const own = yearText?.animals.find((a) => a.sign === info.key) ?? null;
  const essay = useRemote<SignEssay>(`essay.${lang}.${info.key}`, () => api.signEssay(lang, info.key), WEEK);
  const years = (data.chineseYears ?? []).filter((y) => y.sign === info.key).map((y) => y.year);
  const partner = (key: string) => (
    <Chip key={key} small label={`${isChineseSign(key) ? CHINESE_EMOJI[key] : ''} ${names.animals[key] ?? key}`} accessibilityLabel={names.animals[key] ?? key} selected={false} onPress={() => router.push(`/chinese/${key}` as Href)} />
  );

  return (
    <>
      <Appear>
        <View style={styles.hero}>
          <AppText style={styles.emoji} importantForAccessibility="no">
            {isChineseSign(info.key) ? CHINESE_EMOJI[info.key] : info.emoji}
          </AppText>
          <HeaderTitleAnchor title={info.name}>
            <AppText variant="display" center>
              {info.name}
            </AppText>
          </HeaderTitleAnchor>
          <View style={styles.badges}>
            <Badge label={info.element.name} tone="free" />
            <Badge label={info.yinYang.name} tone="neutral" />
          </View>
          {years.length ? (
            <AppText variant="caption" center>
              {years.filter((y) => y >= 1940).join(' · ')}
            </AppText>
          ) : null}
        </View>
      </Appear>

      <View style={[styles.columns, tablet && styles.columnsWide]}>
        <View style={[styles.col, tablet && styles.flex]}>
          <Appear index={1}>
            <Panel>
              <AppText variant="eyebrow">{data.labels.personality}</AppText>
              <AppText>{info.personality}</AppText>
            </Panel>
          </Appear>
          <Appear index={2}>
            <Panel>
              <View style={styles.lucky}>
                <View style={styles.flex}>
                  <AppText variant="eyebrow">{t('compat.chinese.luckyNumbers')}</AppText>
                  <AppText variant="heading">{info.luckyNumbers.join(' · ')}</AppText>
                </View>
                <View style={styles.flex}>
                  <AppText variant="eyebrow">{t('compat.chinese.luckyColors')}</AppText>
                  <AppText variant="bodyStrong">{info.luckyColors.map((c) => c.name).join(', ')}</AppText>
                </View>
              </View>
            </Panel>
          </Appear>
          <Appear index={3}>
            <Panel>
              <AppText variant="eyebrow">{data.labels.best}</AppText>
              <View style={styles.chips}>{info.compatible.map(partner)}</View>
              <AppText variant="eyebrow">{data.labels.challenging}</AppText>
              <View style={styles.chips}>{info.incompatible.map(partner)}</View>
              <Button kind="secondary" small icon="heart-half-outline" label={t('compat.chinese.compare')} onPress={() => router.push(`/compat/chinese?a=${info.key}` as Href)} />
            </Panel>
          </Appear>
        </View>
        {own && yearText ? (
          <View style={[styles.col, tablet && styles.flex]}>
            <YearSection text={yearText} own={own} />
          </View>
        ) : null}
      </View>

      <RemoteView state={essay} skeleton={<SkeletonCard lines={6} />}>
        {(e) =>
          e.blocks.length ? (
            <View style={styles.essay}>
              <SectionHeader eyebrow={t('compat.chinese.inDepth')} title={e.title ?? info.name} />
              <Blocks blocks={e.blocks} />
            </View>
          ) : null
        }
      </RemoteView>
    </>
  );
}

function YearSection({ text, own }: { text: ChineseYearText; own: ChineseYearText['animals'][number] }) {
  const styles = useStyles();
  const parts = [
    ['love', own.love],
    ['career', own.career],
    ['family', own.family],
    ['wellbeing', own.wellbeing],
  ] as const;
  return (
    <Appear index={4} style={styles.col}>
      <Panel tone="feature" elevated>
        <AppText variant="eyebrow">{text.bannerTitle}</AppText>
        <AppText variant="heading">{own.h1 ?? own.title}</AppText>
        <Badge label={own.relation} tone="free" />
        <AppText>{own.intro}</AppText>
      </Panel>
      {parts.map(([k, v]) =>
        v ? (
          <Panel key={k}>
            <AppText variant="eyebrow">{text.labels[k] ?? k}</AppText>
            <AppText>{v}</AppText>
          </Panel>
        ) : null,
      )}
      {own.tradition ? (
        <Panel tone="sunken">
          <AppText>{own.tradition}</AppText>
        </Panel>
      ) : null}
      <Panel tone="accent">
        <AppText variant="eyebrow">{text.labels.mantra}</AppText>
        <AppText variant="subheading" italic>
          {own.mantra}
        </AppText>
        <AppText variant="eyebrow">{text.labels.question}</AppText>
        <AppText>{own.question}</AppText>
      </Panel>
    </Appear>
  );
}

const useStyles = makeStyles(() => ({
  hero: { alignItems: 'center', gap: space.sm, paddingVertical: space.md },
  emoji: { fontSize: 72, lineHeight: 84 },
  badges: { flexDirection: 'row', gap: space.sm, justifyContent: 'center', flexWrap: 'wrap' },
  columns: { gap: space.lg },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xl },
  col: { gap: space.lg },
  flex: { flex: 1 },
  lucky: { flexDirection: 'row', gap: space.lg, flexWrap: 'wrap' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  essay: { gap: space.md, marginTop: space.md },
}));
