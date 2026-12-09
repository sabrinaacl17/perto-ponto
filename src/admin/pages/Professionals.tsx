import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Plus, Search, Stethoscope } from 'lucide-react'
import { useGateway, useReferenceData } from '@/data/context'
import type { Filter } from '@/db/contract'
import type { DataOrigin, ProfessionalCard, ProfessionalCategory, VerificationStatus } from '@/domain/types'
import { CATEGORY_LABEL, ORIGIN_LABEL, VERIFICATION_LABEL, councilLine, professionalName } from '@/domain/labels'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Form'
import { EmptyState, Notice, Spinner } from '@/components/ui/Feedback'
import { formatDate } from '@/lib/format'
import { AdminHeader, FilterRow, OriginBadge, Pager, StatusBadge, Table, Td, Th } from '../ui'

const PAGE = 25
type Row = Pick<ProfessionalCard, 'id' | 'full_name' | 'display_name' | 'category' | 'council' | 'council_number' | 'council_uf' | 'verification_status' | 'is_published' | 'data_origin' | 'municipality_ids' | 'updated_at'>

export function Professionals() {
  const gw = useGateway()
  const ref = useReferenceData()
  const [text, setText] = useState('')
  const [status, setStatus] = useState<VerificationStatus | ''>('')
  const [origin, setOrigin] = useState<DataOrigin | ''>('')
  const [category, setCategory] = useState<ProfessionalCategory | ''>('')
  const [municipality, setMunicipality] = useState('')
  const [page, setPage] = useState(0)

  const filters: Filter[] = [
    ...(text.trim().length >= 2 ? [{ col: ['full_name', 'display_name', 'council_number', 'email'], op: 'search' as const, value: text.trim() }] : []),
    ...(status ? [{ col: 'verification_status', op: 'eq' as const, value: status }] : []),
    ...(origin ? [{ col: 'data_origin', op: 'eq' as const, value: origin }] : []),
    ...(category ? [{ col: 'category', op: 'eq' as const, value: category }] : []),
    ...(municipality ? [{ col: 'municipality_ids', op: 'cs' as const, value: [Number(municipality)] }] : []),
  ]
  const q = useQuery({
    queryKey: ['admin', 'professionals', filters, page],
    queryFn: () =>
      gw.select<Row>('v_professional_cards', {
        columns: ['id', 'full_name', 'display_name', 'category', 'council', 'council_number', 'council_uf', 'verification_status', 'is_published', 'data_origin', 'municipality_ids', 'updated_at'],
        filters,
        order: [{ col: 'full_name' }],
        limit: PAGE,
        offset: page * PAGE,
        count: true,
      }),
    placeholderData: (p) => p,
  })
  const reset = () => setPage(0)

  return (
    <div>
      <AdminHeader
        title="Profissionais"
        description="Cadastros próprios, da equipe e demonstrativos. Só aparecem no site os validados e publicados."
        actions={<ButtonLink to="/admin/profissionais/novo" icon={<Plus className="size-4" />}>Novo profissional</ButtonLink>}
      />
      <FilterRow>
        <Field label="Buscar" className="min-w-56 flex-1">
          {(id) => (
            <span className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-navy-300" aria-hidden />
              <Input id={id} className="pl-9" placeholder="Nome, registro ou e-mail" value={text} onChange={(e) => { setText(e.target.value); reset() }} />
            </span>
          )}
        </Field>
        <Field label="Situação" className="w-40">
          {(id) => (
            <Select id={id} value={status} onChange={(e) => { setStatus(e.target.value as VerificationStatus | ''); reset() }}>
              <option value="">Todas</option>
              {Object.entries(VERIFICATION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Origem" className="w-48">
          {(id) => (
            <Select id={id} value={origin} onChange={(e) => { setOrigin(e.target.value as DataOrigin | ''); reset() }}>
              <option value="">Todas</option>
              {Object.entries(ORIGIN_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Profissão" className="w-48">
          {(id) => (
            <Select id={id} value={category} onChange={(e) => { setCategory(e.target.value as ProfessionalCategory | ''); reset() }}>
              <option value="">Todas</option>
              {Object.entries(CATEGORY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Município" className="w-52">
          {(id) => (
            <Select id={id} value={municipality} onChange={(e) => { setMunicipality(e.target.value); reset() }}>
              <option value="">Todos</option>
              {ref.municipalities.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          )}
        </Field>
      </FilterRow>

      {q.isError ? <Notice tone="error">{(q.error as Error).message}</Notice> : null}
      {q.isLoading ? (
        <div className="grid place-items-center py-20"><Spinner /></div>
      ) : !q.data?.rows.length ? (
        <EmptyState icon={<Stethoscope className="size-6" />} title="Nenhum profissional encontrado">Ajuste os filtros ou cadastre um novo profissional.</EmptyState>
      ) : (
        <>
          <Table
            head={
              <tr>
                <Th>Nome</Th>
                <Th>Profissão</Th>
                <Th>Registro</Th>
                <Th>Municípios</Th>
                <Th>Situação</Th>
                <Th>Origem</Th>
                <Th>Atualizado</Th>
              </tr>
            }
          >
            {q.data.rows.map((p) => (
              <tr key={p.id} className="hover:bg-baby-50/60">
                <Td>
                  <Link to={`/admin/profissionais/${p.id}`} className="font-medium text-navy-900 underline-offset-2 hover:underline">{professionalName(p)}</Link>
                </Td>
                <Td>{CATEGORY_LABEL[p.category]}</Td>
                <Td className="whitespace-nowrap">{councilLine(p) ?? '—'}</Td>
                <Td className="max-w-52 text-navy-500">
                  {p.municipality_ids.slice(0, 3).map((m) => ref.municipalityById.get(m)?.name).filter(Boolean).join(', ')}
                  {p.municipality_ids.length > 3 ? ` +${p.municipality_ids.length - 3}` : ''}
                </Td>
                <Td>
                  <div className="flex flex-wrap gap-1">
                    <StatusBadge status={p.verification_status} />
                    {p.is_published ? <Badge tone="solid">Publicado</Badge> : null}
                  </div>
                </Td>
                <Td><OriginBadge origin={p.data_origin} /></Td>
                <Td className="whitespace-nowrap text-navy-500">{formatDate(p.updated_at)}</Td>
              </tr>
            ))}
          </Table>
          <Pager page={page} pageSize={PAGE} total={q.data.count ?? 0} onPage={setPage} />
        </>
      )}
    </div>
  )
}
