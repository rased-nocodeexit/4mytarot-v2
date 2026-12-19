import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { PartnerScreen } from '@/features/partner/PartnerScreen';
import { CommissionLine, LineList } from '@/features/partner/ui';
import { COMMISSION_STATUSES, COMMISSION_TYPES, commissionStatusKey, commissionTotal, commissionTypeKey, filterCommissions, formatEur, type Filter } from '@/lib/partner';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { EmptyState } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

const PAGE = 30;

/** Every commissionable event (website partner commissions): type and status filters, total, amounts and release dates. */
export default function PartnerCommissions() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const [type, setType] = useState<Filter<string>>('all');
  const [status, setStatus] = useState<Filter<string>>('all');
  const [shown, setShown] = useState(PAGE);

  return (
    <PartnerScreen title={t('partner.commissions.title')} lead={t('partner.commissions.subtitle')}>
      {(data) => {
        const rows = filterCommissions(data.commissions, type, status);
        return (
          <>
            <Notice text={t('partner.commissions.releaseHint')} />
            <View style={styles.filters}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} accessibilityLabel={t('partner.commissions.colType')}>
                <Chip small label={t('partner.commissions.allTypes')} selected={type === 'all'} onPress={() => setType('all')} />
                {COMMISSION_TYPES.map((v) => (
                  <Chip key={v} small label={t(commissionTypeKey(v)!)} selected={type === v} onPress={() => setType(v)} />
                ))}
              </ScrollView>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} accessibilityLabel={t('partner.commissions.colStatus')}>
                <Chip small label={t('partner.commissions.allStatuses')} selected={status === 'all'} onPress={() => setStatus('all')} />
                {COMMISSION_STATUSES.map((v) => (
                  <Chip key={v} small label={t(commissionStatusKey(v)!)} selected={status === v} onPress={() => setStatus(v)} />
                ))}
              </ScrollView>
            </View>
            <View style={styles.total} accessible accessibilityLabel={`${t('partner.commissions.total')}: ${formatEur(commissionTotal(rows), lang)}`}>
              <AppText muted>{t('partner.commissions.total')}</AppText>
              <AppText variant="heading">{formatEur(commissionTotal(rows), lang)}</AppText>
            </View>
            {rows.length === 0 ? (
              data.commissions.length === 0 ? (
                <EmptyState icon="cash-outline" title={t('partner.commissions.emptyTitle')} text={t('partner.commissions.emptyBody')} />
              ) : (
                <EmptyState icon="funnel-outline" title={t('partner.app.emptyFiltered')} />
              )
            ) : (
              <>
                <Panel>
                  <LineList>
                    {rows.slice(0, shown).map((c) => (
                      <CommissionLine key={c.id} c={c} lang={lang} full />
                    ))}
                  </LineList>
                </Panel>
                {rows.length > shown ? <Button kind="secondary" label={t('partner.app.showMore')} onPress={() => setShown((s) => s + PAGE)} /> : null}
              </>
            )}
          </>
        );
      }}
    </PartnerScreen>
  );
}

const useStyles = makeStyles((c) => ({
  filters: { gap: space.sm, marginHorizontal: -(space.xl - 4) },
  chips: { gap: space.sm, paddingHorizontal: space.xl - 4 },
  total: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.md, borderBottomWidth: 1, borderBottomColor: c.line, paddingBottom: space.sm },
}));
