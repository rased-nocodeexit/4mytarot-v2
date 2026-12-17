import { router, Stack } from 'expo-router';
import { View } from 'react-native';

import { useBundleText, useCompatBundle } from '@/features/compat/hooks';
import { SIGN_GLYPHS } from '@/lib/astro';
import { CHINESE_EMOJI } from '@/lib/chinese';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { NavRow, RowGroup } from '@/ui/NavRow';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { PageTitle, SectionHeader } from '@/ui/SectionHeader';
import { SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** Compatibility hub: the East-West analysis, the sun / moon comparison, the table, Chinese animals, saved analyses. */
export default function CompatHub() {
  const t = useT();
  const styles = useStyles();
  const { tablet } = useLayout();
  const { status } = useAuth();
  const bundle = useCompatBundle();
  const bt = useBundleText(bundle.data);

  return (
    <Screen underHeader wide onRefresh={bundle.reload} refreshing={bundle.refreshing && bundle.data !== null}>
      <Stack.Screen options={{ title: t('compat.title') }} />
      <PageTitle title={t('compat.title')} lead={t('compat.lead')} />

      {bundle.status === 'loading' ? (
        <SkeletonList count={3} />
      ) : (
        <>
          <Appear>
            <Panel tone="feature" elevated onPress={() => router.push('/compat/analysis')} accessibilityLabel={`${bt('eastWest.cardTitle') || t('compat.title')}. ${bt('eastWest.cardDescription')}`}>
              <View style={styles.featureHead}>
                {bt('eastWest.badge') ? <Badge label={bt('eastWest.badge')} tone="premium" icon="sparkles" /> : null}
              </View>
              <View style={styles.orbit} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                <AppText style={styles.orbitGlyph}>{SIGN_GLYPHS.leo}</AppText>
                <Icon name="moon-outline" size={22} />
                <AppText style={styles.orbitGlyph}>{CHINESE_EMOJI.horse}</AppText>
              </View>
              <AppText variant="title">{bt('eastWest.cardTitle') || bt('combinedCompatibility.pageTitle')}</AppText>
              <AppText muted>{bt('eastWest.cardDescription')}</AppText>
              <View style={styles.features}>
                {['eastWest.featureWestern', 'eastWest.featureMoon', 'eastWest.featureChinese'].map((k) =>
                  bt(k) ? <Badge key={k} label={bt(k)} tone="neutral" icon="checkmark" /> : null,
                )}
              </View>
              <Button label={bt('eastWest.cardCta') || bt('combinedCompatibility.startQuiz')} trailingIcon="arrow-forward" onPress={() => router.push('/compat/analysis')} />
            </Panel>
          </Appear>

          <View style={[styles.columns, tablet && styles.columnsWide]}>
            <Appear index={1} style={tablet ? styles.col : undefined}>
              <SectionHeader title={bt('zodiacComparison.title') || t('compat.sunTab')} text={bt('zodiacComparison.subtitle')} />
              <RowGroup>
                <NavRow grouped glyph={SIGN_GLYPHS.aries} title={t('compat.sunTab')} onPress={() => router.push('/compat/western')} />
                <NavRow grouped icon="moon-outline" title={bt('moonCompatibility.title') || t('compat.moonTab')} text={bt('moonCompatibility.subtitle')} onPress={() => router.push({ pathname: '/compat/western', params: { mode: 'moon' } })} />
                <NavRow grouped icon="grid-outline" title={t('compat.tableShort')} text={bt('zodiacComparison.table.title')} onPress={() => router.push('/compat/table')} />
              </RowGroup>
            </Appear>
            <Appear index={2} style={tablet ? styles.col : undefined}>
              <SectionHeader title={bt('chineseComparison.title') || t('compat.chinese.title')} text={bt('chineseComparison.subtitle')} />
              <RowGroup>
                <NavRow grouped glyph={CHINESE_EMOJI.dragon} title={bt('chineseComparison.title') || t('compat.chinese.compare')} onPress={() => router.push('/compat/chinese')} />
                <NavRow grouped glyph={CHINESE_EMOJI.goat} title={t('compat.chinese.title')} text={t('compat.chinese.lead')} onPress={() => router.push('/chinese')} />
              </RowGroup>
            </Appear>
          </View>

          <Appear index={3}>
            <SectionHeader title={t('compat.savedTitle')} text={t('compat.savedText')} />
            {status === 'signedIn' ? (
              <NavRow icon="bookmark-outline" title={t('compat.savedTitle')} onPress={() => router.push('/compat/saved')} />
            ) : (
              <Panel tone="sunken" dense>
                <AppText variant="small" muted>
                  {t('compat.savedSignIn')}
                </AppText>
                <Button kind="secondary" small compact icon="person-circle-outline" label={t('ui.signIn')} onPress={() => router.push('/account')} />
              </Panel>
            )}
          </Appear>
        </>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  featureHead: { flexDirection: 'row' },
  orbit: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginVertical: space.xs },
  orbitGlyph: { fontSize: 30, lineHeight: 36, color: c.accent },
  features: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  columns: { gap: space.lg },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  col: { flex: 1, gap: space.sm },
}));
