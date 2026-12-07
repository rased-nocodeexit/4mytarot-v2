/** v1 EntertainmentDisclaimer: the "for entertainment" notice with a link to the disclaimer page. */
import Link from 'next/link'
import { Info } from 'lucide-react'
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { Container } from '@/ui/primitives'

export async function EntertainmentDisclaimer({ locale }: { locale: Locale }) {
  const { t } = await getTranslator(locale)
  return (
    <aside className="pb-10 sm:pb-14">
      <Container>
        <div className="flex items-start gap-4 rounded-3xl border border-dashed border-line px-5 py-4 sm:items-center sm:px-6">
          <span
            aria-hidden
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-[hsl(40_100%_93%)] text-[hsl(30_80%_30%)] dark:bg-[hsl(40_100%_55%/0.14)] dark:text-[hsl(40_95%_72%)]"
          >
            <Info className="size-4" strokeWidth={2} />
          </span>
          <p className="text-sm leading-relaxed text-ink-muted">
            {t('disclaimer.entertainment')}{' '}
            <Link
              href={href(locale, { key: 'disclaimer' })}
              className="font-semibold text-link underline decoration-accent/40 decoration-2 underline-offset-4 hover:decoration-accent"
            >
              {t('disclaimer.learnMore')}
            </Link>
          </p>
        </div>
      </Container>
    </aside>
  )
}
