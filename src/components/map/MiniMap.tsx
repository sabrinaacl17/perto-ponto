import { BaseMap, FitBounds } from './BaseMap'
import { PlaceMarker, ProfessionalMarker } from './markers'
import type { EstablishmentCategory } from '@/domain/types'

export interface MiniPoint {
  key: string
  lat: number
  lng: number
  label: string
  category?: EstablishmentCategory
}

/** Mapa pequeno de localização (perfil). Carregado sob demanda. */
export function MiniMap({ points, professional }: { points: MiniPoint[]; professional?: boolean }) {
  if (!points.length) return null
  const lats = points.map((p) => p.lat)
  const lngs = points.map((p) => p.lng)
  const pad = points.length === 1 ? 0.04 : 0.1
  const bounds: [[number, number], [number, number]] = [
    [Math.min(...lats) - pad, Math.min(...lngs) - pad],
    [Math.max(...lats) + pad, Math.max(...lngs) + pad],
  ]
  return (
    <BaseMap>
      <FitBounds bounds={bounds} padding={24} maxZoom={14} />
      {points.map((p) =>
        professional ? (
          <ProfessionalMarker key={p.key} lat={p.lat} lng={p.lng}>
            {p.label}
          </ProfessionalMarker>
        ) : (
          <PlaceMarker key={p.key} lat={p.lat} lng={p.lng} category={p.category ?? 'outro'} selected>
            {p.label}
          </PlaceMarker>
        ),
      )}
    </BaseMap>
  )
}
