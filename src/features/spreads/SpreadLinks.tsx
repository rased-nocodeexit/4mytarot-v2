/**
 * "Spreads that fit": a link section for the tool pages (love tarot, yes/no, daily card, year
 * card, birth card, Rauhnächte), in the ContextLinks pattern (PageSection + LinkGrid). The spreads
 * share the tool's categories (./catalog); only spreads whose page is live in the language.
 */
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { PageSection } from '@/ui/page'
import { LinkGrid } from '@/ui/primitives'
import { relatedSpreads, type ReadingTool } from './catalog'
import { CATALOG_COPY } from './catalogCopy'
import { SPREADS_COPY, isSpreadLive, spreadLink, spreadName } from './copy'
import { SPREAD_ORDER } from './logic'

export async function SpreadLinks({ locale, tool, className }: { locale: Locale; tool: ReadingTool; className?: string }) {
  const { t } = await getTranslator(locale)
  const live = SPREAD_ORDER.filter((id) => isSpreadLive(locale, id))
  const ids = relatedSpreads({ kind: 'tool', id: tool }, live)
  if (!ids.length) return null
  return (
    <PageSection id="spreads-links" title={CATALOG_COPY[locale].relatedTitle} className={className}>
      <LinkGrid
        className="lg:grid-cols-2"
        items={ids.map((id) => ({ href: spreadLink(locale, id), title: spreadName(locale, t, id), description: SPREADS_COPY[locale].spreads[id].bestFor }))}
      />
    </PageSection>
  )
}
