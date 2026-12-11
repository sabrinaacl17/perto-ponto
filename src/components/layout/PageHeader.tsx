import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { CONTOURS, CONTOUR_VIEWBOX } from '@/intro/contours'
import { cn } from '@/lib/cn'

const WIDTH = { '3xl': 'max-w-3xl', '4xl': 'max-w-4xl', '6xl': 'max-w-6xl' } as const

/**
 * Curvas de nível de Rondônia, só como textura (sem pontos nem nomes): a cartografia decorativa
 * não pode sugerir que existe atendimento em algum lugar.
 */
export function Contours({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${CONTOUR_VIEWBOX.w} ${CONTOUR_VIEWBOX.h}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn('pointer-events-none absolute inset-0 size-full text-navy-300', className)}
    >
      {CONTOURS.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="currentColor" strokeOpacity={0.22} strokeWidth={1} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  )
}

/** Cabeçalho das páginas internas, na mesma linguagem da página inicial. */
export function PageHeader({
  eyebrow, title, lead, back, width = '6xl', children, compact,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  lead?: ReactNode
  back?: { to: string; label: string }
  width?: keyof typeof WIDTH
  children?: ReactNode
  /** Título menor, para formulários e páginas de trabalho. */
  compact?: boolean
}) {
  return (
    <section className="relative overflow-hidden border-b border-line/70 bg-hero">
      <Contours className="[mask-image:radial-gradient(ellipse_60%_90%_at_25%_50%,transparent_30%,black_100%)]" />
      <div className={cn('relative mx-auto w-full px-4 sm:px-6', WIDTH[width], compact ? 'pb-8 pt-7 sm:pb-10 sm:pt-9' : 'pb-10 pt-9 sm:pb-14 sm:pt-12')}>
        {back ? (
          <Link to={back.to} className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-[0.04em] text-navy-500 hover:text-navy-900">
            <ArrowLeft className="size-4" aria-hidden /> {back.label}
          </Link>
        ) : null}
        {eyebrow ? (
          <p className="flex w-fit items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-[12.5px] font-medium text-navy-600 ring-1 ring-line">
            <span className="size-1.5 rounded-full bg-gold-500" aria-hidden />
            {eyebrow}
          </p>
        ) : null}
        <h1
          className={cn(
            'text-balance font-semibold tracking-[-0.03em] text-navy-900',
            eyebrow ? 'mt-4' : '',
            compact ? 'text-[28px] leading-[1.1] sm:text-[34px]' : 'max-w-3xl text-[32px] leading-[1.06] sm:text-[44px]',
          )}
        >
          {title}
        </h1>
        {lead ? <div className="mt-3 max-w-2xl text-pretty text-[15.5px] leading-relaxed text-navy-600 sm:text-[16.5px]">{lead}</div> : null}
        {children}
      </div>
    </section>
  )
}

/** Faixa de fundo com curvas de nível, atrás do topo de perfis e páginas de trabalho. */
export function PageBand({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-x-0 top-0 -z-10 h-[300px] overflow-hidden border-b border-line/70 bg-hero', className)}>
      <Contours className="[mask-image:radial-gradient(ellipse_60%_90%_at_25%_50%,transparent_30%,black_100%)]" />
    </div>
  )
}
