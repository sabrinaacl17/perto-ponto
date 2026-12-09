// Banco de teste: PGlite em memória montado pelo MESMO código do app
// (buildSchema: papéis locais + migrações oficiais + carga oficial + demonstrativos).
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { PGlite } from '@electric-sql/pglite'
import { buildSchema } from '@/db/local'
import { PGliteGateway } from '@/db/pglite-gateway'

const root = fileURLToPath(new URL('../../', import.meta.url))

function readSeed(url: string): Promise<string> {
  const file = url.includes('seed_demo') ? 'supabase/seed_demo.sql' : 'supabase/seed.sql'
  return Promise.resolve(readFileSync(root + file, 'utf8'))
}

export async function createTestDb() {
  const db = new PGlite()
  await buildSchema(db, readSeed)
  return db
}

export type TestDb = Awaited<ReturnType<typeof createTestDb>>

/** Cria uma conta da equipe direto no banco (como faz a autenticação local). */
export async function createStaff(db: TestDb, role: 'admin' | 'moderador', email = `${role}@teste.invalid`) {
  const r = await db.query<{ id: string }>(
    `insert into profiles (email, full_name, role) values ($1, $2, $3) returning id`,
    [email, `Conta de teste (${role})`, role],
  )
  return r.rows[0].id
}

export function gatewayFor(db: TestDb, userId: string | null = null) {
  return new PGliteGateway(db, () => ({ userId }))
}

export async function specialtyId(db: TestDb, slug: string) {
  const r = await db.query<{ id: number }>(`select id from specialties where slug = $1`, [slug])
  if (!r.rows[0]) throw new Error(`Especialidade ausente no seed: ${slug}`)
  return r.rows[0].id
}

export async function municipalityId(db: TestDb, name: string) {
  const r = await db.query<{ id: number }>(`select id from municipalities where name = $1`, [name])
  if (!r.rows[0]) throw new Error(`Município ausente no seed: ${name}`)
  return r.rows[0].id
}
