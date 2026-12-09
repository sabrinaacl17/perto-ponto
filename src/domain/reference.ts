// Dados de referência (território e catálogo), carregados uma vez por sessão.
import type { Gateway } from '@/db/contract'
import type {
  AnatomicalLink, AnatomicalRegion, EstablishmentCategory, EstablishmentType, HealthNeed, HealthRegion,
  Locality, MacroRegion, Modality, Municipality, NeedLink, Specialty,
} from './types'

export interface AnatomicalItem extends AnatomicalRegion {
  specialtyIds: number[]
}

export interface NeedItem extends HealthNeed {
  specialtyIds: number[]
}

export interface Reference {
  regions: HealthRegion[]
  regionById: Map<number, HealthRegion>
  macros: MacroRegion[]
  municipalities: Municipality[]
  municipalityById: Map<number, Municipality>
  localities: Locality[]
  specialties: Specialty[]
  specialtyById: Map<number, Specialty>
  specialtyBySlug: Map<string, Specialty>
  anatomical: AnatomicalItem[]
  needs: NeedItem[]
  modalities: Modality[]
  establishmentTypes: EstablishmentType[]
}

export interface ReferenceRaw {
  regions: HealthRegion[]
  macros: MacroRegion[]
  municipalities: Municipality[]
  localities: Locality[]
  specialties: Specialty[]
  anatomical: AnatomicalRegion[]
  anatomicalLinks: AnatomicalLink[]
  needs: HealthNeed[]
  needLinks: NeedLink[]
  modalities: Modality[]
  establishmentTypes: EstablishmentType[]
}

export function buildReference(raw: ReferenceRaw): Reference {
  const anatomical = raw.anatomical
    .filter((a) => a.is_visible)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((a) => ({
      ...a,
      specialtyIds: raw.anatomicalLinks
        .filter((l) => l.anatomical_region_id === a.id)
        .sort((x, y) => Number(y.is_primary) - Number(x.is_primary) || x.sort_order - y.sort_order)
        .map((l) => l.specialty_id),
    }))
  const needs = raw.needs
    .filter((n) => n.is_active)
    .map((n) => ({
      ...n,
      specialtyIds: raw.needLinks.filter((l) => l.need_id === n.id).sort((x, y) => x.rank - y.rank).map((l) => l.specialty_id),
    }))
  const municipalities = [...raw.municipalities].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  return {
    regions: [...raw.regions].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    regionById: new Map(raw.regions.map((r) => [r.id, r])),
    macros: raw.macros,
    municipalities,
    municipalityById: new Map(municipalities.map((m) => [m.id, m])),
    localities: raw.localities,
    specialties: raw.specialties.filter((s) => s.is_active),
    specialtyById: new Map(raw.specialties.map((s) => [s.id, s])),
    specialtyBySlug: new Map(raw.specialties.map((s) => [s.slug, s])),
    anatomical,
    needs,
    modalities: raw.modalities,
    establishmentTypes: raw.establishmentTypes,
  }
}

export async function loadReference(gw: Gateway): Promise<Reference> {
  const all = <T,>(rel: Parameters<Gateway['select']>[0], order = 'id') =>
    gw.select<T>(rel, { order: [{ col: order }] }).then((r) => r.rows)
  const [regions, macros, municipalities, localities, specialties, anatomical, anatomicalLinks, needs, needLinks, modalities, establishmentTypes] =
    await Promise.all([
      all<HealthRegion>('health_regions'),
      all<MacroRegion>('health_macro_regions'),
      all<Municipality>('municipalities', 'name'),
      all<Locality>('localities', 'name'),
      all<Specialty>('specialties', 'name'),
      all<AnatomicalRegion>('anatomical_regions', 'sort_order'),
      all<AnatomicalLink>('anatomical_specialties', 'anatomical_region_id'),
      all<HealthNeed>('health_needs', 'term'),
      all<NeedLink>('health_need_specialties', 'need_id'),
      all<Modality>('service_modalities'),
      all<EstablishmentType>('establishment_types', 'name'),
    ])
  return buildReference({
    regions, macros, municipalities, localities, specialties, anatomical, anatomicalLinks, needs, needLinks, modalities, establishmentTypes,
  })
}

/** Categorias de estabelecimento compatíveis com um conjunto de especialidades/serviços. */
export function categoriesFor(ref: Reference, specialtyIds: number[]): EstablishmentCategory[] {
  const set = new Set<EstablishmentCategory>()
  for (const id of specialtyIds) for (const c of ref.specialtyById.get(id)?.establishment_categories ?? []) set.add(c)
  return [...set]
}

export function municipalitiesInRegion(ref: Reference, regionId: number): Municipality[] {
  return ref.municipalities.filter((m) => m.health_region_id === regionId)
}

export function regionCentroid(ref: Reference, regionId: number) {
  const ms = municipalitiesInRegion(ref, regionId)
  // Centro ponderado pela população (aproxima onde as pessoas estão).
  const w = ms.reduce((s, m) => s + (m.population ?? 1), 0)
  return {
    lat: ms.reduce((s, m) => s + m.lat * (m.population ?? 1), 0) / w,
    lng: ms.reduce((s, m) => s + m.lng * (m.population ?? 1), 0) / w,
  }
}
