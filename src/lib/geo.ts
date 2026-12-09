// Geometria simples, sem serviços externos.
export interface LatLng {
  lat: number
  lng: number
}

const R_KM = 6371.0088

/** Distância em linha reta (haversine), em km. Não é distância por estrada. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

type Ring = number[][]
type Polygon = Ring[]
export type Geometry =
  | { type: 'Polygon'; coordinates: Polygon }
  | { type: 'MultiPolygon'; coordinates: Polygon[] }

function inRing(lng: number, lat: number, ring: Ring): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

function inPolygon(lng: number, lat: number, poly: Polygon): boolean {
  if (!poly.length || !inRing(lng, lat, poly[0])) return false
  for (let k = 1; k < poly.length; k++) if (inRing(lng, lat, poly[k])) return false
  return true
}

export function pointInGeometry(p: LatLng, g: Geometry): boolean {
  if (g.type === 'Polygon') return inPolygon(p.lng, p.lat, g.coordinates)
  return g.coordinates.some((poly) => inPolygon(p.lng, p.lat, poly))
}

/** Retângulo aproximado de Rondônia (com folga) — filtro rápido para GPS. */
export const RO_BOUNDS = { south: -13.8, north: -7.9, west: -66.9, east: -59.7 }
export const RO_CENTER: LatLng = { lat: -10.9, lng: -62.8 }

export function insideRoBounds(p: LatLng): boolean {
  return p.lat >= RO_BOUNDS.south && p.lat <= RO_BOUNDS.north && p.lng >= RO_BOUNDS.west && p.lng <= RO_BOUNDS.east
}

export function formatKm(km: number): string {
  if (km < 1) return 'menos de 1 km'
  if (km < 10) return `${km.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km`
  return `${Math.round(km).toLocaleString('pt-BR')} km`
}
