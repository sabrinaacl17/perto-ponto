// Escolhe o backend: Supabase (se configurado) ou banco local no navegador.
import type { AuthProvider, Gateway } from './contract'
import { sessionStore } from '@/auth/session'

export interface Backend {
  mode: 'local' | 'supabase'
  gateway: Gateway
  auth: AuthProvider
}

let backend: Promise<Backend> | null = null

export const supabaseConfigured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)

export function getBackend(): Promise<Backend> {
  if (!backend) {
    backend = (async (): Promise<Backend> => {
      if (supabaseConfigured) {
        const [{ createClient }, { SupabaseGateway, SupabaseAuth }] = await Promise.all([
          import('@supabase/supabase-js'),
          import('./supabase'),
        ])
        const sb = createClient(import.meta.env.VITE_SUPABASE_URL as string, import.meta.env.VITE_SUPABASE_ANON_KEY as string)
        return { mode: 'supabase', gateway: new SupabaseGateway(sb), auth: new SupabaseAuth(sb) }
      }
      const [{ openLocalDb }, { PGliteGateway }, { LocalAuth }, { flushLocalDb }] = await Promise.all([
        import('./local'),
        import('./pglite-gateway'),
        import('@/auth/local-auth'),
        import('./flush'),
      ])
      const db = await openLocalDb()
      const afterWrite = () => flushLocalDb()
      return {
        mode: 'local',
        gateway: new PGliteGateway(db, () => ({ userId: sessionStore.get()?.id ?? null }), afterWrite),
        auth: new LocalAuth(db, afterWrite),
      }
    })()
    backend.catch(() => {
      backend = null
    })
  }
  return backend
}
