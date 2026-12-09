// Montagem de SQL parametrizado para o modo local (PGlite).
// Identificadores passam por whitelist/regex; valores vão sempre como parâmetros.
import {
  assertIdent, assertRelation, assertTable, DataError, RPC_SIGNATURES,
  type Filter, type RpcName, type Scalar, type SelectSpec,
} from './contract'

export interface Built {
  sql: string
  params: unknown[]
}

function filterSql(f: Filter, params: unknown[]): string {
  const p = (v: unknown) => {
    params.push(v)
    return `$${params.length}`
  }
  if (f.op === 'search') {
    const cols = f.col.map(assertIdent)
    const term = `%${f.value.replace(/[\\%_]/g, (m) => `\\${m}`)}%`
    const ph = p(term)
    return `(${cols.map((c) => `pp_normalize(${c}::text) ilike pp_normalize(${ph})`).join(' or ')})`
  }
  const col = assertIdent(f.col)
  switch (f.op) {
    case 'eq': return `${col} = ${p(f.value)}`
    case 'neq': return `${col} is distinct from ${p(f.value)}`
    case 'gt': return `${col} > ${p(f.value)}`
    case 'gte': return `${col} >= ${p(f.value)}`
    case 'lt': return `${col} < ${p(f.value)}`
    case 'lte': return `${col} <= ${p(f.value)}`
    case 'in': {
      if (f.value.length === 0) return 'false'
      // Tipagem explícita: o PGlite não serializa arrays de uuid/enum sozinho.
      if (f.value.every((v) => typeof v === 'number')) {
        const allInt = f.value.every((v) => Number.isInteger(v))
        return `${col} = any(${p(f.value)}::${allInt ? 'bigint' : 'numeric'}[])`
      }
      return `${col}::text = any(${p(f.value.map(String))}::text[])`
    }
    case 'ilike': return `${col} ilike ${p(f.value)}`
    case 'is':
      if (f.value === null) return `${col} is null`
      return f.value ? `${col} is true` : `${col} is false`
    case 'not_is': return `${col} is not null`
    case 'ov':
      if (f.value.length === 0) return 'false'
      return `${col} && ${p(f.value)}`
    case 'cs': return `${col} @> ${p(f.value)}`
    default: {
      const never: never = f
      throw new DataError(`Filtro inválido: ${JSON.stringify(never)}`)
    }
  }
}

export function buildSelect(rel: string, spec: SelectSpec = {}): Built {
  const relation = assertRelation(rel)
  const params: unknown[] = []
  const cols = spec.columns?.length ? spec.columns.map(assertIdent).join(', ') : '*'
  const countCol = spec.count ? ', count(*) over() as __total' : ''
  const where = (spec.filters ?? []).map((f) => filterSql(f, params))
  const order = (spec.order ?? []).map((o) => `${assertIdent(o.col)} ${o.asc === false ? 'desc' : 'asc'} nulls last`)
  let sql = `select ${cols}${countCol} from ${relation}`
  if (where.length) sql += ` where ${where.join(' and ')}`
  if (order.length) sql += ` order by ${order.join(', ')}`
  if (spec.limit != null) {
    if (!Number.isInteger(spec.limit) || spec.limit < 0) throw new DataError('limit inválido')
    sql += ` limit ${spec.limit}`
  }
  if (spec.offset != null) {
    if (!Number.isInteger(spec.offset) || spec.offset < 0) throw new DataError('offset inválido')
    sql += ` offset ${spec.offset}`
  }
  return { sql, params }
}

export function buildRpc(fn: string, args: Record<string, unknown> = {}): Built {
  if (!(fn in RPC_SIGNATURES)) throw new DataError(`Função não permitida: ${fn}`)
  const sig = RPC_SIGNATURES[fn as RpcName] as ReadonlyArray<readonly [string, string]>
  const params: unknown[] = []
  const parts: string[] = []
  for (const key of Object.keys(args)) {
    if (!sig.some(([name]) => name === key)) throw new DataError(`Parâmetro desconhecido para ${fn}: ${key}`)
  }
  for (const [name, type] of sig) {
    if (!(name in args) || args[name] === undefined) continue
    const v = args[name]
    params.push(type === 'jsonb' && v !== null ? JSON.stringify(v) : v)
    parts.push(`${name} => $${params.length}::${type}`)
  }
  return { sql: `select ${fn}(${parts.join(', ')}) as result`, params }
}

function rowValue(v: unknown): unknown {
  // Objetos simples vão para colunas jsonb; arrays e escalares seguem como estão.
  if (v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date)) return JSON.stringify(v)
  return v
}

export function buildInsert(table: string, row: Record<string, unknown>): Built {
  const t = assertTable(table)
  const keys = Object.keys(row).filter((k) => row[k] !== undefined).map(assertIdent)
  if (!keys.length) throw new DataError('Nada para inserir')
  const params = keys.map((k) => rowValue(row[k]))
  return {
    sql: `insert into ${t} (${keys.join(', ')}) values (${keys.map((_, i) => `$${i + 1}`).join(', ')}) returning *`,
    params,
  }
}

function matchSql(match: Record<string, Scalar>, params: unknown[]): string {
  const keys = Object.keys(match).map(assertIdent)
  if (!keys.length) throw new DataError('Operação sem critério de seleção não é permitida')
  return keys.map((k) => {
    params.push(match[k])
    return `${k} = $${params.length}`
  }).join(' and ')
}

export function buildUpdate(table: string, match: Record<string, Scalar>, patch: Record<string, unknown>): Built {
  const t = assertTable(table)
  const params: unknown[] = []
  const sets = Object.keys(patch).filter((k) => patch[k] !== undefined).map((k) => {
    params.push(rowValue(patch[k]))
    return `${assertIdent(k)} = $${params.length}`
  })
  if (!sets.length) throw new DataError('Nada para atualizar')
  return { sql: `update ${t} set ${sets.join(', ')} where ${matchSql(match, params)} returning *`, params }
}

export function buildDelete(table: string, match: Record<string, Scalar>): Built {
  const t = assertTable(table)
  const params: unknown[] = []
  return { sql: `delete from ${t} where ${matchSql(match, params)}`, params }
}
