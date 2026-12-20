import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon, type IconName } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { PageTitle, SectionHeader } from '@/ui/SectionHeader';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

const TERMS: { icon: IconName; title: 'partner.promote.termsRate' | 'partner.promote.termsWindow' | 'partner.promote.termsPayout'; body: 'partner.promote.termsRateBody' | 'partner.promote.termsWindowBody' | 'partner.promote.termsPayoutBody' }[] = [
  { icon: 'pie-chart-outline', title: 'partner.promote.termsRate', body: 'partner.promote.termsRateBody' },
  { icon: 'trending-up-outline', title: 'partner.promote.termsWindow', body: 'partner.promote.termsWindowBody' },
  { icon: 'calendar-outline', title: 'partner.promote.termsPayout', body: 'partner.promote.termsPayoutBody' },
];

/** The programme in brief (the website's partner page and terms) with the application; for everyone who is not a partner. */
export function Programme({ signedIn }: { signedIn: boolean }) {
  const { t } = useSettings();
  const styles = useStyles();
  return (
    <>
      <PageTitle eyebrow={t('partner.app.programmeRow')} title={t('partner.signup.title')} lead={t('partner.signup.subtitle')} />
      {signedIn ? <Notice text={t('partner.app.notPartner')} /> : null}
      <Button icon="people-outline" label={t('partner.signup.title')} onPress={() => router.push('/partner/signup' as Href)} />
      <SectionHeader title={t('partner.app.howItWorks')} />
      {TERMS.map((term, i) => (
        <Appear key={term.title} index={i}>
          <Panel>
            <View style={styles.row}>
              <View style={styles.disc}>
                <Icon name={term.icon} size={20} />
              </View>
              <View style={styles.text}>
                <AppText variant="subheading">{t(term.title)}</AppText>
                <AppText variant="small" muted>
                  {t(term.body)}
                </AppText>
              </View>
            </View>
          </Panel>
        </Appear>
      ))}
      <Notice text={t('partner.app.afterApproval')} />
      {!signedIn ? (
        <Panel tone="sunken">
          <AppText variant="small" muted>
            {t('partner.app.signedOutText')}
          </AppText>
          <Button kind="secondary" icon="log-in-outline" label={t('account.signIn')} onPress={() => router.push('/account')} />
        </Panel>
      ) : null}
      <Button kind="ghost" icon="document-text-outline" label={t('partner.promote.readTerms')} onPress={() => router.push('/legal/affiliate-terms' as Href)} />
    </>
  );
}

const useStyles = makeStyles((c) => ({
  row: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  disc: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: space.xs },
}));
