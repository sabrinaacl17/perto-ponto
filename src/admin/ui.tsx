import { useState, type ReactNode } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/Toast'
import type { DataOrigin, VerificationStatus } from '@/domain/types'
import { ORIGIN_LABEL, VERIFICATION_LABEL } from '@/domain/labels'
import { cn } from '@/lib/cn'

export function AdminHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[22px] font-semibold leading-tight">{title}</h1>
        {description ? <p className="mt-1 max-w-3xl text-sm text-navy-400">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}

const STATUS_TONE: Record<VerificationStatus, BadgeTone> = {
  pendente: 'baby',
  em_analise: 'baby',
  validado: 'navy',
  rejeitado: 'danger',
  suspenso: 'muted',
}

export function StatusBadge({ status }: { status: VerificationStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{VERIFICATION_LABEL[status]}</Badge>
}

export function OriginBadge({ origin }: { origin: DataOrigin }) {
  return <Badge tone={origin === 'demonstrativo' ? 'baby' : 'outline'}>{ORIGIN_LABEL[origin]}</Badge>
}

/** Filtros: sempre uma linha acima do conteúdo que eles afetam. */
export function FilterRow({ children }: { children: ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-white p-3">{children}</div>
}

export function Table({ head, children, empty }: { head: ReactNode; children: ReactNode; empty?: ReactNode }) {
  return (
    <div className="relative overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-baby-50 text-xs uppercase tracking-wide text-navy-400">{head}</thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
      {empty}
    </div>
  )
}

export const Th = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <th scope="col" className={cn('px-4 py-2.5 font-medium', className)}>{children}</th>
)
export const Td = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <td className={cn('px-4 py-3 align-top', className)}>{children}</td>
)

export function Pager({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  return (
    <div className="mt-3 flex items-center justify-between text-xs text-navy-500">
      <span>
        {total ? `${page * pageSize + 1}–${Math.min(total, (page + 1) * pageSize)} de ${total.toLocaleString('pt-BR')}` : 'Nenhum registro'}
      </span>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={page === 0} onClick={() => onPage(page - 1)}>Anterior</Button>
        <Button size="sm" variant="outline" disabled={page + 1 >= pages} onClick={() => onPage(page + 1)}>Próxima</Button>
      </div>
    </div>
  )
}

/** Mutação administrativa com aviso de sucesso/erro e invalidação do cache. */
export function useAdminAction<A>(fn: (args: A) => Promise<unknown>, success: string) {
  const qc = useQueryClient()
  const toast = useToast()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      toast({ tone: 'success', title: success })
      void qc.invalidateQueries()
    },
    onError: (e) => toast({ tone: 'error', title: 'Não foi possível concluir', body: e instanceof Error ? e.message : String(e) }),
  })
}

export function ConfirmButton({
  label, title, body, confirmLabel, onConfirm, variant = 'danger', disabled, icon,
}: { label: string; title: string; body: ReactNode; confirmLabel: string; onConfirm: () => Promise<unknown> | void; variant?: 'danger' | 'primary' | 'outline'; disabled?: boolean; icon?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  return (
    <>
      <Button variant={variant} disabled={disabled} onClick={() => setOpen(true)} icon={icon}>{label}</Button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        side="center"
        title={title}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button
              variant={variant === 'outline' ? 'primary' : variant}
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                try {
                  await onConfirm()
                  setOpen(false)
                } finally {
                  setBusy(false)
                }
              }}
            >
              {busy ? 'Aguarde…' : confirmLabel}
            </Button>
          </div>
        }
      >
        <div className="text-sm leading-relaxed text-navy-600">{body}</div>
      </Sheet>
    </>
  )
}

export function KV({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-line rounded-xl border border-line text-sm">
      {items.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[130px_1fr] gap-3 px-3 py-2">
          <dt className="text-navy-400">{k}</dt>
          <dd className="min-w-0 break-words text-navy-800">{v ?? '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
