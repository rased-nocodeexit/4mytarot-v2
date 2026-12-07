'use client'

import { Download } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { Button } from '../ui/controls'
import { toast } from '../ui/toast'

/**
 * v1 "PDF-Bericht exportieren": the jspdf report of @core/utils/variantReportPdfGenerator.
 * Imported on click only — it pulls jspdf and all translation tables into a lazy chunk.
 */
export function VariantReportButton() {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  return (
    <Button
      variant="primary"
      loading={busy}
      onClick={async () => {
        setBusy(true)
        try {
          const { generateVariantReportPdf } = await import('@core/utils/variantReportPdfGenerator')
          await generateVariantReportPdf()
          toast.success(t('admin.variants.pdfSuccess'))
        } catch (error) {
          console.error('Error generating PDF:', error)
          toast.error(t('admin.variants.pdfError'))
        } finally {
          setBusy(false)
        }
      }}
    >
      {busy ? null : <Download aria-hidden />}
      {busy ? t('admin.variants.generatingPdf') : t('admin.variants.exportPdf')}
    </Button>
  )
}
