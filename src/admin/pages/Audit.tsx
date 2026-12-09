import { Fragment, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, History } from 'lucide-react'
import { useGateway } from '@/data/context'
import type { Filter } from '@/db/contract'
import type { AuditLog } from '@/domain/types'
import { Field, Select } from '@/components/ui/Form'
import { EmptyState, Notice, Spinner } from '@/components/ui/Feedback'
import { Button } from '@/components/ui/Button'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/cn'
import { AdminHeader, FilterRow, Pager } from '../ui'
import { diffKeys, useStaffNames } from '../data'

const PAGE = 40
const ENTITY_LABEL: Record<string, string> = {
  professionals: 'Profissional', professional_credentials: 'Título / RQE', establishments: 'Estabelecimento', schedules: 'Agenda',
  campaigns: 'Campanha', coupons: 'Cupom', advertisements: 'Anúncio', change_requests: 'Solicitação', profiles: 'Conta da equipe',
  specialties: 'Especialidade', municipalities: 'Município', localities: 'Localidade', health_regions: 'Região de saúde',
  anatomical_regions: 'Região anatômica', health_needs: 'Necessidade de saúde', system: 'Sistema',
}
const ACTION_LABEL: Record<string, string> = {
  INSERT: 'Criação', UPDATE: 'Alteração', DELETE: 'Remoção', SAVE: 'Salvo no editor', PURGE_DEMO: 'Remoção de demonstrativos',
}
const CONTEXT_LABEL: Record<string, string> = {
  cadastro_publico: 'Formulário público',
  revisao_solicitacao: 'Análise de solicitação',
  editor_profissional: 'Editor de profissional',
  editor_estabelecimento: 'Editor de estabelecimento',
  remocao_dados_demonstrativos: 'Remoção de dados demonstrativos',
  conta_equipe: 'Conta da equipe',
}
const contextLabel = (c: string) => CONTEXT_LABEL[c.split(':')[0]] ?? c
const PERIODS:[string, string, number | null][] = [['7', 'Últimos 7 dias', 7], ['30', 'Últimos 30 dias', 30], ['90', 'Últimos 90 dias', 90], ['todos', 'Todo o período', null]]

export function Audit() {
  const gw = useGateway()
  const [params, setParams] = useSearchParams()
  const entity = params.get('entidade') ?? ''
  const entityId = params.get('id') ?? ''
  const [period, setPeriod] = useState('30')
  const [action, setAction] = useState('')
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState<number | null>(null)
  const days = PERIODS.find(([k]) => k === period)?.[2] ?? null
  const names = useStaffNames()

  const filters: Filter[] = [
    ...(days ? [{ col: 'occurred_at', op: 'gte' as const, value: new Date(Date.now() - days * 864e5).toISOString() }] : []),
    ...(entity ? [{ col: 'entity_type', op: 'eq' as const, value: entity }] : []),
    ...(entityId ? [{ col: 'entity_id', op: 'eq' as const, value: entityId }] : []),
    ...(action ? [{ col: 'action', op: 'eq' as const, value: action }] : []),
  ]
  const q = useQuery({
    queryKey: ['admin', 'audit', filters, page],
    queryFn: () => gw.select<AuditLog>('audit_logs', { filters, order: [{ col: 'occurred_at', asc: false }, { col: 'id', asc: false }], limit: PAGE, offset: page * PAGE, count: true }),
    placeholderData: (p) => p,
  })
  const setEntity = (v: string) => {
    const next = new URLSearchParams(params)
    if (v) next.set('entidade', v)
    else next.delete('entidade')
    next.delete('id')
    setParams(next, { replace: true })
    setPage(0)
  }

  return (
    <div>
      <AdminHeader
        title="Histórico de alterações"
        description="Registro automático de criações, alterações e remoções feitas no banco, com quem fez e quando. Não pode ser editado pelo painel."
      />
      <FilterRow>
        <Field label="Período" className="w-44">
          {(id) => (
            <Select id={id} value={period} onChange={(e) => { setPeriod(e.target.value); setPage(0) }}>
              {PERIODS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Registro" className="w-52">
          {(id) => (
            <Select id={id} value={entity} onChange={(e) => setEntity(e.target.value)}>
              <option value="">Todos</option>
              {Object.entries(ENTITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Ação" className="w-44">
          {(id) => (
            <Select id={id} value={action} onChange={(e) => { setAction(e.target.value); setPage(0) }}>
              <option value="">Todas</option>
              {Object.entries(ACTION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        {entityId ? (
          <Button variant="ghost" size="sm" className="mb-1.5" onClick={() => { const n = new URLSearchParams(params); n.delete('id'); setParams(n, { replace: true }) }}>
            Mostrando um único registro · limpar
          </Button>
        ) : null}
      </FilterRow>

      {q.isError ? <Notice tone="error">{(q.error as Error).message}</Notice> : null}
      {q.isLoading ? (
        <div className="grid place-items-center py-20"><Spinner /></div>
      ) : !q.data?.rows.length ? (
        <EmptyState icon={<History className="size-6" />} title="Nenhum registro no período" />
      ) : (
        <>
          <div className="relative overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-baby-50 text-xs uppercase tracking-wide text-navy-400">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">Quando</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Quem</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Ação</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Registro</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Campos</th>
                  <th scope="col" className="w-10 px-4 py-2.5"><span className="sr-only">Detalhes</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {q.data.rows.map((a) => {
                  const fields = diffKeys(a.old_data, a.new_data)
                  const label = String((a.new_data ?? a.old_data)?.name ?? (a.new_data ?? a.old_data)?.full_name ?? (a.new_data ?? a.old_data)?.title ?? (a.new_data ?? a.old_data)?.code ?? '')
                  return (
                    <Fragment key={a.id}>
                      <tr className="align-top">
                        <td className="whitespace-nowrap px-4 py-2.5 text-navy-500">{formatDateTime(a.occurred_at)}</td>
                        <td className="px-4 py-2.5">
                          {a.actor_id && names.data?.get(a.actor_id) ? names.data.get(a.actor_id) : a.actor_label ?? <span className="text-navy-400">sistema / cadastro público</span>}
                        </td>
                        <td className="px-4 py-2.5">{ACTION_LABEL[a.action] ?? a.action}{a.context ? <span className="block text-xs text-navy-400">{contextLabel(a.context)}</span> : null}</td>
                        <td className="px-4 py-2.5">
                          {ENTITY_LABEL[a.entity_type] ?? a.entity_type}
                          {label ? <span className="block max-w-64 truncate text-xs text-navy-500">{label}</span> : null}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-navy-500">{a.action === 'UPDATE' ? fields.slice(0, 5).join(', ') + (fields.length > 5 ? '…' : '') : '—'}</td>
                        <td className="px-4 py-2.5">
                          <button type="button" aria-expanded={open === a.id} aria-label="Ver detalhes" onClick={() => setOpen(open === a.id ? null : a.id)} className="grid size-7 place-items-center rounded-lg text-navy-500 hover:bg-baby-100">
                            <ChevronDown className={cn('size-4 transition-transform', open === a.id && 'rotate-180')} />
                          </button>
                        </td>
                      </tr>
                      {open === a.id ? (
                        <tr>
                          <td colSpan={6} className="bg-baby-50/60 px-4 py-3">
                            <AuditDetail a={a} fields={fields} />
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
          <Pager page={page} pageSize={PAGE} total={q.data.count ?? 0} onPage={setPage} />
        </>
      )}
    </div>
  )
}

function show(v: unknown): string {
  if (v == null || v === '') return '—'
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

function AuditDetail({ a, fields }: { a: AuditLog; fields: string[] }) {
  if (a.action === 'UPDATE') {
    return (
      <table className="w-full text-left text-[13px]">
        <thead className="text-xs text-navy-500"><tr><th className="py-1 pr-3 font-medium">Campo</th><th className="py-1 pr-3 font-medium">Antes</th><th className="py-1 font-medium">Depois</th></tr></thead>
        <tbody>
          {fields.map((k) => (
            <tr key={k} className="align-top">
              <td className="py-1 pr-3 font-medium">{k}</td>
              <td className="max-w-md break-words py-1 pr-3 text-navy-500">{show(a.old_data?.[k])}</td>
              <td className="max-w-md break-words py-1 text-navy-900">{show(a.new_data?.[k])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    )
  }
  const data = a.new_data ?? a.old_data ?? {}
  return (
    <dl className="grid gap-x-6 gap-y-1 text-[13px] sm:grid-cols-2">
      {Object.entries(data).slice(0, 40).map(([k, v]) => (
        <div key={k} className="flex gap-2"><dt className="shrink-0 font-medium">{k}:</dt><dd className="min-w-0 break-words text-navy-600">{show(v)}</dd></div>
      ))}
    </dl>
  )
}
