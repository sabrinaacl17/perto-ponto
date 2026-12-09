// Busca territorial com os dados oficiais do seed (IBGE/DATASUS) e as regras
// de proximidade do app. Distâncias são em linha reta (haversine).
import { beforeAll, describe, expect, it } from 'vitest'
import { loadReference, type Reference } from '@/domain/reference'
import { placeFromKey, searchPlaces } from '@/domain/places'
import { professionalPresences, rankByProximity, searchWhat, whatFromKey } from '@/domain/search'
import type { ProfessionalCard } from '@/domain/types'
import { createStaff, createTestDb, gatewayFor, type TestDb } from './helpers'

let db: TestDb
let ref: Reference

beforeAll(async () => {
  db = await createTestDb()
  ref = await loadReference(gatewayFor(db))
})

async function publicProfessionals(specialtyIds: number[]) {
  return (await gatewayFor(db).select<ProfessionalCard>('v_professional_cards', {
    filters: [
      { col: 'is_published', op: 'is', value: true },
      { col: 'verification_status', op: 'eq', value: 'validado' },
      { col: 'public_specialty_ids', op: 'ov', value: specialtyIds },
    ],
  })).rows
}

describe('onde você está', () => {
  it('encontra municípios ignorando acentos e hífens', () => {
    expect(searchPlaces(ref, 'jaru')[0].place).toMatchObject({ kind: 'municipio', label: 'Jaru', key: 'm:1100114' })
    expect(searchPlaces(ref, 'ji parana')[0].place.label).toBe('Ji-Paraná')
    expect(searchPlaces(ref, 'guajara')[0].place.label).toBe('Guajará-Mirim')
  })
  it('encontra regiões de saúde', () => {
    const r = searchPlaces(ref, 'regiao cafe')
    expect(r.some((s) => s.place.kind === 'regiao' && s.place.label === 'Região Café')).toBe(true)
  })
  it('distrito sem coordenada própria é marcado como aproximado (usa a sede)', () => {
    for (const l of ref.localities.slice(0, 50)) {
      const p = placeFromKey(ref, `d:${l.id}`)!
      expect(p.approximate).toBe(l.lat == null || l.lng == null)
    }
  })
  it('chaves inválidas não viram lugar', () => {
    expect(placeFromKey(ref, 'm:999')).toBeNull()
    expect(placeFromKey(ref, 'x:1')).toBeNull()
    expect(placeFromKey(ref, null)).toBeNull()
  })
})

describe('o que procura', () => {
  it('linguagem simples leva à necessidade e à especialidade', () => {
    expect(searchWhat(ref, 'dor de cabeca')[0].key).toBe('n:dor-de-cabeca')
    expect(searchWhat(ref, 'neurologista').map((s) => s.key)).toContain('s:neurologia')
  })
  it('necessidade orienta especialidades sem diagnosticar', () => {
    const w = whatFromKey(ref, 'n:dor-de-cabeca')!
    expect(w.kind).toBe('necessidade')
    expect(w.specialtyIds).toContain(ref.specialtyBySlug.get('neurologia')!.id)
    expect(w.need?.red_flag ?? '').toMatch(/192/)
  })
  it('sugere tipos de estabelecimento: hospital, UBS, exames de imagem', () => {
    expect(searchWhat(ref, 'hospital').map((s) => s.key)).toContain('c:hospital')
    expect(searchWhat(ref, 'posto de saude').map((s) => s.key)).toContain('c:unidade_basica')
    expect(searchWhat(ref, 'ultrassom').map((s) => s.key)).toContain('c:imagem')
  })
})

describe('áreas do corpo', () => {
  it('seguem a ordem anatômica obrigatória do briefing, começando por Dermatologia', () => {
    const order = [
      'dermatologia', 'neurologia', 'oftalmologia', 'otologia', 'rinologia', 'odontologia', 'endocrinologia', 'cardiologia',
      'pneumologia', 'mastologia', 'gastroenterologia', 'hepatologia', 'coloproctologia', 'nefrologia', 'urologia', 'ginecologia', 'ortopedia',
      'reumatologia', 'angiologia',
    ]
    expect(ref.anatomical.slice(0, order.length).map((a) => a.slug)).toEqual(order)
  })
})

describe('Jaru + Neurologia', () => {
  it('sem neurologista publicado em Jaru: amplia o raio e ordena por distância em linha reta', async () => {
    const jaru = placeFromKey(ref, 'm:1100114')!
    const neuro = whatFromKey(ref, 's:neurologia')!
    const items = await publicProfessionals(neuro.specialtyIds)
    expect(items.length).toBeGreaterThan(0)

    const g = rankByProximity(items, (p) => professionalPresences(p, ref), jaru, ref, { nameOf: (p) => p.full_name })
    expect(g.local).toHaveLength(0)
    expect(g.expanded).toBe(true)
    expect(g.nearby.length).toBeGreaterThan(0)
    const d = g.nearby.map((r) => r.distanceKm as number)
    expect(d).toEqual([...d].sort((a, b) => a - b))
    if (g.radiusKm != null) expect(Math.max(...d)).toBeLessThanOrEqual(g.radiusKm)
    for (const r of g.nearby) expect(r.nearest?.municipalityId).not.toBe(1100114)
  })

  it('depois de aprovar o neurologista de Jaru (e conferir o RQE), ele aparece como local', async () => {
    const admin = gatewayFor(db, await createStaff(db, 'admin'))
    const jaruId = 1100114
    const neuroId = ref.specialtyBySlug.get('neurologia')!.id
    // Solicitação demonstrativa pendente de um neurologista em Jaru.
    const pending = await db.query<{ request_id: string; professional_id: string; cred_id: string }>(
      `select r.id request_id, p.id professional_id, c.id cred_id
       from change_requests r
       join professionals p on p.id = r.entity_id
       join professional_municipalities pm on pm.professional_id = p.id and pm.municipality_id = $1
       join professional_credentials c on c.professional_id = p.id and c.kind = 'rqe' and c.specialty_id = $2
       where r.status = 'pendente' and r.request_type = 'novo_profissional'`,
      [jaruId, neuroId],
    )
    expect(pending.rows).toHaveLength(1)
    const { request_id, professional_id, cred_id } = pending.rows[0]
    await admin.rpc('pp_review_request', { p_request_id: request_id, p_decision: 'aprovada' })
    await admin.rpc('pp_verify_credential', { p_credential_id: cred_id, p_result: 'aprovado', p_method: 'portal_cfm' })

    const items = await publicProfessionals([neuroId])
    const g = rankByProximity(items, (p) => professionalPresences(p, ref), placeFromKey(ref, 'm:1100114')!, ref)
    expect(g.local.map((r) => r.item.id)).toEqual([professional_id])
    expect(g.expanded).toBe(false)
  })
})
