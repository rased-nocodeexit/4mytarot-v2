import { router, Stack, type Href } from 'expo-router';
import { View } from 'react-native';

import { useSigns } from '@/features/astro/hooks';
import { SignGlyph } from '@/features/astro/SignGlyph';
import { isSign, moonSignOf, type Sign } from '@/lib/astro';
import { moonSignList, type MoonSignItem } from '@/lib/cosmos';
import { useAuth } from '@/state/auth';
import { useBirth } from '@/state/birth';
import { useT } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/**
 * Moon signs (the website's /moon-signs page): what the moon sign means next to the sun sign,
 * the user's own moon sign (the account's, else calculated on the device from the birth data)
 * and the twelve emotional profiles.
 */
export default function MoonSignsScreen() {
  const t = useT();
  const styles = useStyles();
  const { tablet } = useLayout();
  const signs = useSigns();
  const { status, user } = useAuth();
  const { birth } = useBirth();
  const accountMoon = status === 'signedIn' && isSign(user?.signs?.moon) ? (user!.signs!.moon as Sign) : null;
  const computed = accountMoon ? null : moonSignOf(birth.date, birth.time);
  const mine: Sign | null = accountMoon ?? computed?.sign ?? null;

  return (
    <Screen underHeader wide={tablet} onRefresh={signs.reload}>
      <RemoteView state={signs} skeleton={<SkeletonList count={4} />}>
        {(data) => {
          const page = data.moonSigns;
          if (!page) return null;
          const list = moonSignList(page, mine);
          const own = list.find((s) => s.mine) ?? null;
          const rest = list.filter((s) => !s.mine);
          return (
            <>
              <Stack.Screen options={{ title: page.title }} />
              <AppText muted>{page.subtitle}</AppText>

              {own ? (
                <Appear>
                  <Panel tone="feature" elevated>
                    <AppText variant="eyebrow">{t('cosmos.moonSigns.yours')}</AppText>
                    <SignHead item={own} large />
                    <AppText>{own.emotional}</AppText>
                    <Keywords item={own} />
                    {computed && !computed.exact ? <AppText variant="caption">{t('cosmos.moonSigns.approximate')}</AppText> : null}
                    <Button
                      kind="secondary"
                      small
                      trailingIcon="arrow-forward"
                      label={t('cosmos.moonSigns.profile')}
                      onPress={() => router.push('/astro' as Href)}
                    />
                  </Panel>
                </Appear>
              ) : (
                <Panel tone="accent">
                  <AppText variant="bodyStrong">{t('cosmos.moonSigns.yours')}</AppText>
                  <AppText variant="small">{t('cosmos.moonSigns.addBirth')}</AppText>
                  <Button kind="secondary" small icon="calendar-outline" label={t('explore.addBirthButton')} onPress={() => router.push('/profile/birth')} />
                </Panel>
              )}

              <Panel>
                <AppText variant="heading">{page.introTitle}</AppText>
                <AppText>{page.introText}</AppText>
              </Panel>
              <View style={tablet ? styles.columns : styles.stack}>
                <Panel tone="sunken" style={tablet ? styles.flex : undefined}>
                  <AppText variant="eyebrow">☉</AppText>
                  <AppText variant="bodyStrong">{page.sunSignTitle}</AppText>
                  <AppText variant="small">{page.sunSignDesc}</AppText>
                </Panel>
                <Panel tone="sunken" style={tablet ? styles.flex : undefined}>
                  <AppText variant="eyebrow">☽</AppText>
                  <AppText variant="bodyStrong">{page.moonSignTitle}</AppText>
                  <AppText variant="small">{page.moonSignDesc}</AppText>
                </Panel>
              </View>

              <SectionHeader title={page.allSignsTitle} />
              <View style={styles.stack}>
                {rest.map((item, i) => (
                  <Appear key={item.key} index={i}>
                    <Panel onPress={() => router.push(`/sign/${item.key}` as Href)} accessibilityLabel={`${item.name}. ${item.emotional}`}>
                      <SignHead item={item} />
                      <AppText variant="small">{item.emotional}</AppText>
                      <Keywords item={item} />
                    </Panel>
                  </Appear>
                ))}
              </View>
              <AppText variant="caption">{page.symbolicNote}</AppText>

              <Panel tone="feature">
                <AppText variant="heading">{page.cta.title}</AppText>
                <AppText variant="small">{page.cta.text}</AppText>
                <Button label={page.cta.button} trailingIcon="arrow-forward" onPress={() => router.push('/astro' as Href)} />
              </Panel>
            </>
          );
        }}
      </RemoteView>
    </Screen>
  );
}

function SignHead({ item, large }: { item: MoonSignItem; large?: boolean }) {
  const styles = useStyles();
  return (
    <View style={styles.head}>
      <SignGlyph sign={item.key} size={large ? 56 : 40} solid={large} />
      <View style={styles.flex}>
        <AppText variant={large ? 'title' : 'heading'}>{item.name}</AppText>
        <AppText variant="caption">{item.element.name}</AppText>
      </View>
    </View>
  );
}

function Keywords({ item }: { item: MoonSignItem }) {
  const styles = useStyles();
  const t = useT();
  if (!item.keywords.length) return null;
  return (
    <View style={styles.chips} accessible accessibilityLabel={`${t('cosmos.moonSigns.keywords')}: ${item.keywords.join(', ')}`}>
      {item.keywords.map((k) => (
        <Badge key={k} label={k} tone="neutral" />
      ))}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  stack: { gap: space.md },
  columns: { flexDirection: 'row', gap: space.md },
  flex: { flex: 1, gap: 2 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
}));
