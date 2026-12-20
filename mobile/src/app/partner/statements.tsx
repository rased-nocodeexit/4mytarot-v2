import { useState } from 'react';

import type { PartnerStatement } from '@/api/partnerTypes';
import { PartnerScreen } from '@/features/partner/PartnerScreen';
import { openStatementPdf } from '@/features/partner/statementPdf';
import { LineList, StatementLine, StatGrid, StatTile } from '@/features/partner/ui';
import { haptics } from '@/lib/haptics';
import { formatEur, statementSum } from '@/lib/partner';
import { useSettings } from '@/state/settings';
import { useDialog } from '@/ui/Dialog';
import { Panel } from '@/ui/Panel';
import { EmptyState } from '@/ui/states';

/**
 * The monthly credit notes (website partner statements): paid and open totals, one line per
 * note with its PDF (downloaded with the bearer, shown by Quick Look / the share sheet).
 */
export default function PartnerStatements() {
  const { lang, t } = useSettings();
  const [busy, setBusy] = useState<{ id: string; mode: 'open' | 'share' } | null>(null);
  const dialog = useDialog();

  const open = async (s: PartnerStatement, mode: 'open' | 'share') => {
    if (busy) return;
    haptics.select();
    setBusy({ id: s.id, mode });
    try {
      await openStatementPdf(s, `${t('partner.statements.colNumber')} ${s.creditNoteNumber}`, mode);
    } catch {
      haptics.error();
      dialog.toast(t('partner.app.pdfFailed'), { tone: 'error' });
    } finally {
      setBusy(null);
    }
  };

  return (
    <PartnerScreen title={t('partner.statements.title')} lead={t('partner.statements.subtitle')}>
      {(data) => (
        <>
          <StatGrid>
            <StatTile icon="wallet-outline" tone="success" label={t('partner.statements.totalPaid')} value={formatEur(statementSum(data.statements, 'paid'), lang)} />
            <StatTile icon="document-text-outline" tone="gold" label={t('partner.statements.totalOpen')} value={formatEur(statementSum(data.statements, 'open'), lang)} />
          </StatGrid>
          {data.statements.length === 0 ? (
            <EmptyState icon="document-text-outline" title={t('partner.statements.emptyTitle')} text={t('partner.statements.emptyBody')} />
          ) : (
            <Panel>
              <LineList>
                {data.statements.map((s) => (
                  <StatementLine
                    key={s.id}
                    s={s}
                    lang={lang}
                    busy={busy?.id === s.id ? busy.mode : null}
                    onOpen={() => void open(s, 'open')}
                    onShare={() => void open(s, 'share')}
                  />
                ))}
              </LineList>
            </Panel>
          )}
        </>
      )}
    </PartnerScreen>
  );
}
