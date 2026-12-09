// Links externos gerados a partir de dados cadastrados. Nenhum é chamado
// automaticamente: só abrem quando a pessoa clica.
import type { LatLng } from './geo'

export function telHref(digits: string): string {
  return `tel:+55${digits.replace(/\D/g, '')}`
}

export function whatsappHref(digits: string, text?: string): string {
  const d = digits.replace(/\D/g, '')
  const base = `https://wa.me/55${d}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

export function instagramHref(handle: string): string {
  return `https://www.instagram.com/${handle.replace(/^@/, '')}/`
}

/** Rotas no Google Maps (o app do usuário calcula o trajeto). */
export function googleDirectionsHref(dest: LatLng, origin?: LatLng | null): string {
  const p = new URLSearchParams({ api: '1', destination: `${dest.lat},${dest.lng}` })
  if (origin) p.set('origin', `${origin.lat},${origin.lng}`)
  return `https://www.google.com/maps/dir/?${p.toString()}`
}

/** Rotas no OpenStreetMap (alternativa livre). */
export function osmDirectionsHref(dest: LatLng, origin?: LatLng | null): string {
  const route = origin ? `${origin.lat},${origin.lng};${dest.lat},${dest.lng}` : `;${dest.lat},${dest.lng}`
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(route)}`
}

export function cnesHref(code: number): string {
  return `https://cnes.datasus.gov.br/pages/estabelecimentos/consulta.jsp?search=${code}`
}

/** Portal público de busca de médicos do CFM (conferência manual de CRM/RQE). */
export const CFM_BUSCA_MEDICOS = 'https://portal.cfm.org.br/busca-medicos/'

export function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null
  } catch {
    return null
  }
}
