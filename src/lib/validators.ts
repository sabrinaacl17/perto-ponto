// Validações de formato usadas nos formulários (o banco repete as essenciais).

export const onlyDigits = (s: string | null | undefined) => (s ?? '').replace(/\D/g, '')

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function isValidEmail(s: string): boolean {
  return EMAIL_RE.test(s.trim())
}

/** Telefone brasileiro com DDD: 10 (fixo) ou 11 (celular) dígitos. */
export function isValidPhone(s: string): boolean {
  const d = onlyDigits(s)
  return (d.length === 10 || d.length === 11) && Number(d.slice(0, 2)) >= 11
}

/** CNPJ com dígitos verificadores (algoritmo da Receita Federal). */
export function isValidCnpj(s: string): boolean {
  const d = onlyDigits(s)
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false
  const calc = (len: number) => {
    const weights = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    const sum = weights.reduce((acc, w, i) => acc + Number(d[i]) * w, 0)
    const r = sum % 11
    return r < 2 ? 0 : 11 - r
  }
  return calc(12) === Number(d[12]) && calc(13) === Number(d[13])
}

/** Código CNES: 7 dígitos. */
export function isValidCnes(s: string): boolean {
  return /^\d{7}$/.test(onlyDigits(s))
}

export function isValidCep(s: string): boolean {
  return /^\d{8}$/.test(onlyDigits(s))
}

export function isHttpUrl(s: string): boolean {
  if (!s.trim()) return true
  try {
    const u = new URL(s.trim())
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.')
  } catch {
    return false
  }
}
