import { AtSign, Globe, Mail, MessageCircle, Navigation, Phone, CalendarCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { buttonClass, type ButtonSize, type ButtonVariant } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { formatPhone } from '@/lib/format'
import { googleDirectionsHref, instagramHref, osmDirectionsHref, safeExternalUrl, telHref, whatsappHref } from '@/lib/links'
import type { LatLng } from '@/lib/geo'
import { cn } from '@/lib/cn'

interface ContactData {
  phone?: string | null
  whatsapp?: string | null
  email?: string | null
  instagram?: string | null
  website?: string | null
  booking_url?: string | null
}

/**
 * Botões de contato. Em perfis demonstrativos, nenhum contato real é aberto:
 * o clique explica que o perfil é fictício (sem botões "mortos").
 */
export function ContactButtons({
  data, demo, size = 'sm', show = ['whatsapp', 'phone'], className, name,
}: {
  data: ContactData
  demo: boolean
  size?: ButtonSize
  show?: ('whatsapp' | 'phone' | 'email' | 'instagram' | 'website' | 'booking')[]
  className?: string
  name?: string
}) {
  const toast = useToast()
  const demoClick = (e: React.MouseEvent) => {
    if (!demo) return
    e.preventDefault()
    toast({ tone: 'info', title: 'Contato demonstrativo', body: 'Este perfil é fictício, criado só para demonstrar a plataforma. Nenhuma mensagem ou ligação foi feita.' })
  }
  const items: { key: string; href: string; label: string; icon: ReactNode; variant: ButtonVariant; external?: boolean }[] = []
  if (show.includes('whatsapp') && data.whatsapp)
    items.push({ key: 'wa', href: whatsappHref(data.whatsapp, name ? `Olá! Encontrei ${name} no Perto Ponto.` : undefined), label: 'WhatsApp', icon: <MessageCircle className="size-4" />, variant: 'secondary', external: true })
  if (show.includes('phone') && data.phone) items.push({ key: 'tel', href: telHref(data.phone), label: formatPhone(data.phone), icon: <Phone className="size-4" />, variant: 'outline' })
  if (show.includes('email') && data.email) items.push({ key: 'mail', href: `mailto:${data.email}`, label: data.email, icon: <Mail className="size-4" />, variant: 'outline' })
  if (show.includes('instagram') && data.instagram)
    items.push({ key: 'ig', href: instagramHref(data.instagram), label: `@${data.instagram}`, icon: <AtSign className="size-4" />, variant: 'outline', external: true })
  const site = safeExternalUrl(data.website)
  if (show.includes('website') && site) items.push({ key: 'web', href: site, label: 'Site', icon: <Globe className="size-4" />, variant: 'outline', external: true })
  const booking = safeExternalUrl(data.booking_url)
  if (show.includes('booking') && booking)
    items.push({ key: 'book', href: booking, label: 'Agendar pelo link do profissional', icon: <CalendarCheck className="size-4" />, variant: 'primary', external: true })
  if (!items.length) return null
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {items.map((i) => (
        <a
          key={i.key}
          href={i.href}
          onClick={demoClick}
          target={i.external ? '_blank' : undefined}
          rel={i.external ? 'noopener noreferrer' : undefined}
          className={buttonClass(i.variant, size)}
        >
          {i.icon}
          <span className="max-w-[220px] truncate">{i.label}</span>
        </a>
      ))}
    </div>
  )
}

/** "Como chegar": abre o app de mapas da pessoa (Google Maps ou OpenStreetMap). */
export function DirectionsButtons({ dest, origin, size = 'sm', approximate }: { dest: LatLng; origin?: LatLng | null; size?: ButtonSize; approximate?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={googleDirectionsHref(dest, origin)} target="_blank" rel="noopener noreferrer" className={buttonClass('soft', size)}>
        <Navigation className="size-4" /> Como chegar
      </a>
      <a href={osmDirectionsHref(dest, origin)} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-navy-500 hover:text-navy-900">
        Rota no OpenStreetMap
      </a>
      {approximate ? <span className="text-xs text-navy-400">Destino aproximado (sede do município)</span> : null}
    </div>
  )
}
