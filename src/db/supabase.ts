// Adaptador Supabase (opcional). Ativado só quando VITE_SUPABASE_URL e
// VITE_SUPABASE_ANON_KEY estão definidas. A chave "anon" é pública por desenho;
// a proteção dos dados vem das políticas RLS (supabase/migrations/*_rls.sql).
// Nunca coloque a chave service_role no front-end.
import type { SupabaseClient } from '@supabase/supabase-js'
import {
  assertIdent, assertRelation, assertTable, DataError, RPC_SIGNATURES,
  type AuthProvider, type Gateway, type Relation, type RpcName, type Scalar, type SelectSpec, type SessionUser, type Table,
} from './contract'

function fail(error: { message: string; code?: string } | null): never {
  throw new DataError(error?.message ?? 'Erro no Supabase', error?.code)
}

export class SupabaseGateway implements Gateway {
  readonly mode = 'supabase' as const
  constructor(private readonly sb: SupabaseClient) {}

  async select<T>(rel: Relation, spec: SelectSpec = {}) {
    assertRelation(rel)
    const cols = spec.columns?.length ? spec.columns.map(assertIdent).join(',') : '*'
    let q = this.sb.from(rel).select(cols, spec.count ? { count: 'exact' } : undefined)
    for (const f of spec.filters ?? []) {
      if (f.op === 'search') {
        const term = f.value.replace(/[,()*%]/g, ' ').trim()
        q = q.or(f.col.map((c) => `${assertIdent(c)}.ilike.*${term}*`).join(','))
        continue
      }
      const col = assertIdent(f.col)
      switch (f.op) {
        case 'eq': q = q.eq(col, f.value); break
        case 'neq': q = q.neq(col, f.value); break
        case 'gt': q = q.gt(col, f.value); break
        case 'gte': q = q.gte(col, f.value); break
        case 'lt': q = q.lt(col, f.value); break
        case 'lte': q = q.lte(col, f.value); break
        case 'in': q = q.in(col, f.value); break
        case 'ilike': q = q.ilike(col, f.value); break
        case 'is': q = q.is(col, f.value); break
        case 'not_is': q = q.not(col, 'is', null); break
        case 'ov': q = q.overlaps(col, f.value as string[]); break
        case 'cs': q = q.contains(col, f.value as string[]); break
      }
    }
    for (const o of spec.order ?? []) q = q.order(assertIdent(o.col), { ascending: o.asc !== false, nullsFirst: false })
    if (spec.limit != null) {
      const from = spec.offset ?? 0
      q = q.range(from, from + spec.limit - 1)
    }
    const { data, error, count } = await q
    if (error) fail(error)
    return { rows: (data ?? []) as T[], count: count ?? undefined }
  }

  async rpc<T>(fn: RpcName, args: Record<string, unknown> = {}) {
    if (!(fn in RPC_SIGNATURES)) throw new DataError(`Função não permitida: ${fn}`)
    const { data, error } = await this.sb.rpc(fn, args)
    if (error) fail(error)
    return data as T
  }

  async insert<T>(table: Table, row: Record<string, unknown>) {
    const { data, error } = await this.sb.from(assertTable(table)).insert(row).select().single()
    if (error) fail(error)
    return data as T
  }

  async update<T>(table: Table, match: Record<string, Scalar>, patch: Record<string, unknown>) {
    const { data, error } = await this.sb.from(assertTable(table)).update(patch).match(match).select()
    if (error) fail(error)
    return (data ?? []) as T[]
  }

  async remove(table: Table, match: Record<string, Scalar>) {
    const { error, count } = await this.sb.from(assertTable(table)).delete({ count: 'exact' }).match(match)
    if (error) fail(error)
    return count ?? 0
  }
}

export class SupabaseAuth implements AuthProvider {
  readonly mode = 'supabase' as const
  constructor(private readonly sb: SupabaseClient) {}

  async needsSetup() {
    // No Supabase a primeira administradora é promovida via SQL (ver docs).
    return false
  }

  async setupAdmin(): Promise<SessionUser> {
    throw new DataError('No Supabase, crie a conta pelo painel do Supabase e promova-a a admin via SQL (docs/implantacao.md).')
  }

  private async profile(userId: string): Promise<SessionUser | null> {
    const { data, error } = await this.sb.from('profiles').select('id,email,full_name,role,is_active').eq('id', userId).maybeSingle()
    if (error) fail(error)
    if (!data || !data.is_active) return null
    return { id: data.id, email: data.email, fullName: data.full_name, role: data.role }
  }

  async signIn(email: string, password: string) {
    const { data, error } = await this.sb.auth.signInWithPassword({ email, password })
    if (error || !data.user) throw new DataError('E-mail ou senha incorretos.')
    const p = await this.profile(data.user.id)
    if (!p) throw new DataError('Conta sem perfil ativo.')
    return p
  }

  async signOut() {
    await this.sb.auth.signOut()
  }

  async current() {
    const { data } = await this.sb.auth.getUser()
    return data.user ? this.profile(data.user.id) : null
  }

  async createStaff(): Promise<void> {
    throw new DataError('No Supabase, convide a pessoa pelo painel (Authentication) e ajuste o papel em profiles.')
  }

  async changePassword(_current: string, next: string) {
    const { error } = await this.sb.auth.updateUser({ password: next })
    if (error) fail(error)
  }
}
