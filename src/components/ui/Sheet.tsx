import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
  side?: 'right' | 'center'
  className?: string
}

/**
 * Painel modal acessível baseado em <dialog> nativo (foco preso, Esc fecha).
 * No celular aparece como folha inferior; no desktop, lateral ou central.
 */
export function Sheet({ open, onClose, title, description, children, footer, side = 'right', className }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
      className={cn(
        'm-0 max-h-none max-w-none bg-transparent p-0 backdrop:bg-navy-950/35 backdrop:backdrop-blur-[2px]',
        'fixed inset-0 h-full w-full open:flex',
        side === 'right' ? 'items-end justify-center sm:items-stretch sm:justify-end' : 'items-end justify-center sm:items-center',
      )}
    >
      {open ? (
        <div
          className={cn(
            'flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-lift animate-slide-up',
            side === 'right' ? 'sm:max-h-none sm:h-full sm:w-[440px] sm:rounded-none sm:rounded-l-2xl' : 'sm:max-w-lg sm:rounded-2xl',
            className,
          )}
        >
          <header className="flex items-start gap-3 border-b border-line px-5 pb-4 pt-5">
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-lg font-semibold leading-snug">{title}</h2>
              {description ? <div className="mt-1 text-sm text-navy-400">{description}</div> : null}
            </div>
            <button type="button" onClick={onClose} className="-mr-1 grid size-9 shrink-0 place-items-center rounded-lg text-navy-400 hover:bg-baby-100 hover:text-navy-800" aria-label="Fechar">
              <X className="size-5" />
            </button>
          </header>
          <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
          {footer ? <footer className="border-t border-line bg-baby-50/60 px-5 py-4">{footer}</footer> : null}
        </div>
      ) : null}
    </dialog>
  )
}
