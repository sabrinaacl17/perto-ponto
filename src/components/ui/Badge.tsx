import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type BadgeTone = 'navy' | 'baby' | 'outline' | 'muted' | 'solid' | 'danger'

const tones: Record<BadgeTone, string> = {
  navy: 'bg-navy-100 text-navy-700',
  baby: 'bg-baby-300/60 text-navy-800',
  outline: 'border border-line bg-white text-navy-600',
  muted: 'bg-baby-100 text-navy-400',
  solid: 'bg-navy-800 text-white',
  danger: 'bg-danger/10 text-danger',
}

export function Badge({ tone = 'navy', icon, children, className, title }: { tone?: BadgeTone; icon?: ReactNode; children: ReactNode; className?: string; title?: string }) {
  return (
    <span title={title} className={cn('inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[11.5px] font-medium leading-none', tones[tone], className)}>
      {icon}
      {children}
    </span>
  )
}
