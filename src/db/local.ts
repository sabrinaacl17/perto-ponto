// Abertura e preparação do banco local (PGlite + IndexedDB).
// Na primeira visita: cria o esquema com as migrações oficiais do projeto e
// carrega os dados de território/CNES e os dados demonstrativos.
import type { PGliteInterface } from '@electric-sql/pglite'
import { PGliteWorker } from '@electric-sql/pglite/worker'
import { localScripts, migrations, schemaFingerprint, seedUrls } from './schema'
import { emitBoot as emit } from './boot-status'
import { flushLocalDb } from './flush'

let instance: Promise<PGliteInterface> | null = null

async function createWorkerDb(dataDir: string): Promise<PGliteInterface> {
  const w = new Worker(new URL('./pglite.worker.ts', import.meta.url), { type: 'module' })
  const db = await PGliteWorker.create(w, { dataDir })
  await db.waitReady
  return db
}

async function withLock<T>(name: string, fn: () => Promise<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && 'locks' in navigator) {
    return navigator.locks.request(name, fn) as Promise<T>
  }
  return fn()
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Falha ao baixar ${url}: ${res.status}`)
  return res.text()
}

export async function buildSchema(db: PGliteInterface, loadSeed: (url: string) => Promise<string> = fetchText) {
  emit({ stage: 'criando', message: 'Criando estrutura do banco…' })
  await db.exec('drop schema if exists public cascade; create schema public;')
  await db.exec(localScripts.before)
  for (const m of migrations) await db.exec(m.sql)
  await db.exec(localScripts.after)
  emit({ stage: 'carregando', message: 'Carregando municípios, regiões de saúde e estabelecimentos (CNES)…' })
  await db.exec(await loadSeed(seedUrls.official))
  emit({ stage: 'carregando', message: 'Carregando dados demonstrativos…' })
  await db.exec(await loadSeed(seedUrls.demo))
  await db.query(
    `insert into local_meta (key, value) values ('schema', $1), ('seeded_at', now()::text)
     on conflict (key) do update set value = excluded.value`,
    [schemaFingerprint()],
  )
}

async function prepare(db: PGliteInterface) {
  const fp = schemaFingerprint()
  await withLock('perto-ponto-bootstrap', async () => {
    const meta = await db.query<{ t: string | null }>(`select to_regclass('public.local_meta')::text as t`)
    let current: string | null = null
    if (meta.rows[0]?.t) {
      const v = await db.query<{ value: string }>(`select value from local_meta where key = 'schema'`)
      current = v.rows[0]?.value ?? null
    }
    if (current === fp) return
    const rebuilt = current !== null
    const t0 = performance.now()
    await buildSchema(db)
    const t1 = performance.now()
    await flushLocalDb()
    if (import.meta.env.DEV) console.info(`[perto-ponto] esquema e cargas em ${Math.round(t1 - t0)} ms; gravação no IndexedDB em ${Math.round(performance.now() - t1)} ms`)
    if (rebuilt) emit({ rebuilt: true })
  })
}

export function openLocalDb(): Promise<PGliteInterface> {
  if (!instance) {
    instance = (async () => {
      const t0 = performance.now()
      let db: PGliteInterface
      try {
        db = await createWorkerDb('idb://perto-ponto')
      } catch (e) {
        console.warn('IndexedDB indisponível; usando banco em memória (sem persistência).', e)
        emit({ persistent: false })
        db = await createWorkerDb('memory://')
      }
      const t1 = performance.now()
      await prepare(db)
      if (import.meta.env.DEV) console.info(`[perto-ponto] banco aberto em ${Math.round(t1 - t0)} ms; preparado em ${Math.round(performance.now() - t1)} ms`)
      emit({ stage: 'pronto', message: 'Pronto' })
      return db
    })()
    instance.catch(() => {
      instance = null
    })
  }
  return instance
}

/** Recria o banco local do zero (perde cadastros e contas locais). */
export async function resetLocalDb(): Promise<void> {
  const db = await openLocalDb()
  await withLock('perto-ponto-bootstrap', () => buildSchema(db))
  await flushLocalDb()
}
