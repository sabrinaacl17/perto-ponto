import { describe, expect, it } from 'vitest'
import { initials, matchScore, normalize, pluralize } from '@/lib/text'

describe('normalize', () => {
  it('remove acentos, caixa e pontuação', () => {
    expect(normalize('  Ji-Paraná ')).toBe('ji parana')
    expect(normalize("Alta Floresta D'Oeste")).toBe('alta floresta d oeste')
    expect(normalize('Coração & Pulmão!')).toBe('coracao pulmao')
  })
  it('aceita nulos', () => {
    expect(normalize(null)).toBe('')
    expect(normalize(undefined)).toBe('')
  })
})

describe('matchScore', () => {
  it('ordena exata > prefixo > prefixo de palavra > contém', () => {
    const exact = matchScore('jaru', 'Jaru')
    const prefix = matchScore('ji', 'Ji-Paraná')
    const word = matchScore('parana', 'Ji-Paraná')
    const contains = matchScore('aran', 'Ji-Paraná')
    expect(exact).toBe(100)
    expect(prefix).toBeGreaterThan(word)
    expect(word).toBeGreaterThan(contains)
    expect(contains).toBeGreaterThan(0)
  })
  it('ignora acentos e caixa', () => {
    expect(matchScore('GUAJARA', 'Guajará-Mirim')).toBeGreaterThan(0)
  })
  it('aceita palavras fora de ordem pelo prefixo', () => {
    expect(matchScore('mirim guaj', 'Guajará-Mirim')).toBe(50)
  })
  it('retorna 0 sem relação ou consulta vazia', () => {
    expect(matchScore('xyz', 'Jaru')).toBe(0)
    expect(matchScore('', 'Jaru')).toBe(0)
  })
})

describe('auxiliares', () => {
  it('pluraliza com número em pt-BR', () => {
    expect(pluralize(1, 'município', 'municípios')).toBe('1 município')
    expect(pluralize(1200, 'município', 'municípios')).toBe('1.200 municípios')
  })
  it('gera iniciais ignorando o tratamento', () => {
    expect(initials('Dra. Marina Azevedo')).toBe('MA')
    expect(initials('Dr Vitor Hugo Lins')).toBe('VL')
    expect(initials('Renan')).toBe('R')
  })
})
