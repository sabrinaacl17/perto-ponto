import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { SessionUser } from '@/db/contract'
import { useData } from '@/data/context'

interface AuthState {
  user: SessionUser | null
  loading: boolean
  needsSetup: boolean
  signIn: (email: string, password: string) => Promise<void>
  setupAdmin: (input: { fullName: string; email: string; password: string }) => Promise<void>
  signOut: () => Promise<void>
  refresh: () => Promise<void>
}

const Ctx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { backend } = useData()
  const qc = useQueryClient()
  const [user, setUser] = useState<SessionUser | null>(null)
  const [needsSetup, setNeedsSetup] = useState(false)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [u, setup] = await Promise.all([backend.auth.current(), backend.auth.needsSetup()])
      setUser(u)
      setNeedsSetup(setup)
    } finally {
      setLoading(false)
    }
  }, [backend])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      needsSetup,
      refresh,
      signIn: async (email, password) => {
        const u = await backend.auth.signIn(email, password)
        setUser(u)
        qc.removeQueries({ queryKey: ['admin'] })
      },
      setupAdmin: async (input) => {
        const u = await backend.auth.setupAdmin(input)
        setUser(u)
        setNeedsSetup(false)
      },
      signOut: async () => {
        await backend.auth.signOut()
        setUser(null)
        qc.removeQueries({ queryKey: ['admin'] })
      },
    }),
    [user, loading, needsSetup, refresh, backend, qc],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth fora do AuthProvider')
  return ctx
}

export function isStaff(u: SessionUser | null): boolean {
  return u?.role === 'admin' || u?.role === 'moderador'
}
