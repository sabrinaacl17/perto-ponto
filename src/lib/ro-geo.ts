// Malha municipal do IBGE (simplificada) servida localmente em /geo.
// Usada para desenhar o mapa e para descobrir o município de uma coordenada
// sem enviar a localização da pessoa a nenhum servidor.
import { haversineKm, insideRoBounds, pointInGeometry, type Geometry, type LatLng } from './geo'

export interface MunicipalityFeature {
  type: 'Feature'
  properties: { id: number; name: string; region_id: number }
  geometry: Geometry
}

export interface MunicipalityCollection {
  type: 'FeatureCollection'
  features: MunicipalityFeature[]
}

let cache: Promise<MunicipalityCollection> | null = null

export function loadRoGeo(): Promise<MunicipalityCollection> {
  if (!cache) {
    cache = fetch(`${import.meta.env.BASE_URL}geo/ro-municipios.geojson`).then((r) => {
      if (!r.ok) throw new Error('Malha municipal indisponível')
      return r.json() as Promise<MunicipalityCollection>
    })
    cache.catch(() => {
      cache = null
    })
  }
  return cache
}

export interface LocateResult {
  municipalityId: number | null
  /** true quando o ponto não caiu em nenhum polígono e usamos a sede mais próxima. */
  byNearest: boolean
  insideRo: boolean
}

export async function municipalityAt(p: LatLng, sedes: { id: number; lat: number; lng: number }[]): Promise<LocateResult> {
  if (!insideRoBounds(p)) return { municipalityId: null, byNearest: false, insideRo: false }
  const geo = await loadRoGeo()
  const hit = geo.features.find((f) => pointInGeometry(p, f.geometry))
  if (hit) return { municipalityId: hit.properties.id, byNearest: false, insideRo: true }
  let best: { id: number; km: number } | null = null
  for (const s of sedes) {
    const km = haversineKm(p, s)
    if (!best || km < best.km) best = { id: s.id, km }
  }
  return { municipalityId: best && best.km < 60 ? best.id : null, byNearest: true, insideRo: Boolean(best && best.km < 60) }
}
