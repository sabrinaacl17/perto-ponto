import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CROP, DIVIDER_BOX, LOGO_SHA256, LOGO_SRC, PERTO_BOX, PIN_BOX, PIN_TIP, PONTO_BOX, SYMBOL_BOX, type Rect } from './logo'
import { ARCS, BORDERS, FOCAL, MAP_VIEWBOX, OUTLINE, SEATS } from './rondonia.geo'
import { CONTOURS } from './contours'

const inside = (r: Rect, outer: Rect) => r.x >= outer.x && r.y >= outer.y && r.x + r.w <= outer.x + outer.w && r.y + r.h <= outer.y + outer.h
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

describe('logo original', () => {
  it('o arquivo publicado é byte a byte o arquivo enviado pela marca', () => {
    const file = readFileSync(new URL(`../../public${LOGO_SRC}`, import.meta.url))
    expect(createHash('sha256').update(file).digest('hex')).toBe(LOGO_SHA256)
    expect(file.length).toBe(1_512_183)
  })

  it('as regiões reveladas cabem no recorte e não se sobrepõem (exceto o pino, que fica sobre o símbolo)', () => {
    const crop = { x: 0, y: 0, w: CROP.w, h: CROP.h }
    for (const r of [SYMBOL_BOX, PIN_BOX, DIVIDER_BOX, PERTO_BOX, PONTO_BOX]) expect(inside(r, crop)).toBe(true)
    expect(inside(PIN_BOX, SYMBOL_BOX)).toBe(true)
    const separate = [SYMBOL_BOX, DIVIDER_BOX, PERTO_BOX, PONTO_BOX]
    for (let i = 0; i < separate.length; i++)
      for (let j = i + 1; j < separate.length; j++) expect(overlap(separate[i], separate[j])).toBe(false)
    expect(PIN_TIP.y).toBeLessThanOrEqual(PIN_BOX.y + PIN_BOX.h)
  })
})

describe('cartografia da introdução', () => {
  it('usa as 52 sedes municipais reais e converge para o centro geográfico calculado', () => {
    expect(SEATS).toHaveLength(52)
    expect(new Set(SEATS.map((s) => s.id)).size).toBe(52)
    expect(SEATS.every((s) => /^11\d{5}$/.test(s.id))).toBe(true)
    // centroide do limite do IBGE: perto de Mirante da Serra, não uma cidade
    expect(FOCAL.id).toBe('centro')
    expect(FOCAL.lat).toBeCloseTo(-10.913, 2)
    expect(FOCAL.lng).toBeCloseTo(-62.841, 2)
    const nearest = [...SEATS].sort((a, b) => a.rank - b.rank)[0]
    expect(nearest.name).toBe('Mirante da Serra')
    for (const s of SEATS) {
      expect(s.x).toBeGreaterThanOrEqual(MAP_VIEWBOX.x)
      expect(s.x).toBeLessThanOrEqual(MAP_VIEWBOX.x + MAP_VIEWBOX.w)
      expect(s.y).toBeGreaterThanOrEqual(MAP_VIEWBOX.y)
      expect(s.y).toBeLessThanOrEqual(MAP_VIEWBOX.y + MAP_VIEWBOX.h)
    }
  })

  it('conexões saem de sedes reais e terminam no foco', () => {
    const ids = new Set(SEATS.map((s) => s.id))
    for (const a of ARCS) {
      expect(ids.has(a.from)).toBe(true)
      expect(a.d.endsWith(`${FOCAL.x} ${FOCAL.y}`)).toBe(true)
    }
  })

  it('contorno e divisas foram gerados', () => {
    expect(OUTLINE.startsWith('M')).toBe(true)
    expect(OUTLINE.split('L').length).toBeGreaterThan(400)
    expect((BORDERS.match(/M/g) ?? []).length).toBeGreaterThanOrEqual(52)
    expect(CONTOURS.length).toBeGreaterThan(20)
  })
})
