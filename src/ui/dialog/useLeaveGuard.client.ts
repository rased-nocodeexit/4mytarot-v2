'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { guardedDestination } from './leave'
import { confirmDialog, type ConfirmOptions } from './store'

/**
 * While `active`, a click on a link that would leave the page asks first (the site's
 * confirm dialog, destructive), and closing or reloading the tab gets the browser's own
 * "leave site?" prompt. "Stay" keeps everything; "Leave" follows the link.
 */
export function useLeaveGuard(active: boolean, ask: () => ConfirmOptions) {
  const router = useRouter()
  const askRef = useRef(ask)
  useEffect(() => {
    askRef.current = ask
  })

  useEffect(() => {
    if (!active) return
    let leaving = false

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (leaving) return
      event.preventDefault()
      // Older browsers need a value; the text itself is never shown.
      event.returnValue = ''
    }

    const onClick = (event: MouseEvent) => {
      if (leaving) return
      const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!anchor) return
      const to = guardedDestination(
        event,
        { href: anchor.href, target: anchor.target, download: anchor.hasAttribute('download'), leaveOk: anchor.closest('[data-leave-ok]') !== null },
        window.location.href,
      )
      if (!to) return
      // Capture phase, before next/link's own handler: it sees the prevented default and stays put.
      event.preventDefault()
      void confirmDialog({ tone: 'danger', icon: 'leave', ...askRef.current() }).then((ok) => {
        if (!ok) return
        leaving = true
        const url = new URL(to)
        if (url.origin === window.location.origin) router.push(url.pathname + url.search + url.hash)
        else window.location.assign(to)
      })
    }

    window.addEventListener('beforeunload', onBeforeUnload)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
      document.removeEventListener('click', onClick, true)
    }
  }, [active, router])
}
