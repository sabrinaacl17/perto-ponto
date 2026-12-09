// "Onde você está?" — lugares pesquisáveis: municípios, distritos e regiões
// de saúde (dados oficiais IBGE/DATASUS já carregados no banco).
import { haversineKm } from '@/lib/geo'
import { matchScore, normalize } from '@/lib/text'
import { regionCentroid, type Reference } from './reference'

export type PlaceKind = 'municipio' | 'distrito' | 'regiao' | 'endereco' | 'gps'

export interface Place {
  kind: PlaceKind
  /** Identificador estável para URL: m:1100114, d:12, r:11003, gps, end */
  key: string
  label: string
  detail: string
  lat: number
  lng: number
  municipalityId?: number
  regionId?: number
  /** Coordenada aproximada (ex.: distrito sem coordenada verificada usa a sede). */
  approximate?: boolean
  note?: string
}

export const PLACE_KIND_LABEL: Record<PlaceKind, string> = {
  municipio: 'Município',
  distrito: 'Distrito',
  regiao: 'Região de saúde',
  endereco: 'Endereço',
  gps: 'Sua localização',
}

export function municipalityPlace(ref: Reference, id: number): Place | null {
  const m = ref.municipalityById.get(id)
  if (!m) return null
  const r = ref.regionById.get(m.health_region_id)
  return {
    kind: 'municipio',
    key: `m:${m.id}`,
    label: m.name,
    detail: `Município${m.is_capital ? ' · Capital' : ''} · Região ${r?.name ?? ''}`.trim(),
    lat: m.lat,
    lng: m.lng,
    municipalityId: m.id,
    regionId: m.health_region_id,
  }
}

export function localityPlace(ref: Reference, id: number): Place | null {
  const l = ref.localities.find((x) => x.id === id)
  if (!l) return null
  const m = ref.municipalityById.get(l.municipality_id)
  if (!m) return null
  const hasCoord = l.lat != null && l.lng != null
  return {
    kind: 'distrito',
    key: `d:${l.id}`,
    label: l.name,
    detail: `Distrito de ${m.name}`,
    lat: hasCoord ? (l.lat as number) : m.lat,
    lng: hasCoord ? (l.lng as number) : m.lng,
    municipalityId: m.id,
    regionId: m.health_region_id,
    approximate: !hasCoord,
    note: hasCoord ? undefined : `Sem coordenada verificada do distrito; distâncias calculadas a partir da sede de ${m.name}.`,
  }
}

export function regionPlace(ref: Reference, id: number): Place | null {
  const r = ref.regionById.get(id)
  if (!r) return null
  const c = regionCentroid(ref, id)
  const n = ref.municipalities.filter((m) => m.health_region_id === id).length
  return {
    kind: 'regiao',
    key: `r:${r.id}`,
    label: `Região ${r.name}`,
    detail: `Região de saúde · ${n} municípios`,
    lat: c.lat,
    lng: c.lng,
    regionId: r.id,
    approximate: true,
  }
}

/** Resolve a chave de URL (m:, d:, r:). Lugares de GPS/endereço ficam só na sessão. */
export function placeFromKey(ref: Reference, key: string | null | undefined): Place | null {
  if (!key) return null
  const [kind, raw] = key.split(':')
  const id = Number(raw)
  if (!Number.isFinite(id)) return null
  if (kind === 'm') return municipalityPlace(ref, id)
  if (kind === 'd') return localityPlace(ref, id)
  if (kind === 'r') return regionPlace(ref, id)
  return null
}

export interface PlaceSuggestion {
  place: Place
  score: number
}

const KIND_WEIGHT: Record<PlaceKind, number> = { municipio: 3, distrito: 2, regiao: 1, endereco: 0, gps: 0 }

export function searchPlaces(ref: Reference, query: string, limit = 8): PlaceSuggestion[] {
  const q = normalize(query)
  if (!q) return []
  const out: PlaceSuggestion[] = []
  for (const m of ref.municipalities) {
    const s = matchScore(q, m.name)
    if (s) out.push({ place: municipalityPlace(ref, m.id)!, score: s + KIND_WEIGHT.municipio })
  }
  for (const l of ref.localities) {
    const s = matchScore(q, l.name)
    if (s) out.push({ place: localityPlace(ref, l.id)!, score: s + KIND_WEIGHT.distrito })
  }
  for (const r of ref.regions) {
    const s = Math.max(matchScore(q, r.name), matchScore(q, `regiao ${r.name}`))
    if (s) out.push({ place: regionPlace(ref, r.id)!, score: s + KIND_WEIGHT.regiao })
  }
  return out
    .sort((a, b) => b.score - a.score || a.place.label.localeCompare(b.place.label, 'pt-BR'))
    .slice(0, limit)
}

/** Municípios mais próximos de um ponto (linha reta), excluindo o próprio. */
export function nearestMunicipalities(ref: Reference, from: { lat: number; lng: number }, exceptId?: number, limit = 5) {
  return ref.municipalities
    .filter((m) => m.id !== exceptId)
    .map((m) => ({ m, km: haversineKm(from, m) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, limit)
}

// Lugar escolhido por GPS ou endereço: guardado apenas nesta aba (não vai para a URL).
const SESSION_PLACE = 'pp.place'

export function saveSessionPlace(p: Place) {
  try {
    sessionStorage.setItem(SESSION_PLACE, JSON.stringify(p))
  } catch {
    /* armazenamento indisponível */
  }
}

export function loadSessionPlace(): Place | null {
  try {
    const raw = sessionStorage.getItem(SESSION_PLACE)
    return raw ? (JSON.parse(raw) as Place) : null
  } catch {
    return null
  }
}

export function clearSessionPlace() {
  try {
    sessionStorage.removeItem(SESSION_PLACE)
  } catch {
    /* ignore */
  }
}
