import { describe, expect, it } from 'vitest'
import { toCsv } from '@/lib/csv'

describe('toCsv', () => {
  it('usa BOM UTF-8, ";" e CRLF (Excel em português)', () => {
    const out = toCsv(['a', 'b'], [[1, 'x']])
    expect(out.startsWith('﻿')).toBe(true)
    expect(out.slice(1)).toBe('a;b\r\n1;x')
  })
  it('números com vírgula decimal e sem separador de milhar', () => {
    expect(toCsv(['v'], [[1234.5]]).slice(1)).toBe('v\r\n1234,5')
  })
  it('escapa aspas, ponto e vírgula e quebras de linha', () => {
    expect(toCsv(['t'], [['diz "oi"; tchau']]).slice(1)).toBe('t\r\n"diz ""oi""; tchau"')
    expect(toCsv(['t'], [['linha 1\nlinha 2']]).slice(1)).toBe('t\r\n"linha 1\nlinha 2"')
  })
  it('neutraliza fórmulas (injeção em planilhas)', () => {
    expect(toCsv(['t'], [['=HYPERLINK("x")']]).slice(1)).toBe(`t\r\n"'=HYPERLINK(""x"")"`)
    expect(toCsv(['t'], [['+5511']]).slice(1)).toBe("t\r\n'+5511")
  })
  it('vazio para nulos', () => {
    expect(toCsv(['a', 'b'], [[null, undefined]]).slice(1)).toBe('a;b\r\n;')
  })
})
