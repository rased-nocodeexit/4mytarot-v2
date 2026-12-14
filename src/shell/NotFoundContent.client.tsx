'use client'

/**
 * Headline, sentence and home link of the 404 page in the language of the URL (v1 showed
 * its 404 in the visitor's language). Server-rendered in `fallback` (the URL's language when
 * the proxy passed it, else German); after mount it follows the path's language and sets
 * <html lang> to it, since the 404 document's own tag is static.
 */
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { buttonClass } from '@/ui/primitives'

export interface NotFoundTexts {
  title: string
  text: string
  home: string
  /** A missing card article: the path prefix of card articles and v1's own sentence and link. */
  article: { prefix: string; text: string; back: string; href: string }
}

export function NotFoundContent({ texts, fallback }: { texts: Record<string, NotFoundTexts>; fallback: string }) {
  const [lang, setLang] = useState(fallback)
  const [isArticle, setIsArticle] = useState(false)

  useEffect(() => {
    const path = window.location.pathname
    const first = path.split('/')[1]?.toLowerCase() ?? ''
    const x = texts[first]
    if (!x) return
    /* eslint-disable react-hooks/set-state-in-effect */
    if (path.startsWith(x.article.prefix)) setIsArticle(true)
    if (first !== fallback) setLang(first)
    /* eslint-enable react-hooks/set-state-in-effect */
    document.documentElement.lang = first
  }, [texts, fallback])

  const x = texts[lang]
  return (
    <>
      {/* React hoists this into <head>; it follows the language. */}
      <title>{`${x.title} – 4mytarot`}</title>
      <h1 className="mt-4 text-[2.2rem] leading-[1.06] text-ink sm:text-5xl">{x.title}</h1>
      <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-ink-muted">{isArticle ? x.article.text : x.text}</p>
      <p className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
        {isArticle ? (
          <Link href={x.article.href} className={buttonClass('primary', 'lg')}>
            <ArrowLeft className="size-4" aria-hidden />
            {x.article.back}
          </Link>
        ) : null}
        <Link href={`/${lang}/`} className={buttonClass(isArticle ? 'secondary' : 'primary', 'lg')}>
          {x.home}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </p>
    </>
  )
}
