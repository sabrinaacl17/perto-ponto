// Fluxo completo: cadastro público -> regras do CFM -> análise -> RQE -> edição -> histórico.
import { beforeAll, describe, expect, it } from 'vitest'
import type { ProfessionalCard } from '@/domain/types'
import { createStaff, createTestDb, gatewayFor, municipalityId, specialtyId, type TestDb } from './helpers'

let db: TestDb
let adminId: string
let neuro: number
let cardio: number
let pediatria: number
let clinica: number
let jaru: number

const requester = { name: 'Pessoa de teste', email: 'teste@exemplo.invalid' }

function medico(over: Record<string, unknown> = {}) {
  return {
    consent: true,
    full_name: 'Profissional de Teste Automatizado',
    category: 'medico',
    council_number: `TESTE-${Math.random().toString(36).slice(2, 8)}`,
    council_uf: 'RO',
    specialty_ids: [neuro],
    credentials: [{ kind: 'rqe', title: 'RQE em neurologia', registry_number: 'TESTE-R1', registry_uf: 'RO', specialty_id: neuro }],
    municipality_ids: [jaru],
    schedules: [{ municipality_id: jaru, weekday: 1, start_time: '08:00', end_time: '12:00' }],
    requester,
    ...over,
  }
}

beforeAll(async () => {
  db = await createTestDb()
  adminId = await createStaff(db, 'admin')
  neuro = await specialtyId(db, 'neurologia')
  cardio = await specialtyId(db, 'cardiologia')
  pediatria = await specialtyId(db, 'pediatria')
  clinica = await specialtyId(db, 'clinica-medica')
  jaru = await municipalityId(db, 'Jaru')
})

describe('regras do CFM no cadastro público', () => {
  const anon = () => gatewayFor(db)

  it('exige autorização de publicação (LGPD)', async () => {
    await expect(anon().rpc('pp_submit_professional', { payload: medico({ consent: false }) })).rejects.toThrow(/autorizar/)
  })

  it('médico divulga no máximo 2 especialidades', async () => {
    const ids = [neuro, cardio, pediatria]
    const creds = ids.map((id, i) => ({ kind: 'rqe', title: 'RQE', registry_number: `R${i}`, registry_uf: 'RO', specialty_id: id }))
    await expect(anon().rpc('pp_submit_professional', { payload: medico({ specialty_ids: ids, credentials: creds }) })).rejects.toThrow(/até 2 especialidades/)
  })

  it('especialidade médica sem número de RQE é recusada', async () => {
    await expect(anon().rpc('pp_submit_professional', { payload: medico({ credentials: [] }) })).rejects.toThrow(/RQE/)
    const posGrad = [{ kind: 'pos_graduacao', title: 'Pós-graduação em neurologia', specialty_id: neuro }]
    await expect(anon().rpc('pp_submit_professional', { payload: medico({ credentials: posGrad }) })).rejects.toThrow(/RQE/)
  })
})

describe('do cadastro à publicação', () => {
  let profId: string

  it('cadastro público entra pendente, oculto e gera solicitação', async () => {
    profId = await gatewayFor(db).rpc<string>('pp_submit_professional', { payload: medico() })
    const visible = await gatewayFor(db).select('professionals', { filters: [{ col: 'id', op: 'eq', value: profId }] })
    expect(visible.rows).toHaveLength(0)
    const admin = gatewayFor(db, adminId)
    const p = (await admin.select<{ verification_status: string; is_published: boolean; data_origin: string }>('professionals', {
      filters: [{ col: 'id', op: 'eq', value: profId }],
    })).rows[0]
    expect(p).toMatchObject({ verification_status: 'pendente', is_published: false, data_origin: 'cadastro_proprio' })
    const req = await admin.select<{ status: string; requester_email: string }>('change_requests', { filters: [{ col: 'entity_id', op: 'eq', value: profId }] })
    expect(req.rows[0]).toMatchObject({ status: 'pendente', requester_email: requester.email })
  })

  it('registro duplicado no conselho é recusado', async () => {
    const r = await db.query<{ council_number: string }>(`select council_number from professionals where id = $1`, [profId])
    await expect(
      gatewayFor(db).rpc('pp_submit_professional', { payload: medico({ council_number: r.rows[0].council_number }) }),
    ).rejects.toThrow(/Já existe um cadastro/)
  })

  it('rejeitar exige decisão válida; aprovar publica', async () => {
    const admin = gatewayFor(db, adminId)
    const req = (await admin.select<{ id: string }>('change_requests', { filters: [{ col: 'entity_id', op: 'eq', value: profId }] })).rows[0]
    await expect(admin.rpc('pp_review_request', { p_request_id: req.id, p_decision: 'talvez' })).rejects.toThrow(/Decisão inválida/)
    await admin.rpc('pp_review_request', { p_request_id: req.id, p_decision: 'aprovada', p_notes: 'teste' })
    await expect(admin.rpc('pp_review_request', { p_request_id: req.id, p_decision: 'aprovada' })).rejects.toThrow(/já foi analisada/)
    const pub = await gatewayFor(db).select('professionals', { filters: [{ col: 'id', op: 'eq', value: profId }] })
    expect(pub.rows).toHaveLength(1)
  })

  it('especialidade só aparece ao público depois do RQE conferido', async () => {
    const card = async () =>
      (await gatewayFor(db).select<ProfessionalCard>('v_professional_cards', { filters: [{ col: 'id', op: 'eq', value: profId }] })).rows[0]
    expect((await card()).public_specialty_ids).not.toContain(neuro)

    const admin = gatewayFor(db, adminId)
    const cred = (await admin.select<{ id: string }>('professional_credentials', {
      filters: [{ col: 'professional_id', op: 'eq', value: profId }, { col: 'kind', op: 'eq', value: 'rqe' }],
    })).rows[0]
    await admin.rpc('pp_verify_credential', { p_credential_id: cred.id, p_result: 'aprovado', p_method: 'portal_cfm' })
    expect((await card()).public_specialty_ids).toContain(neuro)
  })

  it('editar o número de um RQE conferido volta o título para pendente', async () => {
    const admin = gatewayFor(db, adminId)
    const cred = (await admin.select<Record<string, unknown>>('professional_credentials', {
      filters: [{ col: 'professional_id', op: 'eq', value: profId }],
    })).rows[0]
    const base = await savePayload(profId)

    // Salvar sem mudar o RQE mantém a conferência.
    await admin.rpc('pp_admin_save_professional', { payload: base })
    expect(await credStatus(cred.id as string)).toBe('validado')

    // Mudar o número invalida a conferência e a especialidade sai do público.
    const changed = { ...base, credentials: [{ ...base.credentials[0], registry_number: 'TESTE-R2' }] }
    await admin.rpc('pp_admin_save_professional', { payload: changed })
    expect(await credStatus(cred.id as string)).toBe('pendente')
    const card = (await gatewayFor(db).select<ProfessionalCard>('v_professional_cards', { filters: [{ col: 'id', op: 'eq', value: profId }] })).rows[0]
    expect(card.public_specialty_ids).not.toContain(neuro)
  })

  it('agenda confirmada volta a "informada" se mudar dia, horário ou local', async () => {
    const admin = gatewayFor(db, adminId)
    const s = (await admin.select<{ id: string }>('schedules', { filters: [{ col: 'professional_id', op: 'eq', value: profId }] })).rows[0]
    await admin.rpc('pp_set_schedule_status', { p_schedule_id: s.id, p_status: 'confirmada' })
    expect(await schedStatus(s.id)).toBe('confirmada')

    const base = await savePayload(profId)
    await admin.rpc('pp_admin_save_professional', { payload: base })
    expect(await schedStatus(s.id)).toBe('confirmada')

    await admin.rpc('pp_admin_save_professional', { payload: { ...base, schedules: [{ ...base.schedules[0], start_time: '09:00' }] } })
    expect(await schedStatus(s.id)).toBe('informada')
  })

  it('publicar exige situação "validado"', async () => {
    const admin = gatewayFor(db, adminId)
    await admin.rpc('pp_set_professional_status', { p_id: profId, p_status: 'em_analise', p_publish: true })
    const r = await db.query<{ is_published: boolean }>(`select is_published from professionals where id = $1`, [profId])
    expect(r.rows[0].is_published).toBe(false)
  })

  it('o histórico registra quem alterou e o que mudou', async () => {
    const logs = await gatewayFor(db, adminId).select<{ action: string; actor_id: string | null; context: string | null; old_data: unknown; new_data: unknown }>(
      'audit_logs',
      { filters: [{ col: 'entity_type', op: 'eq', value: 'professionals' }, { col: 'entity_id', op: 'eq', value: profId }] },
    )
    const actions = logs.rows.map((l) => l.action)
    expect(actions).toContain('INSERT')
    expect(actions).toContain('UPDATE')
    expect(actions).toContain('SAVE')
    const review = logs.rows.find((l) => l.context?.startsWith('revisao_solicitacao'))
    expect(review?.actor_id).toBe(adminId)
    expect(review?.old_data).toBeTruthy()
    expect(review?.new_data).toBeTruthy()
  })
})

describe('médico sem RQE e pós-graduação', () => {
  it('"Clínica médica" também é especialidade e exige RQE', async () => {
    await expect(
      gatewayFor(db).rpc('pp_submit_professional', { payload: medico({ specialty_ids: [clinica], credentials: [] }) }),
    ).rejects.toThrow(/RQE/)
  })

  it('sem RQE: "Atendimento médico geral"; a pós-graduação fica como título, nunca como especialidade', async () => {
    const geral = await specialtyId(db, 'atendimento-medico-geral')
    const id = await gatewayFor(db).rpc<string>('pp_submit_professional', {
      payload: medico({
        specialty_ids: [geral],
        credentials: [{ kind: 'pos_graduacao', title: 'Pós-graduação em neurologia', specialty_id: neuro }],
      }),
    })
    const admin = gatewayFor(db, adminId)
    const req = (await admin.select<{ id: string }>('change_requests', { filters: [{ col: 'entity_id', op: 'eq', value: id }] })).rows[0]
    await admin.rpc('pp_review_request', { p_request_id: req.id, p_decision: 'aprovada' })
    const card = (await gatewayFor(db).select<ProfessionalCard>('v_professional_cards', { filters: [{ col: 'id', op: 'eq', value: id }] })).rows[0]
    expect(card.public_specialty_ids).toEqual([geral])
    expect(card.public_specialty_ids).not.toContain(neuro)
  })
})

describe('dados demonstrativos', () => {
  it('a remoção apaga só o que é demonstrativo e informa as contagens', async () => {
    const admin = gatewayFor(db, adminId)
    const before = await db.query<{ cnes: number; real: number }>(
      `select (select count(*)::int from establishments where data_origin = 'importado_cnes') cnes,
              (select count(*)::int from professionals where data_origin <> 'demonstrativo') real`,
    )
    const r = await admin.rpc<Record<string, number>>('pp_purge_demo_data')
    expect(r.professionals).toBeGreaterThan(0)
    const after = await db.query<{ demo: number; cnes: number; real: number }>(
      `select (select count(*)::int from professionals where data_origin = 'demonstrativo')
            + (select count(*)::int from establishments where data_origin = 'demonstrativo') demo,
              (select count(*)::int from establishments where data_origin = 'importado_cnes') cnes,
              (select count(*)::int from professionals where data_origin <> 'demonstrativo') real`,
    )
    expect(after.rows[0].demo).toBe(0)
    expect(after.rows[0].cnes).toBe(before.rows[0].cnes)
    expect(after.rows[0].real).toBe(before.rows[0].real)
  })

  it('moderadora não pode remover dados demonstrativos', async () => {
    const mod = await createStaff(db, 'moderador', 'mod2@teste.invalid')
    await expect(gatewayFor(db, mod).rpc('pp_purge_demo_data')).rejects.toThrow()
  })
})

// ---------------------------------------------------------------------------
async function credStatus(id: string) {
  return (await db.query<{ s: string }>(`select verification_status::text s from professional_credentials where id = $1`, [id])).rows[0].s
}

async function schedStatus(id: string) {
  return (await db.query<{ s: string }>(`select status::text s from schedules where id = $1`, [id])).rows[0].s
}

/** Monta o payload do editor a partir do que está salvo (como faz o painel). */
async function savePayload(id: string) {
  const p = (await db.query<Record<string, unknown>>(`select * from professionals where id = $1`, [id])).rows[0]
  const creds = (await db.query<Record<string, unknown>>(
    `select id, kind::text, title, institution, registry_number, registry_uf, specialty_id, year_start, year_end
     from professional_credentials where professional_id = $1`, [id])).rows
  const specs = (await db.query<{ specialty_id: number }>(`select specialty_id from professional_specialties where professional_id = $1`, [id])).rows
  const munis = (await db.query<{ municipality_id: number }>(`select municipality_id from professional_municipalities where professional_id = $1`, [id])).rows
  const scheds = (await db.query<Record<string, unknown>>(
    `select id, municipality_id, establishment_id, weekday, to_char(start_time, 'HH24:MI') start_time,
            to_char(end_time, 'HH24:MI') end_time, frequency, notes from schedules where professional_id = $1`, [id])).rows
  return {
    id,
    full_name: p.full_name,
    category: p.category,
    council_number: p.council_number,
    council_uf: p.council_uf,
    verification_status: p.verification_status,
    is_published: p.is_published,
    specialty_ids: specs.map((s) => s.specialty_id),
    municipality_ids: munis.map((m) => m.municipality_id),
    credentials: creds,
    schedules: scheds,
  } as { credentials: Record<string, unknown>[]; schedules: Record<string, unknown>[] } & Record<string, unknown>
}
