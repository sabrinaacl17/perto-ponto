// Contrato de acesso a dados, comum ao modo local (PGlite) e ao Supabase.
// As telas nunca escrevem SQL: usam select/rpc/insert/update/remove sobre
// relações e funções de uma lista fechada (whitelist).

export const TABLES = [
  'health_macro_regions', 'health_regions', 'municipalities', 'localities', 'profiles',
  'specialties', 'anatomical_regions', 'anatomical_specialties', 'health_needs',
  'health_need_specialties', 'service_modalities', 'establishment_types', 'establishments',
  'establishment_specialties', 'establishment_modalities', 'professionals',
  'professional_credentials', 'credential_documents', 'professional_specialties',
  'professional_establishments', 'professional_municipalities', 'professional_modalities',
  'schedules', 'campaigns', 'coupons', 'advertisements', 'verification_records',
  'change_requests', 'audit_logs',
] as const

export const VIEWS = ['v_schedules', 'v_professional_presence', 'v_professional_cards', 'v_establishment_cards'] as const

export type Table = (typeof TABLES)[number]
export type Relation = Table | (typeof VIEWS)[number]

/** Assinaturas das funções RPC expostas (nome do parâmetro, tipo SQL). */
export const RPC_SIGNATURES = {
  pp_public_stats: [],
  pp_track_ad: [['p_ad_id', 'uuid'], ['p_kind', 'text']],
  pp_submit_professional: [['payload', 'jsonb']],
  pp_submit_establishment: [['payload', 'jsonb']],
  pp_submit_change_request: [
    ['p_type', 'text'], ['p_entity_id', 'uuid'], ['p_payload', 'jsonb'],
    ['p_name', 'text'], ['p_email', 'text'], ['p_phone', 'text'],
  ],
  pp_review_request: [['p_request_id', 'uuid'], ['p_decision', 'text'], ['p_notes', 'text']],
  pp_verify_credential: [['p_credential_id', 'uuid'], ['p_result', 'check_result'], ['p_method', 'text'], ['p_notes', 'text']],
  pp_verify_registry: [['p_professional_id', 'uuid'], ['p_result', 'check_result'], ['p_method', 'text'], ['p_notes', 'text']],
  pp_set_professional_status: [['p_id', 'uuid'], ['p_status', 'verification_status'], ['p_publish', 'boolean'], ['p_notes', 'text']],
  pp_set_schedule_status: [['p_schedule_id', 'uuid'], ['p_status', 'schedule_status'], ['p_slots_until', 'date']],
  pp_admin_save_professional: [['payload', 'jsonb']],
  pp_admin_save_establishment: [['payload', 'jsonb']],
  pp_purge_demo_data: [],
  pp_indicators: [['p_include_demo', 'boolean']],
} as const satisfies Record<string, ReadonlyArray<readonly [string, string]>>

export type RpcName = keyof typeof RPC_SIGNATURES

export type Scalar = string | number | boolean
export type Filter =
  | { col: string; op: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte'; value: Scalar }
  | { col: string; op: 'in'; value: Scalar[] }
  | { col: string; op: 'ilike'; value: string }
  | { col: string; op: 'is'; value: null | boolean }
  | { col: string; op: 'not_is'; value: null }
  /** ov = arrays se sobrepõem (&&); cs = array contém (@>) */
  | { col: string; op: 'ov' | 'cs'; value: Scalar[] }
  /** Busca textual em várias colunas (OR de ILIKE) */
  | { col: string[]; op: 'search'; value: string }

export interface SelectSpec {
  columns?: string[]
  filters?: Filter[]
  order?: { col: string; asc?: boolean }[]
  limit?: number
  offset?: number
  /** Retorna também o total de linhas (ignorando limit/offset). */
  count?: boolean
}

export interface SelectResult<T> {
  rows: T[]
  count?: number
}

export interface SessionUser {
  id: string
  email: string
  fullName: string
  role: 'admin' | 'moderador' | 'profissional' | 'estabelecimento' | 'anunciante'
}

export interface Gateway {
  readonly mode: 'local' | 'supabase'
  select<T = Record<string, unknown>>(rel: Relation, spec?: SelectSpec): Promise<SelectResult<T>>
  rpc<T = unknown>(fn: RpcName, args?: Record<string, unknown>): Promise<T>
  insert<T = Record<string, unknown>>(table: Table, row: Record<string, unknown>): Promise<T>
  update<T = Record<string, unknown>>(table: Table, match: Record<string, Scalar>, patch: Record<string, unknown>): Promise<T[]>
  remove(table: Table, match: Record<string, Scalar>): Promise<number>
}

export interface AuthProvider {
  readonly mode: 'local' | 'supabase'
  /** Modo local: ainda não existe nenhuma conta administrativa? */
  needsSetup(): Promise<boolean>
  setupAdmin(input: { fullName: string; email: string; password: string }): Promise<SessionUser>
  signIn(email: string, password: string): Promise<SessionUser>
  signOut(): Promise<void>
  current(): Promise<SessionUser | null>
  createStaff(input: { fullName: string; email: string; password: string; role: 'admin' | 'moderador' }): Promise<void>
  changePassword(current: string, next: string): Promise<void>
}

export class DataError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message)
    this.name = 'DataError'
  }
}

const IDENT = /^[a-z_][a-z0-9_]*$/

export function assertIdent(name: string): string {
  if (!IDENT.test(name)) throw new DataError(`Identificador inválido: ${name}`)
  return name
}

export function assertRelation(rel: string): Relation {
  if (!(TABLES as readonly string[]).includes(rel) && !(VIEWS as readonly string[]).includes(rel)) {
    throw new DataError(`Relação não permitida: ${rel}`)
  }
  return rel as Relation
}

export function assertTable(rel: string): Table {
  if (!(TABLES as readonly string[]).includes(rel)) throw new DataError(`Tabela não permitida: ${rel}`)
  return rel as Table
}
