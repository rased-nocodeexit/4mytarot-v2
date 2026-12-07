'use client'

import { useEffect } from 'react'

/**
 * The header's sheets open on hover / keyboard focus with CSS only (SiteHeader). A click on
 * a link inside a sheet navigates on the client, so the pointer is still over the sheet and
 * it stayed open over the new page. This island marks the nav as closed on such a click
 * (CSS hides the sheets while `data-menu-closed` is set) and clears the mark as soon as the
 * pointer leaves the nav or points at a menu button again.
 */
export function MenuDismiss() {
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>('[data-site-nav]')
    if (!nav) return
    const close = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest('a')
      if (!link || !nav.contains(link)) return
      nav.setAttribute('data-menu-closed', '')
      link.blur()
    }
    const reopen = () => nav.removeAttribute('data-menu-closed')
    const reopenOnButton = (event: Event) => {
      if ((event.target as Element | null)?.closest('[aria-haspopup]')) reopen()
    }
    nav.addEventListener('click', close)
    nav.addEventListener('pointerleave', reopen)
    nav.addEventListener('pointerover', reopenOnButton)
    nav.addEventListener('focusin', reopenOnButton)
    return () => {
      nav.removeEventListener('click', close)
      nav.removeEventListener('pointerleave', reopen)
      nav.removeEventListener('pointerover', reopenOnButton)
      nav.removeEventListener('focusin', reopenOnButton)
    }
  }, [])
  return null
}
