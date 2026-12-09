import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

export const inputClass =
  'w-full rounded-xl border border-line bg-white px-3.5 text-[15px] text-navy-900 placeholder:text-navy-300 transition-colors hover:border-navy-200 focus:border-baby-600 focus:outline-none focus:ring-4 focus:ring-baby-300/40 disabled:bg-baby-50 disabled:text-navy-400 aria-[invalid=true]:border-danger/60 aria-[invalid=true]:focus:ring-danger/15'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...rest }, ref) {
  return <input ref={ref} className={cn(inputClass, 'h-11', className)} {...rest} />
})

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...rest }, ref) {
  return <textarea ref={ref} className={cn(inputClass, 'min-h-24 py-2.5 leading-relaxed', className)} {...rest} />
})

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...rest }, ref) {
  return (
    <span className="relative block">
      <select ref={ref} className={cn(inputClass, 'h-11 appearance-none pr-9', className)} {...rest}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-navy-400" aria-hidden />
    </span>
  )
})

interface FieldProps {
  label: ReactNode
  hint?: ReactNode
  error?: string
  required?: boolean
  className?: string
  children: (id: string, describedBy: string | undefined, invalid: boolean) => ReactNode
}

/** Rótulo + controle + dica + erro, com ligações de acessibilidade. */
export function Field({ label, hint, error, required, className, children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errId = error ? `${id}-err` : undefined
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-navy-800">
        {label}
        {required ? <span className="ml-0.5 text-navy-400" aria-hidden> *</span> : null}
      </label>
      {children(id, describedBy, Boolean(error))}
      {hint ? <p id={hintId} className="text-xs leading-relaxed text-navy-400">{hint}</p> : null}
      {error ? <p id={errId} role="alert" className="text-xs font-medium text-danger">{error}</p> : null}
    </div>
  )
}

export function Checkbox({ label, hint, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; hint?: ReactNode }) {
  const id = useId()
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-start gap-3 rounded-xl p-1 text-sm text-navy-800', className)}>
      <input id={id} type="checkbox" className="mt-0.5 size-[18px] shrink-0 cursor-pointer rounded accent-navy-700" {...rest} />
      <span className="flex flex-col gap-0.5">
        <span>{label}</span>
        {hint ? <span className="text-xs text-navy-400">{hint}</span> : null}
      </span>
    </label>
  )
}

/** Grupo de botões alternáveis (chips). */
export function ChipToggle({ selected, onClick, children, className }: { selected: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors',
        selected ? 'border-baby-500 bg-baby-300/60 text-navy-900' : 'border-line bg-white text-navy-700 hover:border-baby-500 hover:bg-baby-50',
        className,
      )}
    >
      {children}
    </button>
  )
}
