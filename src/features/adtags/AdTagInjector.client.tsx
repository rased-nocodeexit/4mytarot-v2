'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { isStaffBrowser } from '@/routes/staffCookie'
import { CONSENT_EVENT, readConsent } from '@/shell/CookieConsent'
import { toInjectableNodes } from './inject'

export interface InjectedTag {
  id: string
  html: string
}

/**
 * Injects the tag markup after marketing consent. Scripts parsed from HTML strings never
 * run, so every <script> is re-created (v1 appended innerHTML nodes, which left inline
 * pixels inert). Each node carries data-ad-tag so it can be removed on consent withdrawal.
 */
function subscribeConsent(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

// Never in a browser an admin uses: vendor code on this origin could call the admin with
// the admin's session (src/routes/staffCookie.ts).
const hasMarketingConsent = () => Boolean(readConsent()?.marketing) && !isStaffBrowser(document.cookie)

export function AdTagInjector({ placement, tags }: { placement: 'head' | 'body_start' | 'body_end'; tags: InjectedTag[] }) {
  const marketing = useSyncExternalStore(subscribeConsent, hasMarketingConsent, () => false)

  useEffect(() => {
    if (!marketing) return
    const inserted: Node[] = []
    const target = placement === 'head' ? document.head : document.body
    const anchor = placement === 'body_start' ? document.body.firstChild : null
    for (const tag of tags) {
      for (const node of toInjectableNodes(document, tag.html, tag.id)) {
        target.insertBefore(node, anchor)
        inserted.push(node)
      }
    }
    return () => {
      for (const node of inserted) node.parentNode?.removeChild(node)
    }
  }, [marketing, placement, tags])

  return null
}
