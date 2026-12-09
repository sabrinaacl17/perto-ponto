import { describe, expect, it } from 'vitest'
import { DataError } from '@/db/contract'
import { buildDelete, buildInsert, buildRpc, buildSelect, buildUpdate } from '@/db/sql'

describe('buildSelect', () => {
  it('monta select parametrizado com filtros, ordem, limite e contagem', () => {
    const b = buildSelect('v_professional_cards', {
      columns: ['id', 'full_name'],
      filters: [
        { col: 'is_published', op: 'is', value: true },
        { col: 'verification_status', op: 'eq', value: 'validado' },
      ],
      order: [{ col: 'full_name' }],
      limit: 10,
      offset: 20,
      count: true,
    })
    expect(b.sql).toBe(
      'select id, full_name, count(*) over() as __total from v_professional_cards where is_published is true and verification_status = $1 order by full_name asc nulls last limit 10 offset 20',
    )
    expect(b.params).toEqual(['validado'])
  })

  it('"in" usa cast explícito (bigint, numeric ou text)', () => {
    expect(buildSelect('municipalities', { filters: [{ col: 'id', op: 'in', value: [1, 2] }] }).sql).toContain('id = any($1::bigint[])')
    expect(buildSelect('municipalities', { filters: [{ col: 'lat', op: 'in', value: [1.5] }] }).sql).toContain('lat = any($1::numeric[])')
    const t = buildSelect('establishments', { filters: [{ col: 'id', op: 'in', value: ['a', 'b'] }] })
    expect(t.sql).toContain('id::text = any($1::text[])')
    expect(t.params).toEqual([['a', 'b']])
  })

  it('"in" e "ov" vazios não retornam nada', () => {
    expect(buildSelect('municipalities', { filters: [{ col: 'id', op: 'in', value: [] }] }).sql).toContain('where false')
    expect(buildSelect('v_professional_cards', { filters: [{ col: 'public_specialty_ids', op: 'ov', value: [] }] }).sql).toContain('where false')
  })

  it('busca textual escapa curingas e normaliza acentos no banco', () => {
    const b = buildSelect('establishments', { filters: [{ col: ['name', 'cnes_code'], op: 'search', value: '50%_off' }] })
    expect(b.sql).toContain('pp_normalize(name::text) ilike pp_normalize($1) or pp_normalize(cnes_code::text) ilike pp_normalize($1)')
    expect(b.params).toEqual(['%50\\%\\_off%'])
  })

  it('recusa relações fora da lista e identificadores suspeitos', () => {
    expect(() => buildSelect('local_credentials')).toThrow(DataError)
    expect(() => buildSelect('pg_roles')).toThrow(DataError)
    expect(() => buildSelect('professionals', { columns: ['id; drop table x'] })).toThrow(DataError)
    expect(() => buildSelect('professionals', { order: [{ col: 'name desc' }] })).toThrow(DataError)
    expect(() => buildSelect('professionals', { limit: -1 })).toThrow(DataError)
    expect(() => buildSelect('professionals', { limit: 1.5 })).toThrow(DataError)
  })
})

describe('buildRpc', () => {
  it('usa parâmetros nomeados com tipo e serializa jsonb', () => {
    const b = buildRpc('pp_submit_change_request', { p_type: 'direitos_titular', p_payload: { right: 'correcao' }, p_name: 'A', p_email: 'a@b.co' })
    expect(b.sql).toBe('select pp_submit_change_request(p_type => $1::text, p_payload => $2::jsonb, p_name => $3::text, p_email => $4::text) as result')
    expect(b.params).toEqual(['direitos_titular', '{"right":"correcao"}', 'A', 'a@b.co'])
  })
  it('recusa função ou parâmetro desconhecido', () => {
    expect(() => buildRpc('pg_sleep' as never)).toThrow(DataError)
    expect(() => buildRpc('pp_indicators', { p_other: 1 })).toThrow(/Parâmetro desconhecido/)
  })
})

describe('escrita', () => {
  it('insert ignora undefined e serializa objetos como json', () => {
    const b = buildInsert('campaigns', { title: 'X', meta: { a: 1 }, skip: undefined, tags: ['a'] })
    expect(b.sql).toBe('insert into campaigns (title, meta, tags) values ($1, $2, $3) returning *')
    expect(b.params).toEqual(['X', '{"a":1}', ['a']])
  })
  it('update e delete exigem critério', () => {
    expect(() => buildUpdate('campaigns', {}, { title: 'X' })).toThrow(/sem critério/)
    expect(() => buildDelete('campaigns', {})).toThrow(/sem critério/)
    expect(buildDelete('campaigns', { id: 'abc' })).toEqual({ sql: 'delete from campaigns where id = $1', params: ['abc'] })
  })
  it('não escreve em views', () => {
    expect(() => buildInsert('v_schedules' as never, { a: 1 })).toThrow(DataError)
  })
})
