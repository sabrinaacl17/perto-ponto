import { describe, expect, it } from 'vitest'
import catalogNeeds from '../../data/catalog/necessidades.json'
import { readFileSync } from 'node:fs'
import { ALERTS, BODY_POINTS, GUIDANCE, MENTAL_HEALTH, SOURCES, guidanceFor, isPublishable } from '@/domain/orientacao'

const all = [...GUIDANCE, MENTAL_HEALTH]

describe('base de orientações do explorador do corpo', () => {
  it('tem IDs únicos e todos os campos exigidos', () => {
    const ids = all.map((g) => g.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const g of all) {
      expect(g.situation).toBeTruthy()
      expect(g.guidance).toBeTruthy()
      expect(g.sources.length).toBeGreaterThan(0)
      expect('reviewedAt' in g && 'validatedBy' in g).toBe(true)
    }
  })

  it('só usa critérios de alerta e fontes existentes', () => {
    for (const g of all) {
      for (const q of g.questions) expect(ALERTS[q]).toBeDefined()
      if (g.immediate) expect(ALERTS[g.immediate]).toBeDefined()
      for (const s of g.sources) expect(SOURCES[s]).toBeDefined()
    }
    for (const a of Object.values(ALERTS)) for (const s of a.sources) expect(SOURCES[s]).toBeDefined()
  })

  it('aponta só para necessidades e especialidades do catálogo', () => {
    const needs = new Set((catalogNeeds as { slug: string }[]).map((n) => n.slug))
    // os slugs das especialidades são gerados no seed a partir do catálogo
    const seed = readFileSync('supabase/seed.sql', 'utf8')
    for (const g of all) {
      if (g.what.need) expect(needs, g.id).toContain(g.what.need)
      for (const s of g.what.specialties ?? []) expect(seed.includes(`'${s}'`), `${g.id} ${s}`).toBe(true)
    }
  })

  it('falta de ar e dor no peito sempre passam pelo 192 antes de qualquer especialidade', () => {
    const faltaDeAr = all.find((g) => g.situation === 'Falta de ar')!
    expect(faltaDeAr.immediate).toBe('falta-de-ar')
    const peito = all.find((g) => g.situation === 'Dor ou aperto no peito')!
    expect(peito.questions).toEqual(expect.arrayContaining(['dor-peito-subita', 'falta-de-ar', 'perda-consciencia']))
  })

  it('toda região do corpo tem ao menos uma situação', () => {
    for (const p of BODY_POINTS) for (const r of p.regions) expect(guidanceFor(r, true).length, r).toBeGreaterThan(0)
  })

  it('rascunhos sem validação profissional não são publicados fora da demonstração', () => {
    for (const g of all) if (g.status === 'rascunho') expect(isPublishable(g, false)).toBe(false)
  })

  it('os textos não fazem diagnóstico nem prescrição', () => {
    const text = all.flatMap((g) => [g.situation, g.guidance]).concat(Object.values(ALERTS).map((a) => a.question + a.summary)).join(' ').toLowerCase()
    for (const banned of ['você tem ', 'diagnóstico de', 'tome ', 'remédio para', 'dose', 'suspenda']) expect(text).not.toContain(banned)
  })
})
