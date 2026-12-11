import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'outline' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-[background,color,box-shadow,border-color] duration-150 select-none disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-navy-900 text-white hover:bg-navy-700 active:bg-navy-950 shadow-[0_1px_0_rgb(255_255_255/0.08)_inset]',
  secondary: 'bg-baby-400 text-navy-900 hover:bg-baby-500 active:bg-baby-500',
  soft: 'bg-baby-100 text-navy-700 hover:bg-baby-200 active:bg-baby-300',
  ghost: 'text-navy-700 hover:bg-baby-100 active:bg-baby-200',
  outline: 'border border-line bg-white text-navy-800 hover:border-baby-500 hover:bg-baby-50',
  danger: 'border border-danger/30 bg-white text-danger hover:bg-danger/5',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 rounded-2xl px-5 text-[14.5px] font-semibold tracking-[0.02em]',
  icon: 'h-10 w-10 p-0',
}

export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(base, variants[variant], sizes[size], className)
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', size = 'md', loading, icon, className, children, type = 'button', disabled, ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={buttonClass(variant, size, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  )
})

export function ButtonLink({
  variant = 'primary', size = 'md', icon, className, children, ...rest
}: LinkProps & { variant?: ButtonVariant; size?: ButtonSize; icon?: ReactNode }) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      {children}
    </Link>
  )
}

/** Link externo: sempre em nova aba, sem repassar a origem (noopener/noreferrer). */
export function ExternalButton({
  variant = 'outline', size = 'md', icon, className, children, ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: ButtonVariant; size?: ButtonSize; icon?: ReactNode }) {
  return (
    <a target="_blank" rel="noopener noreferrer" className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      {children}
    </a>
  )
}
