// Segurança no banco: RLS, permissões das RPCs e whitelist do gateway.
import { beforeAll, describe, expect, it } from 'vitest'
import { TABLES } from '@/db/contract'
import { createStaff, createTestDb, gatewayFor, type TestDb } from './helpers'

let db: TestDb
let adminId: string
let modId: string
let outsiderId: string

beforeAll(async () => {
  db = await createTestDb()
  adminId = await createStaff(db, 'admin')
  modId = await createStaff(db, 'moderador')
  // Conta autenticada sem papel de equipe (ex.: futuro login de profissional).
  const r = await db.query<{ id: string }>(
    `insert into profiles (email, full_name, role) values ('prof@teste.invalid', 'Conta de teste (profissional)', 'profissional') returning id`,
  )
  outsiderId = r.rows[0].id
})

describe('estrutura e carga oficial', () => {
  it('carrega os 52 municípios de Rondônia, todos com região de saúde e coordenada da sede', async () => {
    const r = await db.query<{ n: number; sem_regiao: number; sem_coord: number }>(
      `select count(*)::int n, count(*) filter (where health_region_id is null)::int sem_regiao,
              count(*) filter (where lat is null or lng is null)::int sem_coord from municipalities`,
    )
    expect(r.rows[0]).toEqual({ n: 52, sem_regiao: 0, sem_coord: 0 })
  })
  it('toda tabela exposta ao app tem RLS ligado', async () => {
    const r = await db.query<{ relname: string }>(
      `select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity and c.relname = any($1::text[])`,
      [[...TABLES]],
    )
    expect(r.rows.map((x) => x.relname)).toEqual([])
  })
})

describe('visitante (anon)', () => {
  const anon = () => gatewayFor(db)

  it('só vê profissionais validados e publicados', async () => {
    const { rows } = await anon().select<{ is_published: boolean; verification_status: string }>('professionals', {
      columns: ['is_published', 'verification_status'],
    })
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((p) => p.is_published && p.verification_status === 'validado')).toBe(true)
  })

  it('não lê solicitações, histórico nem conferências', async () => {
    for (const rel of ['change_requests', 'audit_logs', 'verification_records'] as const) {
      await expect(anon().select(rel)).rejects.toThrow(/Acesso negado/)
    }
  })

  it('não escreve diretamente em nenhuma tabela', async () => {
    await expect(anon().insert('campaigns', { title: 'x' })).rejects.toThrow()
    await expect(anon().update('municipalities', { id: 1100114 }, { name: 'X' })).rejects.toThrow(/Acesso negado/)
  })

  it('não executa RPCs administrativas', async () => {
    await expect(anon().rpc('pp_indicators', { p_include_demo: true })).rejects.toThrow(/Acesso negado/)
    await expect(anon().rpc('pp_purge_demo_data')).rejects.toThrow(/Acesso negado/)
    await expect(
      anon().rpc('pp_review_request', { p_request_id: '00000000-0000-0000-0000-000000000000', p_decision: 'aprovada' }),
    ).rejects.toThrow(/Acesso negado/)
  })

  it('o gateway recusa relações fora da lista (ex.: credenciais locais)', async () => {
    await expect(anon().select('local_credentials' as never)).rejects.toThrow(/não permitida/)
  })

  it('id de sessão malformado vale como visitante', async () => {
    const forged = gatewayFor(db, `${adminId}' or 1=1 --`)
    await expect(forged.rpc('pp_indicators', { p_include_demo: true })).rejects.toThrow(/Acesso negado/)
  })
})

describe('conta autenticada sem papel de equipe', () => {
  it('não altera território, profissionais nem contas', async () => {
    const gw = gatewayFor(db, outsiderId)
    expect(await gw.update('municipalities', { id: 1100114 }, { name: 'X' })).toEqual([])
    expect(await gw.update('professionals', { verification_status: 'validado' }, { is_published: false })).toEqual([])
    expect(await gw.update('profiles', { id: outsiderId }, { role: 'admin' })).toEqual([])
    await expect(gw.rpc('pp_purge_demo_data')).rejects.toThrow()
    const r = await db.query<{ name: string }>(`select name from municipalities where id = 1100114`)
    expect(r.rows[0].name).toBe('Jaru')
  })
})

describe('equipe', () => {
  it('moderadora não altera contas; administradora sim', async () => {
    expect(await gatewayFor(db, modId).update('profiles', { id: modId }, { role: 'admin' })).toEqual([])
    const changed = await gatewayFor(db, adminId).update<{ is_active: boolean }>('profiles', { id: modId }, { is_active: false })
    expect(changed[0].is_active).toBe(false)
    // Conta desativada perde o acesso às funções da equipe.
    await expect(gatewayFor(db, modId).rpc('pp_indicators', { p_include_demo: true })).rejects.toThrow()
    await gatewayFor(db, adminId).update('profiles', { id: modId }, { is_active: true })
  })

  it('ninguém escreve no histórico pela API', async () => {
    await expect(
      gatewayFor(db, adminId).insert('audit_logs', { action: 'UPDATE', entity_type: 'x' }),
    ).rejects.toThrow()
    expect(await gatewayFor(db, adminId).remove('audit_logs', { action: 'INSERT' })).toBe(0)
  })
})
