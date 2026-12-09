import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Building2, Plus, Search } from 'lucide-react'
import { useGateway, useReferenceData } from '@/data/context'
import type { Filter } from '@/db/contract'
import type { DataOrigin, EstablishmentCard, EstablishmentCategory, VerificationStatus } from '@/domain/types'
import { ESTABLISHMENT_CATEGORY_LABEL, ORIGIN_LABEL, VERIFICATION_LABEL } from '@/domain/labels'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Form'
import { EmptyState, Notice, Spinner } from '@/components/ui/Feedback'
import { AdminHeader, FilterRow, OriginBadge, Pager, StatusBadge, Table, Td, Th } from '../ui'

const PAGE = 30

export function coordLabel(lat: number | null, source: string | null): string {
  if (lat == null) return 'sem posição'
  if (source === 'admin') return 'ajustada pela equipe'
  if (source === 'cnes') return 'CNES'
  if (source === 'cadastro') return 'informada no cadastro'
  if (source === 'sede_municipal') return 'sede do município (aproximada)'
  return source ?? 'informada'
}
type Row = Pick<EstablishmentCard, 'id' | 'name' | 'type_name' | 'category' | 'cnes_code' | 'municipality_id' | 'verification_status' | 'is_published' | 'data_origin' | 'lat' | 'coord_source'>

export function Establishments() {
  const gw = useGateway()
  const ref = useReferenceData()
  const [text, setText] = useState('')
  const [municipality, setMunicipality] = useState('')
  const [category, setCategory] = useState<EstablishmentCategory | ''>('')
  const [origin, setOrigin] = useState<DataOrigin | ''>('')
  const [status, setStatus] = useState<VerificationStatus | ''>('')
  const [coords, setCoords] = useState<'' | 'sem' | 'com'>('')
  const [page, setPage] = useState(0)
  const reset = () => setPage(0)

  const filters: Filter[] = [
    ...(text.trim().length >= 2 ? [{ col: ['name', 'legal_name', 'cnes_code', 'cnpj', 'address_street'], op: 'search' as const, value: text.trim() }] : []),
    ...(municipality ? [{ col: 'municipality_id', op: 'eq' as const, value: Number(municipality) }] : []),
    ...(category ? [{ col: 'category', op: 'eq' as const, value: category }] : []),
    ...(origin ? [{ col: 'data_origin', op: 'eq' as const, value: origin }] : []),
    ...(status ? [{ col: 'verification_status', op: 'eq' as const, value: status }] : []),
    ...(coords === 'sem' ? [{ col: 'lat', op: 'is' as const, value: null }] : coords === 'com' ? [{ col: 'lat', op: 'not_is' as const, value: null }] : []),
  ]
  const q = useQuery({
    queryKey: ['admin', 'establishments', filters, page],
    queryFn: () =>
      gw.select<Row>('v_establishment_cards', {
        columns: ['id', 'name', 'type_name', 'category', 'cnes_code', 'municipality_id', 'verification_status', 'is_published', 'data_origin', 'lat', 'coord_source'],
        filters,
        order: [{ col: 'name' }],
        limit: PAGE,
        offset: page * PAGE,
        count: true,
      }),
    placeholderData: (p) => p,
  })

  return (
    <div>
      <AdminHeader
        title="Estabelecimentos"
        description="Importados do CNES (dados públicos, ainda não validados pela equipe), cadastros próprios e demonstrativos."
        actions={<ButtonLink to="/admin/estabelecimentos/novo" icon={<Plus className="size-4" />}>Novo estabelecimento</ButtonLink>}
      />
      <FilterRow>
        <Field label="Buscar" className="min-w-56 flex-1">
          {(id) => (
            <span className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-navy-300" aria-hidden />
              <Input id={id} className="pl-9" placeholder="Nome, CNES, CNPJ ou rua" value={text} onChange={(e) => { setText(e.target.value); reset() }} />
            </span>
          )}
        </Field>
        <Field label="Município" className="w-48">
          {(id) => (
            <Select id={id} value={municipality} onChange={(e) => { setMunicipality(e.target.value); reset() }}>
              <option value="">Todos</option>
              {ref.municipalities.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Tipo" className="w-48">
          {(id) => (
            <Select id={id} value={category} onChange={(e) => { setCategory(e.target.value as EstablishmentCategory | ''); reset() }}>
              <option value="">Todos</option>
              {Object.entries(ESTABLISHMENT_CATEGORY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Origem" className="w-44">
          {(id) => (
            <Select id={id} value={origin} onChange={(e) => { setOrigin(e.target.value as DataOrigin | ''); reset() }}>
              <option value="">Todas</option>
              {Object.entries(ORIGIN_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Situação" className="w-36">
          {(id) => (
            <Select id={id} value={status} onChange={(e) => { setStatus(e.target.value as VerificationStatus | ''); reset() }}>
              <option value="">Todas</option>
              {Object.entries(VERIFICATION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Coordenadas" className="w-36">
          {(id) => (
            <Select id={id} value={coords} onChange={(e) => { setCoords(e.target.value as typeof coords); reset() }}>
              <option value="">Todas</option>
              <option value="com">Com posição</option>
              <option value="sem">Sem posição</option>
            </Select>
          )}
        </Field>
      </FilterRow>

      {q.isError ? <Notice tone="error">{(q.error as Error).message}</Notice> : null}
      {q.isLoading ? (
        <div className="grid place-items-center py-20"><Spinner /></div>
      ) : !q.data?.rows.length ? (
        <EmptyState icon={<Building2 className="size-6" />} title="Nenhum estabelecimento encontrado">Ajuste os filtros.</EmptyState>
      ) : (
        <>
          <Table
            head={
              <tr>
                <Th>Nome</Th>
                <Th>Tipo</Th>
                <Th>Município</Th>
                <Th>CNES</Th>
                <Th>Posição</Th>
                <Th>Situação</Th>
                <Th>Origem</Th>
              </tr>
            }
          >
            {q.data.rows.map((e) => (
              <tr key={e.id} className="hover:bg-baby-50/60">
                <Td><Link to={`/admin/estabelecimentos/${e.id}`} className="font-medium text-navy-900 underline-offset-2 hover:underline">{e.name}</Link></Td>
                <Td className="text-navy-600">{e.type_name}</Td>
                <Td>{ref.municipalityById.get(e.municipality_id)?.name}</Td>
                <Td className="tabular-nums">{e.cnes_code ?? '—'}</Td>
                <Td className="text-xs text-navy-500">{coordLabel(e.lat, e.coord_source)}</Td>
                <Td>
                  <div className="flex flex-wrap gap-1">
                    <StatusBadge status={e.verification_status} />
                    {e.is_published ? <Badge tone="solid">Publicado</Badge> : null}
                  </div>
                </Td>
                <Td><OriginBadge origin={e.data_origin} /></Td>
              </tr>
            ))}
          </Table>
          <Pager page={page} pageSize={PAGE} total={q.data.count ?? 0} onPage={setPage} />
        </>
      )}
    </div>
  )
}
