// Gera a carga inicial do banco a partir de fontes oficiais já baixadas em data/raw:
//   supabase/seed.sql        território (IBGE + DATASUS), catálogo e estabelecimentos (CNES)
//   supabase/seed_demo.sql   dados DEMONSTRATIVOS (fictícios, sempre identificados)
//   public/geo/ro-municipios.geojson  malha municipal IBGE para o mapa
//   data/processed/relatorio-dados.json  conferências e contagens
// Uso: npm run data:build   (opção: --consultorios para incluir consultórios isolados do CNES)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import {
  normalize, slugify, q, sqlArray, uuidFrom, insertRows, pointInGeometry, haversineKm, prettyName, sentenceCase,
} from './lib.mjs'
import { buildDemo } from './demo-data.mjs'

const ROOT = process.cwd()
const RAW = join(ROOT, 'data', 'raw')
const CATALOG = join(ROOT, 'data', 'catalog')
const INCLUDE_CONSULTORIOS = process.argv.includes('--consultorios')
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8').replace(/^﻿/, ''))
const report = { generated_at: new Date().toISOString(), warnings: [] }

// ---------------------------------------------------------------------------
// 1. Território
// ---------------------------------------------------------------------------
function findFile(dir, name) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      const found = findFile(full, name)
      if (found) return found
    } else if (entry === name) return full
  }
  return null
}
const DATASUS = join(RAW, 'datasus', 'base')
function readCsv(name, sep) {
  const text = readFileSync(findFile(DATASUS, name), 'utf8').replace(/^﻿/, '')
  const [header, ...lines] = text.split(/\r?\n/).filter(Boolean)
  const cols = header.split(sep)
  return lines.map((l) => {
    const parts = l.split(sep)
    return Object.fromEntries(cols.map((c, i) => [c, parts[i]?.trim() ?? '']))
  })
}
const num = (s) => (s === undefined || s === '' ? null : Number(String(s).replace(',', '.')))

const ibgeMunicipios = readJson(join(RAW, 'ibge_municipios.json'))
const ibgeDistritos = readJson(join(RAW, 'ibge_distritos.json'))
const malha = readJson(join(RAW, 'ibge_malha_municipios_intermediaria.geojson'))
const populacao = readJson(join(RAW, 'ibge_populacao_censo2022.json'))
const osm = readJson(join(RAW, 'osm_places_ro.json'))

const tbMunicip = readCsv('tb_municip.csv', ';').filter((r) => r.CO_MUNICIP?.startsWith('11') && r.CO_MUNICIP !== '110000')
const rlRegsaud = readCsv('rl_municip_regsaud.csv', ';').filter((r) => r.CO_MUNICIP?.startsWith('11'))
const tbRegsaud = readCsv('tb_regsaud.csv', ',').filter((r) => r.CO_REGSAUD?.startsWith('11'))

const popById = new Map()
for (const s of populacao[0].resultados[0].series) popById.set(Number(s.localidade.id), Number(s.serie['2022']))
const geomById = new Map(malha.features.map((f) => [Number(f.properties.codarea), f.geometry]))

const MACROS = [
  { id: 1102, name: 'Macrorregião I — Porto Velho', slug: 'macrorregiao-i-porto-velho' },
  { id: 1101, name: 'Macrorregião II — Cacoal', slug: 'macrorregiao-ii-cacoal' },
]
const regions = tbRegsaud.map((r) => {
  const name = r.DS_NOME.replace(/\s*-\s*RO$/, '').trim()
  return { id: Number(r.CO_REGSAUD), name, slug: slugify(name) }
})
const regionByMun6 = new Map(rlRegsaud.map((r) => [Number(r.CO_MUNICIP), Number(r.CO_REGSAUD)]))

const municipalities = ibgeMunicipios.map((m) => {
  const id = m.id
  const code6 = Math.floor(id / 10)
  const ds = tbMunicip.find((r) => Number(r.CO_MUNICIP) === code6)
  if (!ds) throw new Error(`Município ${m.nome} ausente na base DATASUS`)
  const lat = num(ds.NU_LATITUD)
  const lng = num(ds.NU_LONGIT)
  const geom = geomById.get(id)
  if (!geom) throw new Error(`Malha ausente para ${m.nome}`)
  if (!pointInGeometry(lng, lat, geom)) report.warnings.push(`Sede de ${m.nome} fora da malha IBGE`)
  const regionId = regionByMun6.get(code6)
  if (!regionId) throw new Error(`Região de saúde ausente para ${m.nome}`)
  return {
    id,
    code6,
    name: m.nome,
    slug: slugify(m.nome),
    region_id: regionId,
    macro_id: Number(ds.MACRORREGIONAL) || null,
    immediate: m['regiao-imediata']?.nome ?? null,
    intermediate: m['regiao-imediata']?.['regiao-intermediaria']?.nome ?? null,
    is_capital: id === 1100205,
    lat: Math.round(lat * 1e6) / 1e6,
    lng: Math.round(lng * 1e6) / 1e6,
    area: num(ds.NU_AREA),
    population: popById.get(id) ?? null,
    geom,
  }
})
if (municipalities.length !== 52) throw new Error(`Esperados 52 municípios, obtidos ${municipalities.length}`)
const munById = new Map(municipalities.map((m) => [m.id, m]))
const munByCode6 = new Map(municipalities.map((m) => [m.code6, m]))
const munByName = new Map(municipalities.map((m) => [normalize(m.name), m]))

// Distritos oficiais (IBGE). O distrito-sede tem o mesmo nome do município e é omitido.
const osmPlaces = osm.elements.filter((e) => e.type === 'node' && e.tags?.name)
const PLACE_RANK = { city: 0, town: 1, village: 2, hamlet: 3 }
const localities = []
for (const d of ibgeDistritos) {
  const mun = munById.get(d.municipio.id)
  if (normalize(d.nome) === normalize(mun.name)) continue
  const candidates = osmPlaces
    .filter((p) => normalize(p.tags.name) === normalize(d.nome) && pointInGeometry(p.lon, p.lat, mun.geom))
    .sort((a, b) => (PLACE_RANK[a.tags.place] ?? 9) - (PLACE_RANK[b.tags.place] ?? 9))
  const hit = candidates[0]
  localities.push({
    municipality_id: mun.id,
    name: d.nome,
    ibge_code: d.id,
    lat: hit ? Math.round(hit.lat * 1e6) / 1e6 : null,
    lng: hit ? Math.round(hit.lon * 1e6) / 1e6 : null,
    coord_source: hit ? `OpenStreetMap (ODbL), nó ${hit.id} place=${hit.tags.place}` : null,
  })
}
report.localities = { total: localities.length, with_coords: localities.filter((l) => l.lat !== null).length }
report.localities_without_coords = localities.filter((l) => l.lat === null).map((l) => `${l.name} (${munById.get(l.municipality_id).name})`)

// ---------------------------------------------------------------------------
// 2. Catálogo
// ---------------------------------------------------------------------------
const esp = readJson(join(CATALOG, 'especialidades.json'))
const grade = readJson(join(CATALOG, 'grade-anatomica.json'))
const needs = readJson(join(CATALOG, 'necessidades.json'))
const gridBySpecialty = new Map()
for (const g of grade) {
  g.specialties.forEach((slug, i) => { if (i === 0 && !gridBySpecialty.has(slug)) gridBySpecialty.set(slug, g) })
}

const specialties = []
const pushSpecialty = (name, kind, extra = {}) => {
  const slug = slugify(name)
  const grid = gridBySpecialty.get(slug)
  specialties.push({
    slug,
    name,
    kind,
    council: extra.council ?? (kind === 'especialidade_medica' || kind === 'area_atuacao' ? 'CRM' : null),
    description: extra.description ?? grid?.description ?? null,
    how_it_works: extra.how_it_works ?? grid?.how_it_works ?? null,
    synonyms: extra.synonyms ?? esp.synonyms[name] ?? [],
    establishment_categories: extra.establishment_categories ?? esp.establishment_categories[name] ?? [],
    official_reference: extra.official_reference ?? null,
  })
}
for (const n of esp.medical_specialties) pushSpecialty(n, 'especialidade_medica', { official_reference: esp.reference + ' — Lista A' })
for (const n of esp.practice_areas) pushSpecialty(n, 'area_atuacao', { official_reference: esp.reference + ' — Lista B' })
for (const p of esp.professions) pushSpecialty(p.name, 'profissao', { council: p.council, description: p.description, synonyms: p.synonyms, establishment_categories: esp.establishment_categories[p.name] ?? [] })
for (const s of esp.services) pushSpecialty(s.name, 'servico', { description: s.description, synonyms: s.synonyms, establishment_categories: s.establishment_categories })
// Hepatologia: área de atuação descrita pela grade
const slugs = new Set(specialties.map((s) => s.slug))
for (const g of grade) for (const s of g.specialties) if (!slugs.has(s)) throw new Error(`Grade: especialidade inexistente ${s}`)
for (const n of needs) for (const s of n.specialties) if (!slugs.has(s)) throw new Error(`Necessidade ${n.slug}: especialidade inexistente ${s}`)

const ESTABLISHMENT_TYPES = [
  { slug: 'hospital-geral', name: 'Hospital geral', category: 'hospital', codes: [5] },
  { slug: 'hospital-especializado', name: 'Hospital especializado', category: 'hospital', codes: [7] },
  { slug: 'unidade-mista', name: 'Unidade mista', category: 'hospital', codes: [15] },
  { slug: 'hospital-dia', name: 'Hospital-dia', category: 'hospital', codes: [62] },
  { slug: 'pronto-socorro', name: 'Pronto-socorro', category: 'pronto_atendimento', codes: [20, 21] },
  { slug: 'pronto-atendimento', name: 'Pronto atendimento / UPA', category: 'pronto_atendimento', codes: [73] },
  { slug: 'unidade-basica', name: 'Unidade Básica de Saúde / Posto de saúde', category: 'unidade_basica', codes: [1, 2] },
  { slug: 'apoio-saude-familia', name: 'Centro de apoio à saúde da família', category: 'unidade_basica', codes: [71] },
  { slug: 'policlinica', name: 'Policlínica', category: 'policlinica', codes: [4] },
  { slug: 'clinica-especializada', name: 'Clínica / centro de especialidades', category: 'clinica', codes: [36] },
  { slug: 'consultorio', name: 'Consultório', category: 'consultorio', codes: [22] },
  { slug: 'laboratorio', name: 'Laboratório de análises clínicas', category: 'laboratorio', codes: [80] },
  { slug: 'centro-de-imagem', name: 'Centro de diagnóstico por imagem', category: 'imagem', codes: [] },
  { slug: 'apoio-diagnostico', name: 'Serviço de apoio diagnóstico e terapia', category: 'apoio_diagnostico', codes: [39] },
  { slug: 'reabilitacao', name: 'Centro de reabilitação / fisioterapia', category: 'reabilitacao', codes: [] },
  { slug: 'caps', name: 'Centro de Atenção Psicossocial (CAPS)', category: 'saude_mental', codes: [70] },
  { slug: 'hemoterapia', name: 'Hemocentro / hemoterapia', category: 'hemoterapia', codes: [69] },
  { slug: 'outro', name: 'Outro serviço de saúde', category: 'outro', codes: [] },
]
const typeByCode = new Map()
for (const t of ESTABLISHMENT_TYPES) for (const c of t.codes) typeByCode.set(c, t.slug)

// ---------------------------------------------------------------------------
// 3. Estabelecimentos (CNES)
// ---------------------------------------------------------------------------
const cnes = readJson(join(RAW, 'cnes_estabelecimentos_ro.json'))
const RE_LAB = /\b(lab|labor|laboratorio|laboratorios|analises clinicas|patologia|citopatologia|anatomia patologica)\b/
const RE_IMG = /\b(imagem|radiologia|radiologica|ultrassom|ultrassonografia|tomografia|ressonancia|raio x|raios x|mamografia|ecografia|densitometria|diagnostico por imagem)\b/
const RE_REAB = /\b(reabilitacao|fisioterapia|fisio|pilates|hidroterapia|reab)\b/
const establishments = []
const excluded = { desabilitados: 0, consultorios: 0, sem_municipio: 0 }
let coordsDiscarded = 0
for (const r of cnes.rows) {
  if (r.codigo_motivo_desabilitacao_estabelecimento) { excluded.desabilitados++; continue }
  if (r.codigo_tipo_unidade === 22 && !INCLUDE_CONSULTORIOS) { excluded.consultorios++; continue }
  const mun = munByCode6.get(r.codigo_municipio)
  if (!mun) { excluded.sem_municipio++; continue }
  const name = r.nome_fantasia || r.nome_razao_social
  let typeSlug = typeByCode.get(r.codigo_tipo_unidade) ?? 'outro'
  let typeInferred = false
  if (r.codigo_tipo_unidade === 39 || r.codigo_tipo_unidade === 36) {
    const n = normalize(`${r.nome_fantasia ?? ''} ${r.nome_razao_social ?? ''}`)
    if (RE_LAB.test(n)) { typeSlug = 'laboratorio'; typeInferred = true }
    else if (RE_IMG.test(n)) { typeSlug = 'centro-de-imagem'; typeInferred = true }
    else if (RE_REAB.test(n)) { typeSlug = 'reabilitacao'; typeInferred = true }
  }
  let lat = r.latitude_estabelecimento_decimo_grau
  let lng = r.longitude_estabelecimento_decimo_grau
  let coordSource = 'cnes'
  if (lat == null || lng == null || !pointInGeometry(lng, lat, mun.geom)) {
    if (lat != null) coordsDiscarded++
    lat = null; lng = null; coordSource = null
  }
  const services = []
  if (r.estabelecimento_possui_atendimento_ambulatorial) services.push('Atendimento ambulatorial')
  if (r.estabelecimento_possui_atendimento_hospitalar) services.push('Internação hospitalar')
  if (r.estabelecimento_possui_centro_cirurgico) services.push('Centro cirúrgico')
  if (r.estabelecimento_possui_centro_obstetrico) services.push('Centro obstétrico')
  if (r.estabelecimento_possui_centro_neonatal) services.push('Unidade neonatal')
  if (r.estabelecimento_possui_servico_apoio) services.push('Serviço de apoio diagnóstico/terapêutico')
  const email = r.endereco_email_estabelecimento?.trim().toLowerCase()
  const phone = (r.numero_telefone_estabelecimento ?? '').replace(/\D/g, '')
  const cep = (r.codigo_cep_estabelecimento ?? '').replace(/\D/g, '')
  const cnpj = (r.numero_cnpj ?? '').replace(/\D/g, '')
  establishments.push({
    id: uuidFrom(`cnes:${r.codigo_cnes}`),
    name: prettyName(name),
    legal_name: prettyName(r.nome_razao_social),
    type_slug: typeSlug,
    type_inferred: typeInferred,
    cnes_code: Number(r.codigo_cnes),
    cnes_type_code: r.codigo_tipo_unidade,
    cnpj: cnpj.length === 14 ? cnpj : null,
    municipality_id: mun.id,
    street: prettyName(r.endereco_estabelecimento),
    number: r.numero_estabelecimento ? String(r.numero_estabelecimento).trim().toUpperCase() : null,
    district: prettyName(r.bairro_estabelecimento),
    cep: cep.length === 8 ? cep : null,
    lat, lng, coord_source: coordSource,
    phone: phone.length >= 10 && phone.length <= 13 ? phone : null,
    email: email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : null,
    hours: sentenceCase(r.descricao_turno_atendimento),
    services,
    is_public_admin: r.descricao_natureza_juridica_estabelecimento ? String(r.descricao_natureza_juridica_estabelecimento).startsWith('1') : null,
    sus: r.estabelecimento_faz_atendimento_ambulatorial_sus === 'SIM',
    updated: r.data_atualizacao ?? null,
  })
}
report.cnes = {
  source: cnes.source,
  fetched_at: cnes.fetched_at,
  raw_rows: cnes.rows.length,
  imported: establishments.length,
  excluded,
  coords_discarded_outside_municipality: coordsDiscarded,
  without_coords: establishments.filter((e) => e.lat === null).length,
  by_type: establishments.reduce((acc, e) => ((acc[e.type_slug] = (acc[e.type_slug] ?? 0) + 1), acc), {}),
  type_inferred_from_name: establishments.filter((e) => e.type_inferred).length,
}

// ---------------------------------------------------------------------------
// 4. SQL
// ---------------------------------------------------------------------------
const sql = []
sql.push(`-- Perto Ponto — carga inicial gerada por scripts/data/build-seed.mjs em ${report.generated_at}
-- Fontes: IBGE (API de Localidades, Malhas e Agregados — Censo 2022), DATASUS (Base Territorial,
-- jun/2026), CNES (API de Dados Abertos do Ministério da Saúde, ${cnes.fetched_at.slice(0, 10)}),
-- OpenStreetMap (coordenadas de sedes distritais, ODbL) e CFM (Res. 2.472/2026).
-- Não editar à mão: rode "npm run data:build".
begin;
select set_config('pp.skip_audit', 'on', true);
`)

sql.push(insertRows('health_macro_regions', ['id', 'name', 'slug', 'source'],
  MACROS.map((m) => [q(m.id), q(m.name), q(m.slug), q('DATASUS — Base Territorial (tb_macsaud)')]), { suffix: 'on conflict (id) do nothing' }))
sql.push(insertRows('health_regions', ['id', 'name', 'slug', 'source'],
  regions.map((r) => [q(r.id), q(r.name), q(r.slug), q('DATASUS — Base Territorial (tb_regsaud / rl_municip_regsaud), jun/2026')]), { suffix: 'on conflict (id) do nothing' }))
sql.push(insertRows('municipalities',
  ['id', 'ibge_code6', 'name', 'slug', 'uf', 'health_region_id', 'macro_region_id', 'immediate_region', 'intermediate_region',
    'is_capital', 'lat', 'lng', 'coord_source', 'area_km2', 'population', 'population_year', 'population_source'],
  municipalities.map((m) => [q(m.id), q(m.code6), q(m.name), q(m.slug), q('RO'), q(m.region_id), q(m.macro_id), q(m.immediate),
    q(m.intermediate), q(m.is_capital), q(m.lat), q(m.lng), q('DATASUS — Base Territorial (tb_municip), sede municipal'),
    q(m.area), q(m.population), q(2022), q('IBGE — Censo Demográfico 2022 (tabela 4709)')]), { suffix: 'on conflict (id) do nothing' }))
sql.push(insertRows('localities', ['municipality_id', 'name', 'kind', 'ibge_code', 'lat', 'lng', 'coord_source', 'source'],
  localities.map((l) => [q(l.municipality_id), q(l.name), q('distrito'), q(l.ibge_code), q(l.lat), q(l.lng), q(l.coord_source),
    q('IBGE — API de Localidades (distritos)')]), { suffix: 'on conflict (ibge_code) do nothing' }))

sql.push(insertRows('service_modalities', ['slug', 'name'],
  [['sus', 'SUS'], ['particular', 'Particular'], ['convenio', 'Convênio / plano de saúde']].map(([s, n]) => [q(s), q(n)]),
  { suffix: 'on conflict (slug) do nothing' }))
sql.push(insertRows('establishment_types', ['slug', 'name', 'category', 'cnes_type_codes'],
  ESTABLISHMENT_TYPES.map((t) => [q(t.slug), q(t.name), q(t.category), sqlArray(t.codes, 'smallint')]),
  { suffix: 'on conflict (slug) do nothing' }))
sql.push(insertRows('specialties',
  ['slug', 'name', 'kind', 'council', 'description', 'how_it_works', 'synonyms', 'establishment_categories', 'official_reference'],
  specialties.map((s) => [q(s.slug), q(s.name), q(s.kind), q(s.council), q(s.description), q(s.how_it_works),
    sqlArray(s.synonyms), sqlArray(s.establishment_categories, 'establishment_category'), q(s.official_reference)]),
  { suffix: 'on conflict (slug) do nothing' }))
sql.push(insertRows('anatomical_regions', ['slug', 'label', 'icon_key', 'body_area', 'description', 'how_it_works', 'note', 'sort_order'],
  grade.map((g, i) => [q(g.slug), q(g.label), q(g.icon_key), q(g.body_area), q(g.description), q(g.how_it_works), q(g.note), q(i + 1)]),
  { suffix: 'on conflict (slug) do nothing' }))
for (const g of grade) {
  g.specialties.forEach((slug, i) => {
    sql.push(`insert into anatomical_specialties (anatomical_region_id, specialty_id, is_primary, sort_order)
select a.id, s.id, ${i === 0}, ${i} from anatomical_regions a, specialties s where a.slug = ${q(g.slug)} and s.slug = ${q(slug)}
on conflict do nothing;`)
  })
}
sql.push(insertRows('health_needs', ['slug', 'term', 'synonyms', 'guidance', 'red_flag'],
  needs.map((n) => [q(n.slug), q(n.term), sqlArray(n.synonyms), q(n.guidance), q(n.red_flag)]), { suffix: 'on conflict (slug) do nothing' }))
for (const n of needs) {
  n.specialties.forEach((slug, i) => {
    sql.push(`insert into health_need_specialties (need_id, specialty_id, rank)
select h.id, s.id, ${i + 1} from health_needs h, specialties s where h.slug = ${q(n.slug)} and s.slug = ${q(slug)}
on conflict do nothing;`)
  })
}

const estRows = establishments.map((e) => [
  q(e.id), q(e.name), q(e.legal_name), `(select id from establishment_types where slug = ${q(e.type_slug)})`, q(e.cnes_code),
  q(e.cnes_type_code), q(e.cnpj), q(e.municipality_id), q(e.street), q(e.number), q(e.district), q(e.cep), q(e.lat), q(e.lng),
  q(e.coord_source), q(e.phone), q(e.email), q(e.hours), sqlArray(e.services), q(e.is_public_admin), q(e.sus),
  q('importado_cnes'), q('pendente'), q(true), q(e.updated),
])
sql.push(insertRows('establishments',
  ['id', 'name', 'legal_name', 'type_id', 'cnes_code', 'cnes_type_code', 'cnpj', 'municipality_id', 'address_street', 'address_number',
    'address_district', 'postal_code', 'lat', 'lng', 'coord_source', 'phone', 'email', 'opening_hours', 'services', 'is_public_admin',
    'sus_ambulatorial', 'data_origin', 'verification_status', 'is_published', 'source_updated_at'],
  estRows, { suffix: 'on conflict (cnes_code) do nothing', batch: 150 }))
sql.push(`insert into establishment_modalities (establishment_id, modality_id)
select e.id, m.id from establishments e, service_modalities m
where m.slug = 'sus' and e.data_origin = 'importado_cnes' and e.sus_ambulatorial
on conflict do nothing;`)
sql.push('commit;\n')

const demoSql = buildDemo({ municipalities, munByName, establishments, uuidFrom, q, sqlArray, insertRows })

// ---------------------------------------------------------------------------
// 5. Saídas
// ---------------------------------------------------------------------------
mkdirSync(join(ROOT, 'supabase'), { recursive: true })
writeFileSync(join(ROOT, 'supabase', 'seed.sql'), sql.join('\n\n'))
writeFileSync(join(ROOT, 'supabase', 'seed_demo.sql'), demoSql)

const round = (c) => (Array.isArray(c[0]) ? c.map(round) : [Math.round(c[0] * 1e4) / 1e4, Math.round(c[1] * 1e4) / 1e4])
mkdirSync(join(ROOT, 'public', 'geo'), { recursive: true })
writeFileSync(join(ROOT, 'public', 'geo', 'ro-municipios.geojson'), JSON.stringify({
  type: 'FeatureCollection',
  attribution: 'Malha municipal: IBGE (API de Malhas, qualidade intermediária)',
  features: municipalities.map((m) => ({
    type: 'Feature',
    properties: { id: m.id, name: m.name, region_id: m.region_id },
    geometry: { type: m.geom.type, coordinates: round(m.geom.coordinates) },
  })),
}))

report.municipalities = municipalities.length
report.health_regions = regions.map((r) => ({ ...r, municipalities: municipalities.filter((m) => m.region_id === r.id).map((m) => m.name) }))
report.population_total = municipalities.reduce((s, m) => s + (m.population ?? 0), 0)
report.specialties = specialties.reduce((acc, s) => ((acc[s.kind] = (acc[s.kind] ?? 0) + 1), acc), {})
report.nearest_check = (() => {
  const jaru = munByName.get('jaru')
  return municipalities.filter((m) => m !== jaru).map((m) => ({ name: m.name, km: Math.round(haversineKm(jaru.lat, jaru.lng, m.lat, m.lng)) }))
    .sort((a, b) => a.km - b.km).slice(0, 5)
})()
mkdirSync(join(ROOT, 'data', 'processed'), { recursive: true })
writeFileSync(join(ROOT, 'data', 'processed', 'relatorio-dados.json'), JSON.stringify(report, null, 2))
console.log(JSON.stringify({ municipalities: report.municipalities, localities: report.localities, cnes: report.cnes, specialties: report.specialties, warnings: report.warnings, jaru_vizinhos: report.nearest_check }, null, 2))
