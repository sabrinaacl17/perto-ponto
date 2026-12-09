import { CircleMarker, Marker, Popup } from 'react-leaflet'
import { divIcon } from 'leaflet'
import { Link } from 'react-router'
import type { ReactNode } from 'react'
import type { EstablishmentCategory } from '@/domain/types'

/** Cores por tipo — somente tons de azul, distinguidos também por tamanho/borda. */
export const CATEGORY_STYLE: Record<EstablishmentCategory, { fill: string; radius: number }> = {
  hospital: { fill: '#021A31', radius: 7 },
  pronto_atendimento: { fill: '#15395E', radius: 6.5 },
  unidade_basica: { fill: '#365A80', radius: 5 },
  policlinica: { fill: '#23486F', radius: 5.5 },
  clinica: { fill: '#52698A', radius: 5 },
  consultorio: { fill: '#8799B0', radius: 4.5 },
  laboratorio: { fill: '#9A7429', radius: 5 },
  imagem: { fill: '#7A5B1F', radius: 5 },
  apoio_diagnostico: { fill: '#B08A3E', radius: 4.5 },
  reabilitacao: { fill: '#6D82A0', radius: 4.5 },
  saude_mental: { fill: '#2B4F78', radius: 4.5 },
  hemoterapia: { fill: '#23486F', radius: 5 },
  outro: { fill: '#95A5B9', radius: 4 },
}

export function PlaceMarker({
  lat, lng, category, children, selected, onClick, faded,
}: { lat: number; lng: number; category: EstablishmentCategory; children?: ReactNode; selected?: boolean; onClick?: () => void; faded?: boolean }) {
  const s = CATEGORY_STYLE[category] ?? CATEGORY_STYLE.outro
  return (
    <CircleMarker
      center={[lat, lng]}
      radius={selected ? s.radius + 3 : s.radius}
      pathOptions={{ color: selected ? '#D1A44F' : '#ffffff', weight: selected ? 2.5 : 1.5, fillColor: s.fill, fillOpacity: faded ? 0.45 : 0.95 }}
      eventHandlers={onClick ? { click: onClick } : undefined}
    >
      {children ? <Popup>{children}</Popup> : null}
    </CircleMarker>
  )
}

const personSvg =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>'

const makeProfessionalIcon = (selected: boolean) =>
  divIcon({
    className: '',
    html: `<div class="pp-marker" style="width:${selected ? 34 : 28}px;height:${selected ? 34 : 28}px;background:#E1E7EE;color:#032443;border-color:${selected ? '#D1A44F' : '#fff'}">${personSvg}</div>`,
    iconSize: selected ? [34, 34] : [28, 28],
    iconAnchor: selected ? [17, 17] : [14, 14],
    popupAnchor: [0, -14],
  })
const PROFESSIONAL_ICON = { on: makeProfessionalIcon(true), off: makeProfessionalIcon(false) }
const professionalIcon = (selected: boolean) => (selected ? PROFESSIONAL_ICON.on : PROFESSIONAL_ICON.off)

export function ProfessionalMarker({ lat, lng, children, selected, onClick }: { lat: number; lng: number; children?: ReactNode; selected?: boolean; onClick?: () => void }) {
  return (
    <Marker position={[lat, lng]} icon={professionalIcon(Boolean(selected))} zIndexOffset={selected ? 1000 : 500} eventHandlers={onClick ? { click: onClick } : undefined}>
      {children ? <Popup>{children}</Popup> : null}
    </Marker>
  )
}

const originIcon = divIcon({
  className: '',
  html: '<div style="width:22px;height:22px;border-radius:9999px;background:#D1A44F;border:4px solid #fff;box-shadow:0 0 0 6px rgba(209,164,79,.3),0 2px 6px rgba(3,36,67,.35)"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

export function OriginMarker({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  return (
    <Marker position={[lat, lng]} icon={originIcon} zIndexOffset={2000}>
      <Popup>
        <strong>{label}</strong>
        <br />
        Ponto de partida das distâncias (linha reta).
      </Popup>
    </Marker>
  )
}

export function PopupLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="mt-1 inline-block font-medium text-navy-600 underline-offset-2 hover:underline">
      {children}
    </Link>
  )
}
