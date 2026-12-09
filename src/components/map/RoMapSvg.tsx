// Mapa vetorial leve de Rondônia (malha IBGE local), sem tiles nem internet.
// Usado como prévia na página inicial e como mapa coroplético no painel.
import { useEffect, useMemo, useState } from 'react'
import { loadRoGeo, type MunicipalityCollection } from '@/lib/ro-geo'
import type { Geometry } from '@/lib/geo'

const W = 600
const PAD = 8

function project(geo: MunicipalityCollection) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  const k = Math.cos((-10.9 * Math.PI) / 180)
  const each = (g: Geometry, fn: (x: number, y: number) => void) => {
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates
    for (const poly of polys) for (const ring of poly) for (const [lng, lat] of ring) fn(lng * k, -lat)
  }
  for (const f of geo.features) each(f.geometry, (x, y) => {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y)
  })
  const s = (W - PAD * 2) / (maxX - minX)
  const H = Math.ceil((maxY - minY) * s + PAD * 2)
  const toXY = (lng: number, lat: number): [number, number] => [PAD + (lng * k - minX) * s, PAD + (-lat - minY) * s]
  const paths = geo.features.map((f) => {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
    const d = polys
      .map((poly) => poly.map((ring) => ring.map(([lng, lat], i) => `${i ? 'L' : 'M'}${toXY(lng, lat).map((n) => n.toFixed(1)).join(' ')}`).join('') + 'Z').join(''))
      .join('')
    return { id: f.properties.id, name: f.properties.name, regionId: f.properties.region_id, d }
  })
  return { paths, H, toXY }
}

interface Props {
  fillFor: (municipalityId: number, regionId: number) => string
  titleFor?: (municipalityId: number, name: string) => string
  highlight?: number | null
  onSelect?: (municipalityId: number) => void
  points?: { lat: number; lng: number; key: string }[]
  className?: string
  label: string
}

export function RoMapSvg({ fillFor, titleFor, highlight, onSelect, points, className, label }: Props) {
  const [geo, setGeo] = useState<MunicipalityCollection | null>(null)
  useEffect(() => {
    let alive = true
    loadRoGeo().then((g) => alive && setGeo(g)).catch(() => undefined)
    return () => {
      alive = false
    }
  }, [])
  const proj = useMemo(() => (geo ? project(geo) : null), [geo])
  if (!proj) return <div className={className} aria-hidden style={{ aspectRatio: '600 / 520' }} />
  return (
    <svg viewBox={`0 0 ${W} ${proj.H}`} className={className} role="img" aria-label={label}>
      {proj.paths.map((p) => (
        <path
          key={p.id}
          d={p.d}
          fill={fillFor(p.id, p.regionId)}
          stroke={highlight === p.id ? '#0A1A33' : '#ffffff'}
          strokeWidth={highlight === p.id ? 2 : 0.8}
          strokeLinejoin="round"
          className={onSelect ? 'cursor-pointer transition-opacity hover:opacity-80' : undefined}
          onClick={onSelect ? () => onSelect(p.id) : undefined}
        >
          <title>{titleFor ? titleFor(p.id, p.name) : p.name}</title>
        </path>
      ))}
      {points?.map((pt) => {
        const [x, y] = proj.toXY(pt.lng, pt.lat)
        return <circle key={pt.key} cx={x} cy={y} r={2.4} fill="#0A1A33" stroke="#fff" strokeWidth={0.8} />
      })}
    </svg>
  )
}

/** Tons de azul para as 7 regiões de saúde (identidade 100% azul). */
export const REGION_FILLS = ['#BFDDF7', '#93C3EC', '#D7EAFB', '#7DB6E8', '#AFD3F3', '#A3CBEF', '#CFE5F9']

export function regionFill(regionIds: number[], regionId: number): string {
  const i = regionIds.indexOf(regionId)
  return REGION_FILLS[(i < 0 ? 0 : i) % REGION_FILLS.length]
}
