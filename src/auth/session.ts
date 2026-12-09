import type { SessionUser } from '@/db/contract'

// Sessão do modo local: guardada apenas na aba (sessionStorage), expira em 8 h.
const KEY = 'pp.session'
const MAX_AGE_MS = 8 * 60 * 60 * 1000

interface Stored extends SessionUser {
  at: number
}

export const sessionStore = {
  get(): SessionUser | null {
    try {
      const raw = sessionStorage.getItem(KEY)
      if (!raw) return null
      const s = JSON.parse(raw) as Stored
      if (!s.id || Date.now() - s.at > MAX_AGE_MS) {
        sessionStorage.removeItem(KEY)
        return null
      }
      return { id: s.id, email: s.email, fullName: s.fullName, role: s.role }
    } catch {
      return null
    }
  },
  set(u: SessionUser) {
    sessionStorage.setItem(KEY, JSON.stringify({ ...u, at: Date.now() } satisfies Stored))
  },
  clear() {
    sessionStorage.removeItem(KEY)
  },
}
