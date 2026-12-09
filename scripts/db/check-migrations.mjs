// Aplica migrações + seeds num PostgreSQL em memória (PGlite) e roda verificações rápidas.
// Uso: node scripts/db/check-migrations.mjs
import { PGlite } from '@electric-sql/pglite'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const db = new PGlite()
const run = async (label, sql) => {
  const t = Date.now()
  try {
    await db.exec(sql)
    console.log('OK  ', label, `${Date.now() - t} ms`)
  } catch (e) {
    console.error('FAIL', label, e.message, e.position ?? '', e.where ?? '')
    process.exit(1)
  }
}
await run('local/000_local_roles.sql', readFileSync(join(root, 'db/local/000_local_roles.sql'), 'utf8'))
const dir = join(root, 'supabase', 'migrations')
for (const f of readdirSync(dir).sort()) {
  if (f.includes('supabase_only')) continue
  await run(f, readFileSync(join(dir, f), 'utf8'))
}
await run('local/900_local_auth.sql', readFileSync(join(root, 'db/local/900_local_auth.sql'), 'utf8'))
await run('seed.sql', readFileSync(join(root, 'supabase/seed.sql'), 'utf8'))
await run('seed_demo.sql', readFileSync(join(root, 'supabase/seed_demo.sql'), 'utf8'))

const one = async (sql, params) => (await db.query(sql, params)).rows
console.log(await one(`select (select count(*) from municipalities) mun, (select count(*) from health_regions) reg,
  (select count(*) from localities) loc, (select count(*) from specialties) spec, (select count(*) from establishments) est,
  (select count(*) from professionals) prof, (select count(*) from schedules) sched, (select count(*) from audit_logs) audit`))
console.log(await one(`select display_name, public_specialty_ids, jsonb_array_length(schedules) n_sched
  from v_professional_cards where is_published order by display_name limit 3`))

// Perfil administrativo para testar RPCs protegidas
const [{ id: adminId }] = await one(`insert into profiles (email, full_name, role) values ('admin@teste.local', 'Admin Teste', 'admin') returning id`)
try {
  await db.query(`select pp_indicators(true)`)
  console.error('FAIL indicadores sem login deveriam ser negados'); process.exit(1)
} catch { console.log('OK   indicadores negados sem login') }
await db.transaction(async (tx) => {
  await tx.query(`select set_config('pp.user_id', $1, true)`, [adminId])
  const r = await tx.query(`select pp_indicators(true) as j`)
  const j = r.rows[0].j
  console.log('OK   indicadores', JSON.stringify(j.totals), 'gaps:', j.gaps.length, 'mun:', j.by_municipality.length)
  const pending = await tx.query(`select id, request_type from change_requests where status = 'pendente' order by created_at`)
  console.log('     pendentes', pending.rows.map((r) => r.request_type).join(', '))
  await tx.query(`select pp_review_request($1, 'aprovada', 'Conferido (teste)')`, [pending.rows.find((r) => r.request_type === 'novo_profissional').id])
})
console.log(await one(`select action, entity_type, actor_label from audit_logs order by id desc limit 3`))

// RLS: visitante anônimo
await db.exec(`set role anon`)
const anon = await one(`select count(*) filter (where is_published) pub, count(*) total from professionals`)
const anonReq = await db.query(`select count(*) from change_requests`).then(() => 'VISÍVEL (erro)').catch(() => 'bloqueado')
await db.exec(`reset role`)
console.log('RLS anon professionals', anon, '| change_requests:', anonReq)
const sub = await one(`select pp_submit_professional($1::jsonb) as id`, [JSON.stringify({
  full_name: 'Teste de Cadastro', category: 'psicologo', council: 'CRP', council_number: 'T-1', council_uf: 'RO',
  specialty_ids: [(await one(`select id from specialties where slug = 'psicologia'`))[0].id], consent: true,
  requester: { name: 'Teste', email: 'teste@exemplo.invalid' },
})])
console.log('OK   cadastro público', sub[0].id)
try {
  await db.query(`select pp_submit_professional($1::jsonb)`, [JSON.stringify({
    full_name: 'Médico Sem RQE', category: 'medico', council_number: 'T-2', council_uf: 'RO',
    specialty_ids: [(await one(`select id from specialties where slug = 'neurologia'`))[0].id], consent: true,
    requester: { name: 'Teste', email: 'teste@exemplo.invalid' },
  })])
  console.error('FAIL médico sem RQE deveria ser recusado'); process.exit(1)
} catch (e) { console.log('OK   recusa sem RQE:', e.message.slice(0, 60)) }
