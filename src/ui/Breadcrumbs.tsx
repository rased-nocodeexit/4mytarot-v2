import Link from 'next/link'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { JsonLd, breadcrumbList, type Crumb } from '@/seo/jsonld'
import { cn } from './cn'

/**
 * Visible breadcrumb trail + BreadcrumbList JSON-LD from the same data. The landmark is
 * named in the page's language (v1 a11y.breadcrumb), taken from the first link (/de/…).
 */
export async function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const lang = items[0]?.href.split('/')[1] ?? ''
  const label = isLocale(lang) ? (await getTranslator(lang)).t('a11y.breadcrumb') : 'Breadcrumb'
  return (
    <>
      <nav aria-label={label} className={cn('pt-6 text-[0.8rem] text-ink-muted sm:pt-8', className)}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {items.map((item, i) => {
            const last = i === items.length - 1
            return (
              <li key={item.href} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className="block max-w-[14rem] truncate text-ink sm:max-w-md">
                    {item.name}
                  </span>
                ) : (
                  <>
                    <Link href={item.href} className="py-1 text-ink-muted no-underline transition-colors hover:text-ink">
                      {item.name}
                    </Link>
                    <span aria-hidden className="text-ink-muted/50">
                      /
                    </span>
                  </>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbList(items)} />
    </>
  )
}
