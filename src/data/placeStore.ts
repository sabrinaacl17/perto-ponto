// Lugar escolhido pela pessoa ("Onde você está?"), mantido só nesta aba.
import { useSyncExternalStore } from 'react'
import type { Place } from '@/domain/places'

const KEY = 'pp.currentPlace'
const listeners = new Set<() => void>()
let current: Place | null = read()

function read(): Place | null {
  try {
    const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(KEY) : null
    return raw ? (JSON.parse(raw) as Place) : null
  } catch {
    return null
  }
}

export function setCurrentPlace(p: Place | null) {
  current = p
  try {
    if (p) sessionStorage.setItem(KEY, JSON.stringify(p))
    else sessionStorage.removeItem(KEY)
  } catch {
    /* armazenamento indisponível */
  }
  listeners.forEach((l) => l())
}

export function useCurrentPlace(): [Place | null, (p: Place | null) => void] {
  const place = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
    () => null,
  )
  return [place, setCurrentPlace]
}

/** Parâmetro de URL do lugar. GPS/endereço não vão para a URL (privacidade). */
export function placeParam(p: Place | null): string | null {
  if (!p) return null
  if (p.kind === 'gps') return 'gps'
  if (p.kind === 'endereco') return 'end'
  return p.key
}
