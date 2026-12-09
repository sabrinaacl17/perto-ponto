// Hash de senha com PBKDF2-SHA256 (WebCrypto). Usado só no modo local.
export const PBKDF2_ITERATIONS = 600_000

function toBase64(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf)
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s)
}

function fromBase64(s: string): Uint8Array<ArrayBuffer> {
  const bin = atob(s)
  const out = new Uint8Array(new ArrayBuffer(bin.length))
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export async function hashPassword(password: string, saltB64?: string, iterations = PBKDF2_ITERATIONS) {
  const salt = saltB64 ? fromBase64(saltB64) : crypto.getRandomValues(new Uint8Array(new ArrayBuffer(16)))
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256)
  return { hash: toBase64(bits), salt: toBase64(salt), iterations }
}

/** Comparação em tempo constante (evita vazar informação pelo tempo de resposta). */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export function passwordProblems(password: string): string | null {
  if (password.length < 10) return 'Use pelo menos 10 caracteres.'
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) return 'Combine letras e números.'
  return null
}
