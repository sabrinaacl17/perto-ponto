import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Check, ExternalLink, Inbox, X } from 'lucide-react'
import { useGateway, useReferenceData } from '@/data/context'
import type { ChangeRequest, EstablishmentCard, ProfessionalCard, RequestType } from '@/domain/types'
import {
  CATEGORY_LABEL, CREDENTIAL_LABEL, REQUEST_TYPE_LABEL, councilLine, professionalName,
} from '@/domain/labels'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Field, Select, Textarea } from '@/components/ui/Form'
import { EmptyState, Notice, Spinner } from '@/components/ui/Feedback'
import { Sheet } from '@/components/ui/Sheet'
import { CFM_BUSCA_MEDICOS, cnesHref } from '@/lib/links'
import { formatCnpj, formatDateTime, formatPhone } from '@/lib/format'
import { AdminHeader, FilterRow, KV, OriginBadge, Pager, StatusBadge, Table, Td, Th, useAdminAction } from '../ui'
import { useAdminEstablishment, useAdminProfessional, useStaffNames } from '../data'

const PAGE = 25
const FIELD_LABEL: Record<string, string> = {
  phone: 'Telefone', whatsapp: 'WhatsApp', email: 'E-mail', instagram: 'Instagram', website: 'Site',
  booking_url: 'Agendamento on-line', bio: 'Apresentação', experience: 'Experiência',
  opening_hours: 'Horário de funcionamento', description: 'Descrição',
}
const RIGHT_LABEL: Record<string, string> = {
  confirmacao_acesso: 'Confirmação e acesso aos dados', correcao: 'Correção', eliminacao: 'Eliminação de dados',
  revogacao: 'Revogação do consentimento', informacao: 'Informação sobre compartilhamento', outro: 'Outro pedido',
}

type StatusFilter = 'pendente' | 'aprovada' | 'rejeitada' | 'todas'

export function Requests() {
  const gw = useGateway()
  const [status, setStatus] = useState<StatusFilter>('pendente')
  const [type, setType] = useState<RequestType | ''>('')
  const [page, setPage] = useState(0)
  const [openId, setOpenId] = useState<string | null>(null)

  const q = useQuery({
    queryKey: ['admin', 'requests', status, type, page],
    queryFn: () =>
      gw.select<ChangeRequest>('change_requests', {
        filters: [
          ...(status !== 'todas' ? [{ col: 'status', op: 'eq' as const, value: status }] : []),
          ...(type ? [{ col: 'request_type', op: 'eq' as const, value: type }] : []),
        ],
        order: [{ col: 'created_at', asc: status === 'pendente' }],
        limit: PAGE,
        offset: page * PAGE,
        count: true,
      }),
    placeholderData: (p) => p,
  })
  const rows = q.data?.rows ?? []
  const names = useEntityNames(rows)
  const current = rows.find((r) => r.id === openId) ?? null

  return (
    <div>
      <AdminHeader
        title="Solicitações"
        description="Novos cadastros, pedidos de atualização e solicitações de titulares (LGPD). Nada é publicado sem análise da equipe."
      />
      <FilterRow>
        <Field label="Situação" className="w-44">
          {(id) => (
            <Select id={id} value={status} onChange={(e) => { setStatus(e.target.value as StatusFilter); setPage(0) }}>
              <option value="pendente">Pendentes</option>
              <option value="aprovada">Aprovadas</option>
              <option value="rejeitada">Rejeitadas</option>
              <option value="todas">Todas</option>
            </Select>
          )}
        </Field>
        <Field label="Tipo" className="w-64">
          {(id) => (
            <Select id={id} value={type} onChange={(e) => { setType(e.target.value as RequestType | ''); setPage(0) }}>
              <option value="">Todos os tipos</option>
              {Object.entries(REQUEST_TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
      </FilterRow>

      {q.isError ? <Notice tone="error">{(q.error as Error).message}</Notice> : null}
      {q.isLoading ? (
        <div className="grid place-items-center py-20"><Spinner /></div>
      ) : rows.length === 0 ? (
        <EmptyState icon={<Inbox className="size-6" />} title={status === 'pendente' ? 'Nenhuma solicitação pendente' : 'Nenhuma solicitação encontrada'}>
          Novos cadastros feitos pelo site aparecem aqui para validação.
        </EmptyState>
      ) : (
        <>
          <Table
            head={
              <tr>
                <Th>Recebida em</Th>
                <Th>Tipo</Th>
                <Th>Registro</Th>
                <Th>Solicitante</Th>
                <Th>Situação</Th>
                <Th><span className="sr-only">Ações</span></Th>
              </tr>
            }
          >
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-baby-50/60">
                <Td className="whitespace-nowrap text-navy-500">{formatDateTime(r.created_at)}</Td>
                <Td>{REQUEST_TYPE_LABEL[r.request_type]}</Td>
                <Td className="font-medium text-navy-900">{r.entity_id ? names.get(r.entity_id) ?? '—' : '—'}</Td>
                <Td>
                  <span className="block">{r.requester_name}</span>
                  <span className="block text-xs text-navy-400">{r.requester_email}</span>
                </Td>
                <Td><RequestStatus status={r.status} /></Td>
                <Td className="text-right">
                  <Button size="sm" variant={r.status === 'pendente' ? 'primary' : 'outline'} onClick={() => setOpenId(r.id)}>
                    {r.status === 'pendente' ? 'Analisar' : 'Ver'}
                  </Button>
                </Td>
              </tr>
            ))}
          </Table>
          <Pager page={page} pageSize={PAGE} total={q.data?.count ?? 0} onPage={setPage} />
        </>
      )}
      {current ? <ReviewSheet request={current} name={current.entity_id ? names.get(current.entity_id) : undefined} onClose={() => setOpenId(null)} /> : null}
    </div>
  )
}

function RequestStatus({ status }: { status: ChangeRequest['status'] }) {
  if (status === 'pendente') return <Badge tone="baby">Pendente</Badge>
  if (status === 'aprovada') return <Badge tone="navy">Aprovada</Badge>
  return <Badge tone="danger">Rejeitada</Badge>
}

function useEntityNames(rows: ChangeRequest[]) {
  const gw = useGateway()
  const profIds = [...new Set(rows.filter((r) => r.entity_id && r.request_type.includes('profissional')).map((r) => r.entity_id as string))]
  const estIds = [...new Set(rows.filter((r) => r.entity_id && r.request_type.includes('estabelecimento')).map((r) => r.entity_id as string))]
  const q = useQuery({
    queryKey: ['admin', 'request-names', profIds, estIds],
    enabled: profIds.length + estIds.length > 0,
    queryFn: async () => {
      const [p, e] = await Promise.all([
        profIds.length
          ? gw.select<{ id: string; full_name: string; display_name: string | null }>('v_professional_cards', { columns: ['id', 'full_name', 'display_name'], filters: [{ col: 'id', op: 'in', value: profIds }] })
          : Promise.resolve({ rows: [] }),
        estIds.length
          ? gw.select<{ id: string; name: string }>('v_establishment_cards', { columns: ['id', 'name'], filters: [{ col: 'id', op: 'in', value: estIds }] })
          : Promise.resolve({ rows: [] }),
      ])
      return new Map<string, string>([...p.rows.map((x) => [x.id, professionalName(x)] as const), ...e.rows.map((x) => [x.id, x.name] as const)])
    },
  })
  return useMemo(() => q.data ?? new Map<string, string>(), [q.data])
}

function ReviewSheet({ request: r, name, onClose }: { request: ChangeRequest; name?: string; onClose: () => void }) {
  const gw = useGateway()
  const staff = useStaffNames()
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const review = useAdminAction(
    (decision: 'aprovada' | 'rejeitada') => gw.rpc('pp_review_request', { p_request_id: r.id, p_decision: decision, p_notes: notes.trim() || null }),
    'Solicitação analisada',
  )
  const decide = (decision: 'aprovada' | 'rejeitada') => {
    if (decision === 'rejeitada' && notes.trim().length < 5) {
      setError('Explique o motivo da rejeição (fica registrado no histórico).')
      return
    }
    setError(null)
    review.mutate(decision, { onSuccess: onClose })
  }
  const isLgpd = r.request_type === 'direitos_titular'
  const pending = r.status === 'pendente'

  return (
    <Sheet
      open
      onClose={onClose}
      title={REQUEST_TYPE_LABEL[r.request_type]}
      description={name ?? `Recebida em ${formatDateTime(r.created_at)}`}
      className="sm:w-[560px]"
      footer={
        pending ? (
          <div className="space-y-3">
            <Field label="Observações da análise" hint={isLgpd ? 'Registre como e quando o titular foi respondido.' : 'Ficam no histórico. Obrigatórias para rejeitar.'} error={error ?? undefined}>
              {(id, d, inv) => <Textarea id={id} aria-describedby={d} aria-invalid={inv} value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-16" maxLength={1000} />}
            </Field>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" icon={<X className="size-4" />} disabled={review.isPending} onClick={() => decide('rejeitada')}>
                {isLgpd ? 'Indeferir' : 'Rejeitar'}
              </Button>
              <Button icon={<Check className="size-4" />} disabled={review.isPending} onClick={() => decide('aprovada')}>
                {isLgpd ? 'Marcar como atendida' : r.request_type.startsWith('novo') ? 'Aprovar e publicar' : 'Aplicar alterações'}
              </Button>
            </div>
          </div>
        ) : undefined
      }
    >
      <div className="space-y-5">
        {!pending ? (
          <Notice tone="info">
            {r.status === 'aprovada' ? 'Aprovada' : 'Rejeitada'} em {formatDateTime(r.reviewed_at)}
            {r.reviewed_by ? ` por ${staff.data?.get(r.reviewed_by) ?? 'membro da equipe'}` : ''}.
            {r.review_notes ? <span className="mt-1 block">“{r.review_notes}”</span> : null}
          </Notice>
        ) : null}
        <section>
          <h3 className="mb-2 text-sm font-semibold">Solicitante</h3>
          <KV items={[
            ['Nome', r.requester_name],
            ['E-mail', <a key="e" className="underline" href={`mailto:${r.requester_email}`}>{r.requester_email}</a>],
            ['Telefone', r.requester_phone ? formatPhone(r.requester_phone) : null],
          ]} />
        </section>
        {r.request_type === 'novo_profissional' && r.entity_id ? <NewProfessional id={r.entity_id} /> : null}
        {r.request_type === 'novo_estabelecimento' && r.entity_id ? <NewEstablishment id={r.entity_id} /> : null}
        {r.request_type.startsWith('atualizacao') ? <ChangesView request={r} /> : null}
        {isLgpd ? <LgpdView request={r} /> : null}
      </div>
    </Sheet>
  )
}

function NewProfessional({ id }: { id: string }) {
  const ref = useReferenceData()
  const q = useAdminProfessional(id)
  const p = q.data
  if (q.isLoading) return <Spinner />
  if (!p) return <Notice tone="warning">Cadastro não encontrado (pode ter sido removido).</Notice>
  const rqePending = p.credentials.filter((c) => c.kind === 'rqe' && c.verification_status !== 'validado')
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">Profissional</h3>
        <div className="flex gap-1.5"><OriginBadge origin={p.data_origin} /><StatusBadge status={p.verification_status} /></div>
      </div>
      <KV items={[
        ['Nome', p.full_name],
        ['Profissão', CATEGORY_LABEL[p.category]],
        ['Registro', councilLine(p) ?? '—'],
        ['Especialidades', p.specialties.length ? p.specialties.map((s) => `${s.name}${s.rqe_number ? ` (RQE ${s.rqe_number})` : ''}`).join('; ') : '—'],
        ['Municípios', p.municipality_ids.map((m) => ref.municipalityById.get(m)?.name).filter(Boolean).join(', ') || '—'],
        ['Locais', p.establishments.map((e) => e.name).join('; ') || '—'],
        ['Agenda', p.schedules.length ? `${p.schedules.length} período(s) informado(s)` : '—'],
        ['Contatos', [p.phone && formatPhone(p.phone), p.whatsapp && `WhatsApp ${formatPhone(p.whatsapp)}`, p.email].filter(Boolean).join(' · ') || '—'],
      ]} />
      {p.credentials.length ? (
        <div>
          <p className="mb-1.5 text-xs font-medium text-navy-500">Títulos informados</p>
          <ul className="space-y-1 text-[13px]">
            {p.credentials.map((c) => (
              <li key={c.id} className="flex items-start justify-between gap-2">
                <span>{CREDENTIAL_LABEL[c.kind].split(' — ')[0]}: {c.title}{c.registry_number ? ` · nº ${c.registry_number}/${c.registry_uf ?? ''}` : ''}</span>
                <StatusBadge status={c.verification_status} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <Notice tone="warning">
        Antes de aprovar, confira o registro no conselho profissional.
        {p.category === 'medico' ? ' Para médicos, confirme CRM e cada RQE no portal do CFM.' : ''}
        {rqePending.length ? ` Depois da aprovação, valide os ${rqePending.length} RQE na ficha do profissional — até lá as especialidades médicas não aparecem publicamente.` : ''}
      </Notice>
      <div className="flex flex-wrap gap-2">
        <Link to={`/admin/profissionais/${p.id}`} className="inline-flex h-9 items-center rounded-xl border border-line px-3 text-sm font-medium text-navy-800 hover:bg-baby-50">
          Abrir ficha completa
        </Link>
        {p.category === 'medico' ? (
          <a href={CFM_BUSCA_MEDICOS} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-medium text-navy-800 hover:bg-baby-50">
            Portal de busca do CFM <ExternalLink className="size-3.5" aria-hidden />
          </a>
        ) : null}
      </div>
    </section>
  )
}

function NewEstablishment({ id }: { id: string }) {
  const ref = useReferenceData()
  const q = useAdminEstablishment(id)
  const e = q.data
  if (q.isLoading) return <Spinner />
  if (!e) return <Notice tone="warning">Cadastro não encontrado (pode ter sido removido).</Notice>
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">Estabelecimento</h3>
        <div className="flex gap-1.5"><OriginBadge origin={e.data_origin} /><StatusBadge status={e.verification_status} /></div>
      </div>
      <KV items={[
        ['Nome', e.name],
        ['Razão social', e.legal_name],
        ['Tipo', e.type_name],
        ['CNES', e.cnes_code ? String(e.cnes_code) : '—'],
        ['CNPJ', e.cnpj ? formatCnpj(e.cnpj) : '—'],
        ['Município', ref.municipalityById.get(e.municipality_id)?.name],
        ['Endereço', [e.address_street, e.address_number, e.address_district].filter(Boolean).join(', ') || '—'],
        ['Coordenadas', e.lat != null ? `${e.lat.toFixed(5)}, ${e.lng?.toFixed(5)}` : 'não informadas'],
        ['Contatos', [e.phone && formatPhone(e.phone), e.email].filter(Boolean).join(' · ') || '—'],
      ]} />
      <Notice tone="warning">Confira o CNES e o CNPJ em fontes oficiais antes de aprovar. A aprovação publica o estabelecimento no site e no mapa.</Notice>
      <div className="flex flex-wrap gap-2">
        <Link to={`/admin/estabelecimentos/${e.id}`} className="inline-flex h-9 items-center rounded-xl border border-line px-3 text-sm font-medium text-navy-800 hover:bg-baby-50">
          Abrir ficha completa
        </Link>
        {e.cnes_code ? (
          <a href={cnesHref(e.cnes_code)} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-medium text-navy-800 hover:bg-baby-50">
            Consultar no CNES <ExternalLink className="size-3.5" aria-hidden />
          </a>
        ) : null}
      </div>
    </section>
  )
}

function ChangesView({ request: r }: { request: ChangeRequest }) {
  const isProf = r.request_type === 'atualizacao_profissional'
  const prof = useAdminProfessional(isProf ? r.entity_id ?? undefined : undefined)
  const est = useAdminEstablishment(!isProf ? r.entity_id ?? undefined : undefined)
  const current = (isProf ? prof.data : est.data) as (ProfessionalCard | EstablishmentCard | null | undefined)
  const changes = (r.payload?.changes ?? {}) as Record<string, string>
  const message = typeof r.payload?.message === 'string' ? r.payload.message : null
  const fmt = (k: string, v: unknown) => (v == null || v === '' ? '—' : k === 'phone' || k === 'whatsapp' ? formatPhone(String(v)) : String(v))
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold">Alterações propostas</h3>
      {Object.keys(changes).length === 0 ? (
        <p className="text-sm text-navy-500">Nenhum campo alterado.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-baby-50 text-xs text-navy-500">
              <tr><th className="px-3 py-2 font-medium">Campo</th><th className="px-3 py-2 font-medium">Atual</th><th className="px-3 py-2 font-medium">Proposto</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {Object.entries(changes).map(([k, v]) => (
                <tr key={k} className="align-top">
                  <td className="px-3 py-2 font-medium">{FIELD_LABEL[k] ?? k}</td>
                  <td className="break-words px-3 py-2 text-navy-500">{fmt(k, current ? (current as unknown as Record<string, unknown>)[k] : null)}</td>
                  <td className="break-words px-3 py-2 text-navy-900">{fmt(k, v)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {message ? <p className="rounded-xl bg-baby-50 p-3 text-[13px] text-navy-700">Mensagem: “{message}”</p> : null}
      <p className="text-xs text-navy-400">
        Só contatos e textos de apresentação são aplicados automaticamente. Especialidades, agenda e vínculos são ajustados pela equipe na ficha.
      </p>
    </section>
  )
}

function LgpdView({ request: r }: { request: ChangeRequest }) {
  const right = String(r.payload?.right ?? '')
  const message = typeof r.payload?.message === 'string' ? r.payload.message : ''
  return (
    <section className="space-y-3">
      <KV items={[['Direito', RIGHT_LABEL[right] ?? right], ['Mensagem', message || '—']]} />
      <Notice tone="info">
        Responda ao titular pelo e-mail informado. A LGPD (art. 19) prevê resposta completa em até 15 dias. Para correções e exclusões, use as
        fichas de profissionais/estabelecimentos — tudo fica registrado no histórico.
      </Notice>
    </section>
  )
}
