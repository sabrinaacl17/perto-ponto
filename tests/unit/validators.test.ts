import { describe, expect, it } from 'vitest'
import { isHttpUrl, isValidCep, isValidCnes, isValidCnpj, isValidEmail, isValidPhone, onlyDigits } from '@/lib/validators'

describe('CNPJ', () => {
  // 11.222.333/0001-81 é o exemplo didático clássico com dígitos verificadores corretos.
  it('aceita CNPJ com dígitos verificadores corretos, com ou sem máscara', () => {
    expect(isValidCnpj('11.222.333/0001-81')).toBe(true)
    expect(isValidCnpj('11222333000181')).toBe(true)
  })
  it('rejeita dígito verificador errado, tamanho errado e sequência repetida', () => {
    expect(isValidCnpj('11.222.333/0001-82')).toBe(false)
    expect(isValidCnpj('1122233300018')).toBe(false)
    expect(isValidCnpj('00000000000000')).toBe(false)
    expect(isValidCnpj('')).toBe(false)
  })
})

describe('telefone', () => {
  it('exige DDD válido e 10 ou 11 dígitos', () => {
    expect(isValidPhone('(69) 3421-0000')).toBe(true)
    expect(isValidPhone('69 99999-0000')).toBe(true)
    expect(isValidPhone('3421-0000')).toBe(false)
    expect(isValidPhone('(09) 3421-0000')).toBe(false)
  })
})

describe('outros formatos', () => {
  it('e-mail', () => {
    expect(isValidEmail(' nome@dominio.com.br ')).toBe(true)
    expect(isValidEmail('nome@dominio')).toBe(false)
    expect(isValidEmail('nome dominio.com')).toBe(false)
  })
  it('CNES tem 7 dígitos', () => {
    expect(isValidCnes('2345678')).toBe(true)
    expect(isValidCnes('234567')).toBe(false)
  })
  it('CEP tem 8 dígitos', () => {
    expect(isValidCep('76.900-000')).toBe(true)
    expect(isValidCep('7690000')).toBe(false)
  })
  it('URL só http(s) com domínio; vazio é permitido (campo opcional)', () => {
    expect(isHttpUrl('')).toBe(true)
    expect(isHttpUrl('https://exemplo.com.br/agenda')).toBe(true)
    expect(isHttpUrl('javascript:alert(1)')).toBe(false)
    expect(isHttpUrl('ftp://exemplo.com')).toBe(false)
    expect(isHttpUrl('http://localhost')).toBe(false)
  })
  it('onlyDigits', () => {
    expect(onlyDigits('(69) 9.8765-4321')).toBe('69987654321')
    expect(onlyDigits(null)).toBe('')
  })
})
