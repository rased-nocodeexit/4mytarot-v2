import { describe, expect, it } from 'vitest'
import { guardedDestination, readingInProgress } from './leave'

const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false }
const anchor = (href: string, extra: Partial<{ target: string; download: boolean; leaveOk: boolean }> = {}) => ({
  href,
  target: '',
  download: false,
  leaveOk: false,
  ...extra,
})
const HERE = 'https://4mytarot.com/de/tarot-legen/?layout=basic'

describe('leave-reading flow', () => {
  it('a reading is in progress once cards are drawn, until it is saved', () => {
    expect(readingInProgress({ cardsDrawn: 0 })).toBe(false)
    expect(readingInProgress({ cardsDrawn: 3 })).toBe(true)
    expect(readingInProgress({ cardsDrawn: 3, saved: true })).toBe(false)
  })

  it('asks before a plain click on a link to another page', () => {
    expect(guardedDestination(click, anchor('https://4mytarot.com/de/tageskarte/'), HERE)).toBe('https://4mytarot.com/de/tageskarte/')
    expect(guardedDestination(click, anchor('https://example.com/'), HERE)).toBe('https://example.com/')
  })

  it('lets new-tab clicks, downloads, other targets and marked links through', () => {
    const to = 'https://4mytarot.com/de/tageskarte/'
    expect(guardedDestination({ ...click, metaKey: true }, anchor(to), HERE)).toBeNull()
    expect(guardedDestination({ ...click, ctrlKey: true }, anchor(to), HERE)).toBeNull()
    expect(guardedDestination({ ...click, button: 1 }, anchor(to), HERE)).toBeNull()
    expect(guardedDestination(click, anchor(to, { target: '_blank' }), HERE)).toBeNull()
    expect(guardedDestination(click, anchor(to, { download: true }), HERE)).toBeNull()
    expect(guardedDestination(click, anchor(to, { leaveOk: true }), HERE)).toBeNull()
    expect(guardedDestination({ ...click, defaultPrevented: true }, anchor(to), HERE)).toBeNull()
  })

  it('lets in-page anchors and non-web links through', () => {
    expect(guardedDestination(click, anchor('https://4mytarot.com/de/tarot-legen/?layout=basic#card-2'), HERE)).toBeNull()
    expect(guardedDestination(click, anchor('mailto:hello@4mytarot.com'), HERE)).toBeNull()
    expect(guardedDestination(click, anchor('not a url'), HERE)).toBeNull()
  })

  it('a different query on the same page still leaves the reading', () => {
    expect(guardedDestination(click, anchor('https://4mytarot.com/de/tarot-legen/?layout=celtic'), HERE)).toBe(
      'https://4mytarot.com/de/tarot-legen/?layout=celtic',
    )
  })
})
