import { useEffect } from 'react'
import { useMap, useMapEvents } from 'react-leaflet'
import { BaseMap } from './BaseMap'
import { PlaceMarker } from './markers'
import { insideRoBounds, type LatLng } from '@/lib/geo'

function ClickHandler({ onPick }: { onPick: (p: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onPick({ lat: Number(e.latlng.lat.toFixed(6)), lng: Number(e.latlng.lng.toFixed(6)) })
    },
  })
  return null
}

function CenterOn({ center, zoom }: { center: LatLng | null; zoom: number }) {
  const map = useMap()
  const key = center ? `${center.lat},${center.lng}` : ''
  useEffect(() => {
    if (center) map.setView([center.lat, center.lng], zoom)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return null
}

/** Clique no mapa para marcar a posição do estabelecimento. */
export function CoordinatePicker({ value, onChange, focus }: { value: LatLng | null; onChange: (p: LatLng) => void; focus: LatLng | null }) {
  return (
    <BaseMap>
      <CenterOn center={value ?? focus} zoom={value ? 16 : 13} />
      <ClickHandler onPick={(p) => insideRoBounds(p) && onChange(p)} />
      {value ? <PlaceMarker lat={value.lat} lng={value.lng} category="clinica" selected /> : null}
    </BaseMap>
  )
}
