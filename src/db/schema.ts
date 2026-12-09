// Scripts SQL que montam o banco local. As migrações são exatamente as mesmas
// usadas no Supabase (pasta supabase/migrations); as cargas são baixadas sob
// demanda (cerca de 1 MB) apenas na primeira abertura.
import localRoles from '../../db/local/000_local_roles.sql?raw'
import localAuth from '../../db/local/900_local_auth.sql?raw'
import seedUrl from '../../supabase/seed.sql?url'
import seedDemoUrl from '../../supabase/seed_demo.sql?url'
import seedHash from 'virtual:seed-hash'

const migrationModules = import.meta.glob('../../supabase/migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

export const migrations: { name: string; sql: string }[] = Object.entries(migrationModules)
  .filter(([path]) => !path.includes('supabase_only'))
  .map(([path, sql]) => ({ name: path.split('/').pop() ?? path, sql }))
  .sort((a, b) => a.name.localeCompare(b.name))

export const localScripts = { before: localRoles, after: localAuth }
export const seedUrls = { official: seedUrl, demo: seedDemoUrl }

/** Impressão digital do esquema: muda quando qualquer migração ou carga muda. */
export function schemaFingerprint(): string {
  let h = 0x811c9dc5
  // seedHash vem do conteúdo das cargas: o endereço (seedUrl) não muda em desenvolvimento.
  const text = [localRoles, ...migrations.map((m) => m.sql), localAuth, seedHash].join('\u0000')
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return `v1-${h.toString(16).padStart(8, '0')}`
}
