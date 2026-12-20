import { useState } from 'react';

import { PartnerScreen } from '@/features/partner/PartnerScreen';
import { LineList, ReferralLine } from '@/features/partner/ui';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Panel } from '@/ui/Panel';
import { EmptyState } from '@/ui/states';

const PAGE = 30;

/** Everyone who came through the code (website partner referrals): masked address, date, code, commissioned or not. */
export default function PartnerReferrals() {
  const { lang, t } = useSettings();
  const [shown, setShown] = useState(PAGE);
  return (
    <PartnerScreen title={t('partner.referrals.title')} lead={t('partner.referrals.subtitle')}>
      {(data) =>
        data.referrals.length === 0 ? (
          <EmptyState icon="people-outline" title={t('partner.referrals.emptyTitle')} text={t('partner.referrals.emptyBody')} />
        ) : (
          <>
            <Panel>
              <LineList>
                {data.referrals.slice(0, shown).map((r) => (
                  <ReferralLine key={r.id} r={r} lang={lang} />
                ))}
              </LineList>
            </Panel>
            {data.referrals.length > shown ? <Button kind="secondary" label={t('partner.app.showMore')} onPress={() => setShown((s) => s + PAGE)} /> : null}
          </>
        )
      }
    </PartnerScreen>
  );
}
