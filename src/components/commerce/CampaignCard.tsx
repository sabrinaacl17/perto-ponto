import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Copy, ExternalLink, Megaphone, Ticket } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { useGateway, useReferenceData } from '@/data/context'
import type { CampaignWithCoupons } from '@/data/queries'
import type { Advertisement, Coupon } from '@/domain/types'
import { formatCurrency, formatDate } from '@/lib/format'
import { safeExternalUrl } from '@/lib/links'
import { useToast } from '@/components/ui/Toast'
import { professionalName } from '@/domain/labels'

function discountText(c: Coupon) {
  return c.discount_type === 'percentual' ? `${Number(c.discount_value)}% de desconto` : `${formatCurrency(Number(c.discount_value))} de desconto`
}

export function CouponBox({ coupon }: { coupon: Coupon }) {
  const toast = useToast()
  return (
    <div className="rounded-xl border border-dashed border-baby-500 bg-baby-50 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-semibold text-navy-900">
          <Ticket className="size-4 text-navy-500" aria-hidden />
          {discountText(coupon)}
        </span>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(coupon.code)
              toast({ tone: 'success', title: `Cupom ${coupon.code} copiado` })
            } catch {
              toast({ tone: 'info', title: `Cupom: ${coupon.code}` })
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 font-mono text-[13px] font-semibold tracking-wide text-navy-800 ring-1 ring-line hover:ring-baby-500"
          aria-label={`Copiar cupom ${coupon.code}`}
        >
          {coupon.code}
          <Copy className="size-3.5 text-navy-400" aria-hidden />
        </button>
      </div>
      <p className="mt-1.5 text-[13px] text-navy-700">{coupon.service_description}</p>
      <p className="mt-1 text-xs leading-relaxed text-navy-400">
        {coupon.rules} Válido de {formatDate(coupon.valid_from)} a {formatDate(coupon.valid_until)}.
      </p>
    </div>
  )
}

export function CampaignCard({ c }: { c: CampaignWithCoupons }) {
  const ref = useReferenceData()
  const mun = c.municipality_id ? ref.municipalityById.get(c.municipality_id) : null
  const cta = safeExternalUrl(c.cta_url)
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        {c.is_sponsored ? <Badge tone="solid" icon={<Megaphone className="size-3" />}>Patrocinado</Badge> : <Badge tone="navy">Campanha</Badge>}
        {c.data_origin === 'demonstrativo' ? <Badge tone="baby">Demonstrativo</Badge> : null}
        {mun ? <Badge tone="outline">{mun.name}</Badge> : null}
      </div>
      <h3 className="mt-3 text-[17px] font-semibold leading-snug">{c.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{c.description}</p>
      <p className="mt-2 text-xs text-navy-400">Até {formatDate(c.ends_at)}</p>
      {c.coupons.length ? (
        <div className="mt-4 space-y-2">
          {c.coupons.map((k) => (
            <CouponBox key={k.id} coupon={k} />
          ))}
        </div>
      ) : null}
      <div className="mt-auto pt-4">
        {c.establishment ? (
          <Link to={`/estabelecimento/${c.establishment.id}`} className="text-sm font-medium text-navy-600 hover:text-navy-900">
            {c.establishment.name} →
          </Link>
        ) : c.professional ? (
          <Link to={`/profissional/${c.professional.id}`} className="text-sm font-medium text-navy-600 hover:text-navy-900">
            {professionalName(c.professional)} →
          </Link>
        ) : null}
        {cta ? (
          <a href={cta} target="_blank" rel="noopener noreferrer sponsored" className="ml-3 inline-flex items-center gap-1 text-sm text-navy-500 hover:text-navy-900">
            Saiba mais <ExternalLink className="size-3.5" />
          </a>
        ) : null}
        {c.responsible_note ? <p className="mt-3 border-t border-line pt-3 text-[11.5px] leading-relaxed text-navy-400">{c.responsible_note}</p> : null}
      </div>
    </article>
  )
}

/** Anúncio sempre identificado como publicidade; impressões e cliques são contados sem dados pessoais. */
export function AdSlot({ ad, compact }: { ad: Advertisement; compact?: boolean }) {
  const gw = useGateway()
  const counted = useRef(false)
  const [visible, setVisible] = useState(false)
  const el = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!el.current) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.5 })
    io.observe(el.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (visible && !counted.current) {
      counted.current = true
      gw.rpc('pp_track_ad', { p_ad_id: ad.id, p_kind: 'impression' }).catch(() => undefined)
    }
  }, [visible, gw, ad.id])
  const url = safeExternalUrl(ad.target_url)
  return (
    <aside ref={el} className={`rounded-2xl border border-line bg-gradient-to-br from-white to-baby-100/60 ${compact ? 'p-4' : 'p-5'}`} aria-label="Publicidade">
      <div className="flex items-center gap-1.5">
        <Badge tone="solid">Publicidade</Badge>
        {ad.data_origin === 'demonstrativo' ? <Badge tone="baby">Demonstrativo</Badge> : null}
      </div>
      <p className="mt-2.5 text-xs font-medium uppercase tracking-wide text-navy-400">{ad.advertiser_name}</p>
      <h3 className="mt-1 text-[16px] font-semibold leading-snug">{ad.title}</h3>
      {ad.body ? <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{ad.body}</p> : null}
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={() => gw.rpc('pp_track_ad', { p_ad_id: ad.id, p_kind: 'click' }).catch(() => undefined)}
          className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-navy-600 hover:text-navy-900"
        >
          Conhecer <ExternalLink className="size-3.5" />
        </a>
      ) : null}
      {ad.responsible_note ? <p className="mt-3 text-[11px] leading-relaxed text-navy-400">{ad.responsible_note}</p> : null}
      <p className="mt-2 text-[11px] text-navy-300">Anúncios não alteram a ordem dos resultados nem a validação de profissionais.</p>
    </aside>
  )
}
