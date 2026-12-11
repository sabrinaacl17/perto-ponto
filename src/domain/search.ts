// "O que está procurando?" e "Encontre o atendimento mais próximo".
// Funções puras (sem acesso a banco) — testadas em tests/unit/search.test.ts.
import { haversineKm, type LatLng } from '@/lib/geo'
import { matchScore, normalize } from '@/lib/text'
import { categoriesFor, type NeedItem, type Reference } from './reference'
import { ESTABLISHMENT_CATEGORY_LABEL } from './labels'
import type { Place } from './places'
import type { CardSchedule, EstablishmentCard, EstablishmentCategory, ProfessionalCard, Specialty } from './types'

// ---------------------------------------------------------------------------
// O que procurar
// ---------------------------------------------------------------------------
export type WhatKind = 'grade' | 'especialidade' | 'necessidade' | 'categoria'

export interface WhatQuery {
  kind: WhatKind
  /** g:slug, s:slug, n:slug, c:categoria */
  key: string
  label: string
  specialtyIds: number[]
  categories: EstablishmentCategory[]
  need?: NeedItem
  note?: string | null
}

export function whatFromKey(ref: Reference, key: string | null | undefined): WhatQuery | null {
  if (!key) return null
  const i = key.indexOf(':')
  const kind = key.slice(0, i)
  const slug = key.slice(i + 1)
  if (kind === 'g') {
    const a = ref.anatomical.find((x) => x.slug === slug)
    if (!a) return null
    return { kind: 'grade', key, label: a.label, specialtyIds: a.specialtyIds, categories: categoriesFor(ref, a.specialtyIds), note: a.note }
  }
  if (kind === 's') {
    const s = ref.specialtyBySlug.get(slug)
    if (!s) return null
    return { kind: 'especialidade', key, label: s.name, specialtyIds: [s.id], categories: categoriesFor(ref, [s.id]) }
  }
  if (kind === 'n') {
    const n = ref.needs.find((x) => x.slug === slug)
    if (!n) return null
    return { kind: 'necessidade', key, label: n.term, specialtyIds: n.specialtyIds, categories: categoriesFor(ref, n.specialtyIds), need: n }
  }
  if (kind === 'c') {
    // um ou mais tipos de serviço, separados por "+" (por exemplo, c:unidade_basica+pronto_atendimento)
    const cats = slug.split('+')
    if (!cats.length || cats.some((s) => !(s in ESTABLISHMENT_CATEGORY_LABEL))) return null
    const list = cats as EstablishmentCategory[]
    const names = list.map((x) => ESTABLISHMENT_CATEGORY_LABEL[x])
    const label = names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}` : names[0]
    return { kind: 'categoria', key, label, specialtyIds: [], categories: list }
  }
  return null
}

export interface WhatSuggestion {
  key: string
  label: string
  detail: string
  score: number
}

const SPECIALTY_KIND_DETAIL: Record<Specialty['kind'], string> = {
  especialidade_medica: 'Especialidade médica',
  area_atuacao: 'Área de atuação médica',
  profissao: 'Profissão da saúde',
  servico: 'Serviço',
}

/** Outros nomes que as pessoas usam para os tipos de estabelecimento. */
const CATEGORY_SYNONYMS: Partial<Record<EstablishmentCategory, string[]>> = {
  hospital: ['hospitais', 'internação'],
  pronto_atendimento: ['UPA', 'pronto-socorro', 'urgência', 'emergência'],
  unidade_basica: ['UBS', 'posto de saúde', 'postinho'],
  clinica: ['clínicas', 'centro de especialidades'],
  laboratorio: ['laboratórios', 'exame de sangue', 'análises clínicas', 'exames laboratoriais'],
  imagem: ['exames de imagem', 'raio-x', 'ultrassom', 'tomografia', 'ressonância', 'mamografia'],
  reabilitacao: ['fisioterapia', 'reabilitação física'],
  saude_mental: ['CAPS'],
  hemoterapia: ['hemocentro', 'banco de sangue', 'doação de sangue'],
}

/** Sugestões para o campo "buscar outra especialidade ou necessidade". */
export function searchWhat(ref: Reference, query: string, limit = 8): WhatSuggestion[] {
  const q = normalize(query)
  if (q.length < 2) return []
  const out: WhatSuggestion[] = []
  for (const n of ref.needs) {
    const s = Math.max(matchScore(q, n.term), ...n.synonyms.map((x) => matchScore(q, x) * 0.95))
    if (s) out.push({ key: `n:${n.slug}`, label: n.term, detail: 'Necessidade · orienta a especialidade', score: s + 2 })
  }
  for (const sp of ref.specialties) {
    const s = Math.max(matchScore(q, sp.name), ...sp.synonyms.map((x) => matchScore(q, x) * 0.9))
    if (s) out.push({ key: `s:${sp.slug}`, label: sp.name, detail: SPECIALTY_KIND_DETAIL[sp.kind], score: s + (sp.kind === 'especialidade_medica' ? 1 : 0) })
  }
  // tipos de estabelecimento (hospital, clínica, laboratório, exames de imagem…)
  for (const [cat, label] of Object.entries(ESTABLISHMENT_CATEGORY_LABEL)) {
    if (cat === 'outro') continue
    const s = Math.max(matchScore(q, label), ...(CATEGORY_SYNONYMS[cat as EstablishmentCategory] ?? []).map((x) => matchScore(q, x) * 0.9))
    if (s) out.push({ key: `c:${cat}`, label, detail: 'Tipo de estabelecimento', score: s })
  }
  const seen = new Set<string>()
  return out
    .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label, 'pt-BR'))
    .filter((x) => (seen.has(x.key) ? false : (seen.add(x.key), true)))
    .slice(0, limit)
}

// ---------------------------------------------------------------------------
// Correspondência
// ---------------------------------------------------------------------------
export function professionalMatches(p: ProfessionalCard, what: WhatQuery | null): boolean {
  if (!what) return true
  // Só especialidades públicas (médico: RQE validado) entram na busca.
  return p.public_specialty_ids.some((id) => what.specialtyIds.includes(id))
}

export type EstablishmentMatch = 'especialidade' | 'tipo' | null

export function establishmentMatch(e: Pick<EstablishmentCard, 'specialty_ids' | 'category'>, what: WhatQuery | null): EstablishmentMatch {
  if (!what) return 'tipo'
  if (e.specialty_ids.some((id) => what.specialtyIds.includes(id))) return 'especialidade'
  if (what.categories.includes(e.category)) return 'tipo'
  return null
}

// ---------------------------------------------------------------------------
// Proximidade
// ---------------------------------------------------------------------------
export interface Presence extends LatLng {
  municipalityId: number
  label: string
  source: 'estabelecimento' | 'municipio'
  /** Coordenada da sede municipal (não do endereço exato). */
  approximate: boolean
  establishmentId?: string
}

export function professionalPresences(p: ProfessionalCard, ref: Reference): Presence[] {
  const out: Presence[] = []
  const covered = new Set<number>()
  for (const e of p.establishments) {
    if (e.lat == null || e.lng == null) continue
    out.push({
      lat: e.lat, lng: e.lng, municipalityId: e.municipality_id, label: e.name, source: 'estabelecimento',
      approximate: e.coord_source === 'sede_municipal', establishmentId: e.id,
    })
    covered.add(e.municipality_id)
  }
  for (const id of p.municipality_ids) {
    if (covered.has(id)) continue
    const m = ref.municipalityById.get(id)
    if (m) out.push({ lat: m.lat, lng: m.lng, municipalityId: id, label: m.name, source: 'municipio', approximate: true })
  }
  return out
}

export function establishmentPresence(e: EstablishmentCard, ref: Reference): Presence[] {
  if (e.lat != null && e.lng != null) {
    return [{ lat: e.lat, lng: e.lng, municipalityId: e.municipality_id, label: e.name, source: 'estabelecimento', approximate: e.coord_source === 'sede_municipal', establishmentId: e.id }]
  }
  const m = ref.municipalityById.get(e.municipality_id)
  return m ? [{ lat: m.lat, lng: m.lng, municipalityId: m.id, label: m.name, source: 'municipio', approximate: true }] : []
}

export interface Ranked<T> {
  item: T
  /** Distância em linha reta até o ponto mais próximo de atendimento. */
  distanceKm: number | null
  nearest: Presence | null
  isLocal: boolean
}

export interface RankedGroups<T> {
  local: Ranked<T>[]
  nearby: Ranked<T>[]
  /** Raio usado para "próximos" (null = todo o estado). */
  radiusKm: number | null
  /** Houve ampliação por falta de resultados no local escolhido. */
  expanded: boolean
}

export const RADIUS_STEPS_KM = [50, 100, 200, 400]

function inScope(place: Place, ref: Reference, municipalityId: number): boolean {
  if (place.kind === 'regiao' && place.regionId != null) {
    return ref.municipalityById.get(municipalityId)?.health_region_id === place.regionId
  }
  return place.municipalityId != null && place.municipalityId === municipalityId
}

export function rankByProximity<T>(
  items: T[],
  presencesOf: (item: T) => Presence[],
  place: Place,
  ref: Reference,
  opts: { minNearby?: number; maxNearbyWhenLocal?: number; nameOf?: (item: T) => string } = {},
): RankedGroups<T> {
  const minNearby = opts.minNearby ?? 3
  const maxNearbyWhenLocal = opts.maxNearbyWhenLocal ?? 8
  const nameOf = opts.nameOf ?? (() => '')
  const origin: LatLng = { lat: place.lat, lng: place.lng }

  const ranked: Ranked<T>[] = items.map((item) => {
    const pres = presencesOf(item)
    let nearest: Presence | null = null
    let best = Infinity
    let isLocal = false
    for (const p of pres) {
      const d = haversineKm(origin, p)
      if (inScope(place, ref, p.municipalityId)) isLocal = true
      if (d < best) {
        best = d
        nearest = p
      }
    }
    // Para itens locais, o ponto de referência é a presença dentro do local escolhido.
    if (isLocal) {
      const localPres = pres.filter((p) => inScope(place, ref, p.municipalityId))
      let bestLocal = Infinity
      for (const p of localPres) {
        const d = haversineKm(origin, p)
        if (d < bestLocal) {
          bestLocal = d
          nearest = p
        }
      }
      best = bestLocal
    }
    return { item, distanceKm: Number.isFinite(best) ? best : null, nearest, isLocal }
  })

  const byDistance = (a: Ranked<T>, b: Ranked<T>) =>
    (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity) || nameOf(a.item).localeCompare(nameOf(b.item), 'pt-BR')

  const local = ranked.filter((r) => r.isLocal).sort(byDistance)
  const others = ranked.filter((r) => !r.isLocal && r.distanceKm != null).sort(byDistance)

  if (local.length > 0) {
    const within = others.filter((r) => (r.distanceKm as number) <= RADIUS_STEPS_KM[1]).slice(0, maxNearbyWhenLocal)
    return { local, nearby: within, radiusKm: RADIUS_STEPS_KM[1], expanded: false }
  }
  for (const radius of RADIUS_STEPS_KM) {
    const within = others.filter((r) => (r.distanceKm as number) <= radius)
    if (within.length >= minNearby) return { local, nearby: within, radiusKm: radius, expanded: true }
  }
  return { local, nearby: others, radiusKm: null, expanded: true }
}

// ---------------------------------------------------------------------------
// Agenda no contexto da busca
// ---------------------------------------------------------------------------
export function schedulesIn(p: ProfessionalCard, municipalityId: number | undefined): CardSchedule[] {
  if (municipalityId == null) return []
  return p.schedules.filter((s) => s.municipality_id === municipalityId)
}

/** Lugar mais útil para mostrar a agenda: o escolhido ou o da presença mais próxima. */
export function scheduleMunicipality(r: Ranked<ProfessionalCard>, place: Place | null): number | undefined {
  if (place?.municipalityId && r.isLocal) return place.municipalityId
  return r.nearest?.municipalityId
}
