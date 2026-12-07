'use client'

/**
 * Body of a card article that does not exist (v1 CardMeaningArticle "not found"): the guide
 * title, v1's sentence and the link back to the guide, in the language of the URL.
 * not-found files get no params, so the texts of every language come from the server.
 */
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { buttonClass } from '@/ui/primitives'

export interface ArticleNotFoundTexts {
  title: string
  text: string
  back: string
  href: string
}

export function ArticleNotFound({ texts, fallback }: { texts: Record<string, ArticleNotFoundTexts>; fallback: string }) {
  const params = useParams<{ lang?: string }>()
  const x = texts[params.lang ?? ''] ?? texts[fallback]
  return (
    <div className="relative isolate grid min-h-[60vh] place-items-center overflow-hidden px-4 py-20 text-center">
      <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-40 -top-40 -z-10 h-[34rem] opacity-60 blur-2xl" />
      <div className="max-w-xl">
        <h1 className="text-[2.2rem] leading-[1.06] text-ink sm:text-5xl">{x.title}</h1>
        <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-ink-muted">{x.text}</p>
        <p className="mt-9">
          <Link href={x.href} className={buttonClass('primary', 'lg')}>
            <ArrowLeft className="size-4" aria-hidden />
            {x.back}
          </Link>
        </p>
      </div>
    </div>
  )
}
