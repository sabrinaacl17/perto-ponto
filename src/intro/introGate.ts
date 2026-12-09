import { useSyncExternalStore } from 'react'

/**
 * Combinação entre a abertura animada e o site que carrega por baixo dela.
 * - `hold`: enquanto a abertura toca, o site não é desenhado (evita engasgos no meio da animação);
 *   o banco de dados continua abrindo normalmente.
 * - `status`: o site avisa quando está pronto (ou falhou), para a logo subir até o cabeçalho.
 */
export type SiteStatus = 'carregando' | 'pronto' | 'erro'

let hold = false
let status: SiteStatus = 'carregando'
const subs = new Set<() => void>()
const emit = () => subs.forEach((fn) => fn())

export const introGate = {
  setHold(v: boolean) {
    if (hold === v) return
    hold = v
    emit()
  },
  setStatus(s: SiteStatus) {
    if (status === s) return
    status = s
    emit()
  },
  hold: () => hold,
  status: () => status,
  subscribe(fn: () => void) {
    subs.add(fn)
    return () => {
      subs.delete(fn)
    }
  },
}

export const useIntroHold = () => useSyncExternalStore(introGate.subscribe, introGate.hold)

/** A abertura toca ao abrir o site pelo endereço principal, uma vez por aba. */
export const INTRO_SEEN_KEY = 'pp-abertura-vista'
