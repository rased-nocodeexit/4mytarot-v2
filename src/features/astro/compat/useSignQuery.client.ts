'use client'

import { useEffect, useRef } from 'react'

/**
 * v1 kept the selected pair in ?sign1=&sign2= (shareable links, links from the sign
 * pages). Read once after mount — useSearchParams would turn the whole island into a
 * client-only hole during prerender — and mirror changes back with replaceState.
 */
export function useSignQuery(
  sign1: string,
  sign2: string,
  onInitial: (sign1: string, sign2: string) => void,
  isValid: (key: string | null) => key is string,
) {
  const ready = useRef(false)
  const init = useRef(onInitial)
  const valid = useRef(isValid)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const s1 = params.get('sign1')
    const s2 = params.get('sign2')
    init.current(valid.current(s1) ? s1 : '', valid.current(s2) && s2 !== s1 ? s2 : '')
    ready.current = true
  }, [])

  useEffect(() => {
    if (!ready.current) return
    const params = new URLSearchParams(window.location.search)
    params.delete('sign1')
    params.delete('sign2')
    if (sign1) params.set('sign1', sign1)
    if (sign2) params.set('sign2', sign2)
    const query = params.toString()
    const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
    if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, '', url)
    }
  }, [sign1, sign2])
}
