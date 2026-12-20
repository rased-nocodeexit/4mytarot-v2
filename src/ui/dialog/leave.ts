/**
 * Leaving an unfinished reading (drawn cards would be lost): which link clicks to stop and
 * ask about first. Pure, so it is tested without a browser (leave.test.ts).
 */

export interface ClickLike {
  button: number
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
  defaultPrevented: boolean
}

export interface AnchorLike {
  /** The resolved, absolute href (anchor.href). */
  href: string
  target: string
  download: boolean
  /** `data-leave-ok`: a link that keeps the reading (opens in a dialog, a new tab …). */
  leaveOk: boolean
}

/**
 * The destination to confirm, or null when the click must go through untouched: modifier
 * or middle clicks (new tab, the reading stays), downloads, other targets, links within the
 * same page (#anchors, the same path with another hash), and anything not http(s).
 */
export function guardedDestination(click: ClickLike, anchor: AnchorLike, current: string): string | null {
  if (click.defaultPrevented || click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return null
  if (anchor.download || anchor.leaveOk || (anchor.target && anchor.target !== '_self')) return null
  let to: URL
  let from: URL
  try {
    to = new URL(anchor.href)
    from = new URL(current)
  } catch {
    return null
  }
  if (to.protocol !== 'http:' && to.protocol !== 'https:') return null
  if (to.origin === from.origin && to.pathname === from.pathname && to.search === from.search) return null
  return to.href
}

/** Whether a reading is "in progress": cards were drawn and the visitor has not saved them. */
export function readingInProgress(state: { cardsDrawn: number; saved?: boolean }): boolean {
  return state.cardsDrawn > 0 && !state.saved
}
