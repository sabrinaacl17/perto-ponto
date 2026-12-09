import { placeParam } from '@/data/placeStore'
import type { Place } from './places'
import type { WhatQuery } from './search'

/** URL da busca: /buscar?onde=m:1100114&o=g:neurologia */
export function searchHref(place: Place | null, what: WhatQuery | null, extra: Record<string, string> = {}): string {
  const p = new URLSearchParams()
  const onde = placeParam(place)
  if (onde) p.set('onde', onde)
  if (what) p.set('o', what.key)
  for (const [k, v] of Object.entries(extra)) if (v) p.set(k, v)
  const qs = p.toString()
  return `/buscar${qs ? `?${qs}` : ''}`
}
