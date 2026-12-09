import { useEffect, useState, type ReactNode } from 'react'
import { GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet'
import type { LatLngBoundsExpression, PathOptions } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { loadRoGeo, type MunicipalityCollection } from '@/lib/ro-geo'
import { OFFLINE } from '@/lib/external'
import { RO_BOUNDS } from '@/lib/geo'
import { cn } from '@/lib/cn'
import { MAP_BORDER, MAP_GREEN, MAP_GREEN_DARK, MAP_YELLOW } from './colors'

export const RO_LEAFLET_BOUNDS: LatLngBoundsExpression = [
  [RO_BOUNDS.south, RO_BOUNDS.west],
  [RO_BOUNDS.north, RO_BOUNDS.east],
]

function Boundaries({ highlight, styleFor }: { highlight?: number | null; styleFor?: (id: number, regionId: number) => PathOptions }) {
  const [geo, setGeo] = useState<MunicipalityCollection | null>(null)
  useEffect(() => {
    let alive = true
    loadRoGeo().then((g) => alive && setGeo(g)).catch(() => undefined)
    return () => {
      alive = false
    }
  }, [])
  if (!geo) return null
  return (
    <GeoJSON
      key={`${highlight ?? 'none'}-${styleFor ? 'custom' : 'base'}`}
      data={geo as unknown as GeoJSON.FeatureCollection}
      interactive={false}
      style={(f) => {
        const id = (f?.properties as { id: number }).id
        const regionId = (f?.properties as { region_id: number }).region_id
        const base: PathOptions = {
          color: id === highlight ? MAP_GREEN_DARK : MAP_BORDER,
          weight: id === highlight ? 2.4 : 1,
          opacity: id === highlight ? 1 : 0.9,
          fillColor: id === highlight ? MAP_YELLOW : MAP_GREEN,
          fillOpacity: id === highlight ? 0.75 : OFFLINE ? 0.7 : 0.38,
        }
        return styleFor && id !== highlight ? { ...base, ...styleFor(id, regionId) } : base
      }}
      onEachFeature={(f, layer) => {
        // nome do município escolhido, escrito sobre ele
        const props = f.properties as { id: number; name: string }
        if (props.id === highlight) layer.bindTooltip(props.name, { permanent: true, direction: 'center', className: 'pp-map-label' })
      }}
    />
  )
}

export function FitBounds({ bounds, padding = 40, maxZoom = 12 }: { bounds: LatLngBoundsExpression | null; padding?: number; maxZoom?: number }) {
  const map = useMap()
  const key = JSON.stringify(bounds)
  useEffect(() => {
    if (bounds) map.fitBounds(bounds, { padding: [padding, padding], maxZoom })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map])
  return null
}

/** Corrige o tamanho do mapa quando o contêiner muda (ex.: alternar lista/mapa no celular). */
export function InvalidateOnResize() {
  const map = useMap()
  useEffect(() => {
    const el = map.getContainer()
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(el)
    return () => ro.disconnect()
  }, [map])
  return null
}

interface BaseMapProps {
  children?: ReactNode
  className?: string
  highlight?: number | null
  styleFor?: (id: number, regionId: number) => PathOptions
}

export function BaseMap({ children, className, highlight, styleFor }: BaseMapProps) {
  return (
    <MapContainer bounds={RO_LEAFLET_BOUNDS} preferCanvas zoomSnap={0.5} className={cn('h-full w-full', className)} attributionControl>
      {OFFLINE ? null : (
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> · Malha: IBGE'
          maxZoom={18}
        />
      )}
      <Boundaries highlight={highlight} styleFor={styleFor} />
      <InvalidateOnResize />
      {children}
    </MapContainer>
  )
}
