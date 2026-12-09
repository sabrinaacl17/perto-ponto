// Gateway sobre qualquer instância PGlite (no navegador via Web Worker ou em
// memória nos testes). Cada operação roda numa transação com o papel do
// visitante (anon) ou da pessoa logada (authenticated + pp.user_id), para que as
// políticas RLS e as checagens das RPCs valham exatamente como no Supabase.
import type { PGliteInterface, Transaction } from '@electric-sql/pglite'
import { DataError, type Gateway, type Relation, type RpcName, type Scalar, type SelectSpec, type Table } from './contract'
import { buildDelete, buildInsert, buildRpc, buildSelect, buildUpdate, type Built } from './sql'

export interface LocalContext {
  /** Id (profiles.id) da pessoa logada; ausente = visitante anônimo. */
  userId?: string | null
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** RPCs que só leem (ou cuja perda não importa): não exigem gravação imediata. */
const READ_ONLY_RPCS: ReadonlySet<RpcName> = new Set(['pp_public_stats', 'pp_indicators', 'pp_track_ad'])

export function translateError(e: unknown): DataError {
  if (e instanceof DataError) return e
  const err = e as { message?: string; code?: string; constraint?: string }
  const code = err?.code
  let message = err?.message ?? 'Erro inesperado no banco de dados.'
  if (code === '42501') message = message.startsWith('Acesso negado') ? message : 'Acesso negado para esta operação.'
  else if (code === '23505') message = message.includes('duplicate key') ? 'Registro já existente (dado duplicado).' : message
  else if (code === '23514') message = `Dados inválidos (${err.constraint ?? 'regra de validação'}).`
  else if (code === '23503') message = 'Registro relacionado não encontrado ou ainda em uso.'
  else if (code === '22P02') message = 'Formato de dado inválido.'
  return new DataError(message, code)
}

export class PGliteGateway implements Gateway {
  readonly mode = 'local' as const

  constructor(
    private readonly db: PGliteInterface,
    private readonly getContext: () => LocalContext = () => ({}),
    /** Chamado depois de cada escrita bem-sucedida (no navegador: grava no IndexedDB). */
    private readonly afterWrite: () => Promise<void> = async () => {},
  ) {}

  private async run<T>(built: Built): Promise<T[]> {
    const ctx = this.getContext()
    const userId = ctx.userId && UUID.test(ctx.userId) ? ctx.userId : null
    try {
      return await this.db.transaction(async (tx: Transaction) => {
        await tx.exec(userId ? 'set local role authenticated' : 'set local role anon')
        if (userId) await tx.query(`select set_config('pp.user_id', $1, true)`, [userId])
        const res = await tx.query<T>(built.sql, built.params)
        return res.rows
      })
    } catch (e) {
      throw translateError(e)
    }
  }

  async select<T>(rel: Relation, spec: SelectSpec = {}) {
    const rows = await this.run<T & { __total?: number }>(buildSelect(rel, spec))
    let count: number | undefined
    if (spec.count) {
      count = rows.length ? Number(rows[0].__total) : 0
      for (const r of rows) delete r.__total
    }
    return { rows: rows as T[], count }
  }

  async rpc<T>(fn: RpcName, args: Record<string, unknown> = {}) {
    const rows = await this.run<{ result: T }>(buildRpc(fn, args))
    if (!READ_ONLY_RPCS.has(fn)) await this.afterWrite()
    return rows[0]?.result as T
  }

  async insert<T>(table: Table, row: Record<string, unknown>) {
    const rows = await this.run<T>(buildInsert(table, row))
    await this.afterWrite()
    return rows[0]
  }

  async update<T>(table: Table, match: Record<string, Scalar>, patch: Record<string, unknown>) {
    const rows = await this.run<T>(buildUpdate(table, match, patch))
    await this.afterWrite()
    return rows
  }

  async remove(table: Table, match: Record<string, Scalar>) {
    const built = buildDelete(table, match)
    const ctx = this.getContext()
    const userId = ctx.userId && UUID.test(ctx.userId) ? ctx.userId : null
    let affected: number
    try {
      affected = await this.db.transaction(async (tx) => {
        await tx.exec(userId ? 'set local role authenticated' : 'set local role anon')
        if (userId) await tx.query(`select set_config('pp.user_id', $1, true)`, [userId])
        const res = await tx.query(built.sql, built.params)
        return res.affectedRows ?? 0
      })
    } catch (e) {
      throw translateError(e)
    }
    await this.afterWrite()
    return affected
  }
}
