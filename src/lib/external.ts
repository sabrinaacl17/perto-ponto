// Serviços públicos gratuitos usados apenas sob ação explícita da pessoa.
//  - Nominatim (OpenStreetMap): busca de endereço digitado. Política de uso:
//    no máximo 1 requisição/s, sem autocompletar. https://operations.osmfoundation.org/policies/nominatim/
//  - OSRM (servidor de demonstração): distância por estrada sob demanda.
//    https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server
// Nenhum exige cadastro, chave ou cartão. Podem ser desligados com VITE_OFFLINE=true.
import { RO_BOUNDS, type LatLng } from './geo'

export const OFFLINE = import.meta.env.VITE_OFFLINE === 'true'

let lastNominatim = 0

export interface AddressHit {
  label: string
  lat: number
  lng: number
}

export async function geocodeAddress(text: string, signal?: AbortSignal): Promise<AddressHit[]> {
  if (OFFLINE) throw new Error('Busca de endereço desativada no modo offline.')
  const wait = 1100 - (Date.now() - lastNominatim)
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  lastNominatim = Date.now()
  const params = new URLSearchParams({
    q: `${text}, Rondônia, Brasil`,
    format: 'jsonv2',
    countrycodes: 'br',
    limit: '5',
    bounded: '1',
    viewbox: `${RO_BOUNDS.west},${RO_BOUNDS.north},${RO_BOUNDS.east},${RO_BOUNDS.south}`,
    'accept-language': 'pt-BR',
  })
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`O serviço de endereços respondeu ${res.status}. Tente mais tarde ou escolha o município.`)
  const data = (await res.json()) as { display_name: string; lat: string; lon: string }[]
  return data.map((d) => ({ label: d.display_name, lat: Number(d.lat), lng: Number(d.lon) }))
}

export interface RoadRoute {
  km: number
  minutes: number
  geometry: [number, number][]
}

/** Rota por estrada calculada pelo OSRM a partir dos dados do OpenStreetMap. */
export async function roadRoute(from: LatLng, to: LatLng, signal?: AbortSignal): Promise<RoadRoute | null> {
  if (OFFLINE) throw new Error('Cálculo de rota desativado no modo offline.')
  const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=simplified&geometries=geojson`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`O serviço de rotas respondeu ${res.status}.`)
  const data = (await res.json()) as { code: string; routes?: { distance: number; duration: number; geometry: { coordinates: [number, number][] } }[] }
  const r = data.routes?.[0]
  if (data.code !== 'Ok' || !r) return null
  return {
    km: r.distance / 1000,
    minutes: r.duration / 60,
    geometry: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
  }
}
