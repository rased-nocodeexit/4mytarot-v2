import { View } from 'react-native';

import { PartnerScreen } from '@/features/partner/PartnerScreen';
import { openExternal } from '@/lib/external';
import { formatDate, partnerStatusKey } from '@/lib/partner';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { SectionHeader } from '@/ui/SectionHeader';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/**
 * Profile & payout (website partner account), read only: the details on the credit notes, the
 * payout method on file (masked) and the partner account. Editing stays on 4mytarot.com, where a
 * payout change asks for the password and is confirmed by e-mail.
 */
export default function PartnerAccount() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const row = (label: string, value: string | null | undefined) =>
    value ? (
      <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
        <AppText variant="small" muted style={styles.label}>
          {label}
        </AppText>
        <AppText style={styles.value}>{value}</AppText>
      </View>
    ) : null;

  return (
    <PartnerScreen title={t('partner.account.title')} lead={t('partner.account.subtitle')} allowGated>
      {(data) => {
        const p = data.partner;
        const statusKey = p ? partnerStatusKey(p.status) : null;
        return (
          <>
            {p ? (
              <>
                <Panel>
                  <SectionHeader title={t('partner.account.personalTitle')} />
                  {row(t('partner.account.firstName'), p.firstName)}
                  {row(t('partner.account.lastName'), p.lastName)}
                  {row(t('partner.account.company'), p.company)}
                  {row(t('partner.account.country'), p.country)}
                  {row(t('partner.account.email'), p.email)}
                </Panel>
                <Panel>
                  <SectionHeader title={t('partner.account.payoutTitle')} text={t('partner.app.payoutOnFile')} />
                  {row(t('partner.account.iban'), p.payout.iban)}
                  {row(t('partner.account.paypal'), p.payout.paypal)}
                  {!p.payout.iban && !p.payout.paypal ? <Notice tone="error" text={t('partner.account.payoutHint')} /> : null}
                </Panel>
                <Panel>
                  <SectionHeader title={t('partner.account.accountTitle')} text={t('partner.account.accountDescription')} />
                  <View style={styles.row}>
                    <AppText variant="small" muted style={styles.label}>
                      {t('partner.account.status')}
                    </AppText>
                    <Badge label={statusKey ? t(statusKey) : p.status} tone={p.status === 'approved' ? 'success' : p.status === 'rejected' ? 'danger' : 'neutral'} />
                  </View>
                  {row(t('partner.account.memberSince'), formatDate(p.createdAt, lang))}
                  {p.approvedAt ? row(t('partner.account.approvedOn'), formatDate(p.approvedAt, lang)) : null}
                </Panel>
              </>
            ) : null}
            <Notice text={t('partner.app.accountWebHint')} />
            <Button kind="secondary" icon="open-outline" label={t('partner.app.openWebsite')} accessibilityHint={data.web.account} onPress={() => void openExternal(data.web.account)} />
          </>
        );
      }}
    </PartnerScreen>
  );
}

const useStyles = makeStyles(() => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, flexWrap: 'wrap', paddingVertical: space.xs },
  label: { minWidth: 110 },
  value: { flex: 1, minWidth: 140 },
}));
