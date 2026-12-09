// Autenticação do modo local (demonstração/desenvolvimento).
// ATENÇÃO: como o banco inteiro roda no navegador, quem controla o computador
// controla os dados. Em produção use o Supabase Auth (ver docs/seguranca-lgpd.md).
import type { PGliteInterface } from '@electric-sql/pglite'
import { DataError, type AuthProvider, type SessionUser } from '@/db/contract'
import { hashPassword, passwordProblems, safeEqual } from './password'
import { sessionStore } from './session'

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const failures = { count: 0, until: 0 }

interface Row {
  id: string
  email: string
  full_name: string
  role: SessionUser['role']
  is_active: boolean
  password_hash: string
  salt: string
  iterations: number
}

function toSession(r: Pick<Row, 'id' | 'email' | 'full_name' | 'role'>): SessionUser {
  return { id: r.id, email: r.email, fullName: r.full_name, role: r.role }
}

export class LocalAuth implements AuthProvider {
  readonly mode = 'local' as const

  constructor(
    private readonly db: PGliteInterface,
    /** Grava no IndexedDB após criar contas ou trocar senha (ver db/flush.ts). */
    private readonly afterWrite: () => Promise<void> = async () => {},
  ) {}

  async needsSetup() {
    const r = await this.db.query<{ n: number }>(
      `select count(*)::int as n from profiles p join local_credentials c on c.profile_id = p.id
       where p.role = 'admin' and p.is_active`,
    )
    return (r.rows[0]?.n ?? 0) === 0
  }

  private async createAccount(input: { fullName: string; email: string; password: string; role: 'admin' | 'moderador' }, actorId: string | null) {
    const email = input.email.trim().toLowerCase()
    const fullName = input.fullName.trim()
    if (!fullName) throw new DataError('Informe o nome.')
    if (!EMAIL.test(email)) throw new DataError('Informe um e-mail válido.')
    const problem = passwordProblems(input.password)
    if (problem) throw new DataError(problem)
    const { hash, salt, iterations } = await hashPassword(input.password)
    const user = await this.db.transaction(async (tx) => {
      if (actorId) await tx.query(`select set_config('pp.user_id', $1, true)`, [actorId])
      await tx.query(`select set_config('pp.audit_context', 'conta_equipe', true)`)
      const exists = await tx.query(`select 1 from profiles where email = $1`, [email])
      if (exists.rows.length) throw new DataError('Já existe uma conta com este e-mail.')
      const p = await tx.query<{ id: string; email: string; full_name: string; role: SessionUser['role'] }>(
        `insert into profiles (email, full_name, role) values ($1, $2, $3) returning id, email, full_name, role`,
        [email, fullName, input.role],
      )
      await tx.query(
        `insert into local_credentials (profile_id, password_hash, salt, iterations) values ($1, $2, $3, $4)`,
        [p.rows[0].id, hash, salt, iterations],
      )
      return toSession(p.rows[0])
    })
    await this.afterWrite()
    return user
  }

  async setupAdmin(input: { fullName: string; email: string; password: string }) {
    if (!(await this.needsSetup())) throw new DataError('A conta administrativa já foi criada. Entre com e-mail e senha.')
    const user = await this.createAccount({ ...input, role: 'admin' }, null)
    sessionStore.set(user)
    return user
  }

  async signIn(email: string, password: string) {
    if (Date.now() < failures.until) {
      const s = Math.ceil((failures.until - Date.now()) / 1000)
      throw new DataError(`Muitas tentativas. Aguarde ${s} s e tente novamente.`)
    }
    const r = await this.db.query<Row>(
      `select p.id, p.email, p.full_name, p.role, p.is_active, c.password_hash, c.salt, c.iterations
       from profiles p join local_credentials c on c.profile_id = p.id where p.email = $1`,
      [email.trim().toLowerCase()],
    )
    const row = r.rows[0]
    // Calcula o hash mesmo sem usuário, para não revelar quais e-mails existem.
    const check = await hashPassword(password, row?.salt ?? 'AAAAAAAAAAAAAAAAAAAAAA==', row?.iterations ?? 600_000)
    if (!row || !row.is_active || !safeEqual(check.hash, row.password_hash)) {
      failures.count += 1
      if (failures.count >= 5) {
        failures.until = Date.now() + 30_000
        failures.count = 0
      }
      throw new DataError('E-mail ou senha incorretos.')
    }
    failures.count = 0
    const user = toSession(row)
    sessionStore.set(user)
    return user
  }

  async signOut() {
    sessionStore.clear()
  }

  async current() {
    const s = sessionStore.get()
    if (!s) return null
    const r = await this.db.query<Row>(`select id, email, full_name, role, is_active from profiles where id = $1`, [s.id])
    const row = r.rows[0]
    if (!row || !row.is_active) {
      sessionStore.clear()
      return null
    }
    return toSession(row)
  }

  async createStaff(input: { fullName: string; email: string; password: string; role: 'admin' | 'moderador' }) {
    const me = await this.current()
    if (!me || me.role !== 'admin') throw new DataError('Apenas administradoras podem criar contas da equipe.')
    await this.createAccount(input, me.id)
  }

  async changePassword(current: string, next: string) {
    const me = await this.current()
    if (!me) throw new DataError('Sessão expirada. Entre novamente.')
    await this.signIn(me.email, current)
    const problem = passwordProblems(next)
    if (problem) throw new DataError(problem)
    const { hash, salt, iterations } = await hashPassword(next)
    await this.db.query(
      `update local_credentials set password_hash = $2, salt = $3, iterations = $4, updated_at = now() where profile_id = $1`,
      [me.id, hash, salt, iterations],
    )
    await this.afterWrite()
  }
}
