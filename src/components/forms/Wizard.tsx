import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Check, CircleCheck } from 'lucide-react'
import { cn } from '@/lib/cn'

export function Stepper({ steps, current, onJump }: { steps: string[]; current: number; onJump?: (i: number) => void }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-2" aria-label="Etapas do cadastro">
      {steps.map((s, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={s} className="flex items-center gap-2">
            <button
              type="button"
              disabled={!done || !onJump}
              onClick={() => onJump?.(i)}
              aria-current={active ? 'step' : undefined}
              aria-label={`Etapa ${i + 1}: ${s}${done ? ' (concluída)' : ''}`}
              className={cn(
                'inline-flex h-8 items-center gap-2 rounded-full pl-1 pr-3 text-[13px] font-medium transition-colors',
                active ? 'bg-navy-900 text-white' : done ? 'bg-baby-200 text-navy-800 hover:bg-baby-300' : 'bg-white text-navy-400 ring-1 ring-line',
              )}
            >
              <span className={cn('grid size-6 place-items-center rounded-full text-[11px]', active ? 'bg-white/15' : done ? 'bg-white' : 'bg-baby-50')}>
                {done ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span className={cn(active ? '' : 'hidden sm:inline')}>{s}</span>
            </button>
            {i < steps.length - 1 ? <span className="hidden h-px w-4 bg-line sm:block" aria-hidden /> : null}
          </li>
        )
      })}
    </ol>
  )
}

export function FormCard({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      {description ? <p className="mt-1 text-sm leading-relaxed text-navy-400">{description}</p> : null}
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  )
}

export function SubmitSuccess({ title, protocol, children }: { title: string; protocol: string; children?: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-soft">
        <CircleCheck className="mx-auto size-12 text-navy-600" aria-hidden />
        <h1 className="mt-4 text-2xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-navy-500">
          Protocolo: <code className="rounded bg-baby-100 px-1.5 py-0.5 text-[13px] text-navy-800">{protocol.slice(0, 8).toUpperCase()}</code>
        </p>
        <div className="mx-auto mt-4 max-w-md space-y-2 text-sm leading-relaxed text-navy-600">{children}</div>
        <Link to="/" className="mt-7 inline-flex h-11 items-center rounded-xl bg-navy-900 px-5 text-sm font-medium text-white hover:bg-navy-700">
          Voltar ao início
        </Link>
      </div>
    </div>
  )
}

/** Erros de validação por campo (mapa caminho → mensagem). */
export type Errors = Record<string, string>
