import { useMemo } from 'react'
import type { LatLngBoundsExpression } from 'leaflet'
import { BaseMap, FitBounds, RO_LEAFLET_BOUNDS } from '@/components/map/BaseMap'
import { OriginMarker, PlaceMarker, PopupLink, ProfessionalMarker } from '@/components/map/markers'
import { useReferenceData } from '@/data/context'
import type { Place } from '@/domain/places'
import { professionalPresences, type Ranked } from '@/domain/search'
import type { EstablishmentCard, ProfessionalCard } from '@/domain/types'
import { CATEGORY_LABEL, professionalName, publicSpecialties } from '@/domain/labels'
import { formatKm } from '@/lib/geo'

interface Props {
  place: Place | null
  professionals: Ranked<ProfessionalCard>[]
  establishments: Ranked<EstablishmentCard>[]
  hovered: string | null
}

export function ResultsMap({ place, professionals, establishments, hovered }: Props) {
  const ref = useReferenceData()

  const profPoints = useMemo(
    () =>
      professionals.flatMap((r) =>
        professionalPresences(r.item, ref).map((pr, i) => ({ key: `${r.item.id}-${i}`, r, pr })),
      ),
    [professionals, ref],
  )

  const bounds = useMemo<LatLngBoundsExpression | null>(() => {
    const pts: [number, number][] = []
    if (place) pts.push([place.lat, place.lng])
    for (const p of profPoints.slice(0, 40)) pts.push([p.pr.lat, p.pr.lng])
    for (const e of establishments.slice(0, 40)) if (e.nearest) pts.push([e.nearest.lat, e.nearest.lng])
    if (pts.length < 2) return place ? [[place.lat - 0.35, place.lng - 0.45], [place.lat + 0.35, place.lng + 0.45]] : RO_LEAFLET_BOUNDS
    return pts as LatLngBoundsExpression
  }, [place, profPoints, establishments])

  return (
    <BaseMap highlight={place?.municipalityId ?? null}>
      <FitBounds bounds={bounds} />
      {establishments.map((r) =>
        r.nearest ? (
          <PlaceMarker key={r.item.id} lat={r.nearest.lat} lng={r.nearest.lng} category={r.item.category} selected={hovered === r.item.id}>
            <strong>{r.item.name}</strong>
            <br />
            {r.item.type_name} · {ref.municipalityById.get(r.item.municipality_id)?.name}
            {r.distanceKm != null && place ? (
              <>
                <br />
                {formatKm(r.distanceKm)} em linha reta
              </>
            ) : null}
            {r.nearest.approximate ? (
              <>
                <br />
                <em>Posição aproximada (sede do município)</em>
              </>
            ) : null}
            <br />
            <PopupLink to={`/estabelecimento/${r.item.id}`}>Ver detalhes</PopupLink>
          </PlaceMarker>
        ) : null,
      )}
      {profPoints.map(({ key, r, pr }) => (
        <ProfessionalMarker key={key} lat={pr.lat} lng={pr.lng} selected={hovered === r.item.id}>
          <strong>{professionalName(r.item)}</strong>
          <br />
          {publicSpecialties(r.item).map((s) => s.name).join(', ') || CATEGORY_LABEL[r.item.category]}
          <br />
          {pr.label}
          {pr.approximate ? ' (posição aproximada)' : ''}
          <br />
          <PopupLink to={`/profissional/${r.item.id}`}>Ver perfil</PopupLink>
        </ProfessionalMarker>
      ))}
      {place ? <OriginMarker lat={place.lat} lng={place.lng} label={place.label} /> : null}
    </BaseMap>
  )
}
