/** Minúsculas, sem acentos e com espaços simples — base de toda busca textual. */
export function normalize(input: string | null | undefined): string {
  return (input ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’'`´-]/g, ' ')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Pontuação de correspondência entre consulta e texto (0 = sem relação).
 * Exata > prefixo > prefixo de palavra > contém.
 */
export function matchScore(query: string, text: string): number {
  const q = normalize(query)
  const t = normalize(text)
  if (!q || !t) return 0
  if (t === q) return 100
  if (t.startsWith(q)) return 80 - Math.min(20, t.length - q.length) * 0.2
  const words = t.split(' ')
  if (words.some((w) => w.startsWith(q))) return 60
  const qWords = q.split(' ')
  if (qWords.length > 1 && qWords.every((qw) => words.some((w) => w.startsWith(qw)))) return 50
  if (t.includes(q)) return 30
  return 0
}

export function pluralize(n: number, one: string, many: string): string {
  return `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`
}

export function initials(name: string): string {
  const parts = name.replace(/^(dra?\.?|dr\.?)\s+/i, '').split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}
