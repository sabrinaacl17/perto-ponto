import type { ReactNode } from 'react'
import { CircleAlert, Info, LoaderCircle, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'

export function Spinner({ className, label = 'Carregando…' }: { className?: string; label?: string }) {
  return (
    <span role="status" className={cn('inline-flex items-center gap-2 text-sm text-navy-400', className)}>
      <LoaderCircle className="size-4 animate-spin" aria-hidden />
      {label}
    </span>
  )
}

export function Notice({
  tone = 'info', title, children, className, icon,
}: { tone?: 'info' | 'warning' | 'error' | 'emergency'; title?: ReactNode; children?: ReactNode; className?: string; icon?: ReactNode }) {
  const styles = {
    info: 'border-baby-300 bg-baby-100/70 text-navy-800',
    warning: 'border-navy-200 bg-white text-navy-800',
    error: 'border-danger/25 bg-danger/5 text-navy-900',
    emergency: 'border-danger/25 bg-danger/5 text-navy-900',
  }[tone]
  const Icon = tone === 'info' ? Info : tone === 'warning' ? TriangleAlert : CircleAlert
  return (
    <div className={cn('flex gap-3 rounded-2xl border px-4 py-3 text-sm leading-relaxed', styles, className)} role={tone === 'error' ? 'alert' : undefined}>
      <span className={cn('mt-0.5 shrink-0', tone === 'error' || tone === 'emergency' ? 'text-danger' : 'text-navy-600')}>
        {icon ?? <Icon className="size-[18px]" aria-hidden />}
      </span>
      <div className="min-w-0">
        {title ? <p className="font-medium text-navy-900">{title}</p> : null}
        {children ? <div className={cn(title ? 'mt-0.5' : '', 'text-navy-700')}>{children}</div> : null}
      </div>
    </div>
  )
}

export function EmptyState({ title, children, action, icon }: { title: ReactNode; children?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-navy-200 bg-white/60 px-6 py-10 text-center">
      {icon ? <div className="mb-3 text-navy-300">{icon}</div> : null}
      <p className="font-medium text-navy-900">{title}</p>
      {children ? <div className="mt-1.5 max-w-md text-sm leading-relaxed text-navy-400">{children}</div> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function Section({ title, description, action, children, className, id }: { title: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn('scroll-mt-24', className)}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold sm:text-[22px]">{title}</h2>
          {description ? <p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy-400">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl bg-baby-100', className)} aria-hidden />
}
