// Marca Perto Ponto: um ponto no mapa (pino) com a cruz da saúde, cujo braço
// superior aponta para o norte. Lockup: "perto ponto" + "saúde · norte".
import { cn } from '@/lib/cn'

export const MARK_PIN = 'M20 46C14 39 6 29.5 6 19.5a14 14 0 0 1 28 0C34 29.5 26 39 20 46Z'
export const MARK_CROSS =
  'M20 9.6 24.6 15.2H22.6V16.9H27.5V22.1H22.6V28.4H17.4V22.1H12.5V16.9H17.4V15.2H15.4Z'

export function LogoMark({ className, inverse = false, title }: { className?: string; inverse?: boolean; title?: string }) {
  return (
    <svg viewBox="0 0 40 48" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <path d={MARK_PIN} fill={inverse ? '#A9D2F5' : '#0A1A33'} />
      <path d={MARK_CROSS} fill={inverse ? '#0A1A33' : '#A9D2F5'} />
    </svg>
  )
}

interface LogoProps {
  variant?: 'horizontal' | 'stacked'
  inverse?: boolean
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function Logo({ variant = 'horizontal', inverse = false, className, size = 'md' }: LogoProps) {
  const word = inverse ? 'text-white' : 'text-navy-900'
  const accent = inverse ? 'text-baby-400' : 'text-navy-600'
  const tag = inverse ? 'text-baby-300/80' : 'text-navy-400'
  const markSize = { sm: 'h-7', md: 'h-9', lg: 'h-14' }[size]
  const textSize = { sm: 'text-[17px]', md: 'text-[21px]', lg: 'text-[34px]' }[size]
  const tagSize = { sm: 'text-[8.5px]', md: 'text-[9.5px]', lg: 'text-[12px]' }[size]

  if (variant === 'stacked') {
    return (
      <span className={cn('inline-flex flex-col items-center gap-2', className)} aria-label="Perto Ponto — saúde, norte">
        <LogoMark className={cn(markSize, 'w-auto')} inverse={inverse} />
        <span className={cn('font-semibold leading-none tracking-[-0.03em]', textSize, word)}>
          perto <span className={accent}>ponto</span>
        </span>
        <span className={cn('font-medium uppercase leading-none tracking-[0.28em]', tagSize, tag)}>saúde · norte</span>
      </span>
    )
  }
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)} aria-label="Perto Ponto — saúde, norte">
      <LogoMark className={cn(markSize, 'w-auto shrink-0')} inverse={inverse} />
      <span className="flex flex-col gap-[5px]">
        <span className={cn('font-semibold leading-none tracking-[-0.03em]', textSize, word)}>
          perto <span className={accent}>ponto</span>
        </span>
        <span className={cn('font-medium uppercase leading-none tracking-[0.28em]', tagSize, tag)}>saúde · norte</span>
      </span>
    </span>
  )
}
