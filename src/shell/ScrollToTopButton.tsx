'use client'

import { ChevronUp } from 'lucide-react'
import { useEffect, useState } from 'react'

/**
 * v1 ScrollToTopButton: appears after 400 px of scrolling, jumps instantly to the top
 * (CSS transition instead of framer-motion; respects reduced motion).
 */
export function ScrollToTopButton({ label }: { label: string }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' })}
      aria-label={label}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed bottom-6 right-4 z-40 grid size-11 place-items-center rounded-full bg-surface-raised text-ink shadow-[var(--shadow-float)] ring-1 ring-line transition duration-200 ease-out hover:ring-ink/45 motion-reduce:transition-none sm:right-6 max-md:[[data-trialbar]_&]:bottom-24 ${
        visible ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none translate-y-5 scale-90 opacity-0'
      }`}
    >
      <ChevronUp className="size-5" strokeWidth={1.5} aria-hidden />
    </button>
  )
}
