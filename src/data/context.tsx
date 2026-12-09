import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { getBackend, type Backend } from '@/db/backend'
import { onBootStatus, type BootStatus } from '@/db/boot-status'
import { loadReference, type Reference } from '@/domain/reference'
import { BootScreen } from '@/components/layout/BootScreen'
import { introGate, useIntroHold } from '@/intro/introGate'

interface DataContext {
  backend: Backend
  reference: Reference
  boot: BootStatus
}

const Ctx = createContext<DataContext | null>(null)

/** Abre o banco (local ou Supabase) e carrega o território/catálogo antes da primeira tela. */
export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ backend: Backend; reference: Reference } | null>(null)
  const [boot, setBoot] = useState<BootStatus>({ stage: 'abrindo', message: 'Abrindo banco de dados…', persistent: true })
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  // durante a abertura animada, a tela de carregamento fica escondida (ela está coberta e só pesaria)
  const hold = useIntroHold()

  useEffect(() => onBootStatus(setBoot), [])

  useEffect(() => {
    let alive = true
    setError(null)
    ;(async () => {
      try {
        const backend = await getBackend()
        const reference = await loadReference(backend.gateway)
        if (alive) setState({ backend, reference })
      } catch (e) {
        console.error(e)
        if (alive) setError(e instanceof Error ? e.message : String(e))
        introGate.setStatus('erro')
      }
    })()
    return () => {
      alive = false
    }
  }, [attempt])

  if (!state) return hold ? null : <BootScreen status={boot} error={error} onRetry={() => setAttempt((n) => n + 1)} />
  return <Ctx.Provider value={{ ...state, boot }}>{children}</Ctx.Provider>
}

export function useData(): DataContext {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useData fora do DataProvider')
  return ctx
}

export const useGateway = () => useData().backend.gateway
export const useReferenceData = () => useData().reference
