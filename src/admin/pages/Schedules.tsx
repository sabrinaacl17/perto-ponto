import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { CalendarClock } from 'lucide-react'
import { useGateway, useReferenceData } from '@/data/context'
import type { Filter } from '@/db/contract'
import type { CardSchedule, ScheduleStatus } from '@/domain/types'
import { SCHEDULE_STATUS_LABEL, professionalName } from '@/domain/labels'
import { Field, Select } from '@/components/ui/Form'
import { EmptyState, Notice, Spinner } from '@/components/ui/Feedback'
import { WEEKDAYS } from '@/lib/format'
import { AdminHeader, FilterRow, Pager } from '../ui'
import { ScheduleRow } from './ProfessionalAdmin'

const PAGE = 20

interface Row {
  id: string
  professional_id: string
  municipality_id: number
  establishment_id: string | null
  weekday: number
  start_time: string | null
  end_time: string | null
  frequency: CardSchedule['frequency']
  status: ScheduleStatus
  effective_status: ScheduleStatus
  confirmed_at: string | null
  has_confirmed_slots: boolean
  slots_confirmed_until: string | null
  notes: string | null
}

export function Schedules() {
  const gw = useGateway()
  const ref = useReferenceData()
  const [status, setStatus] = useState<ScheduleStatus | ''>('informada')
  const [municipality, setMunicipality] = useState('')
  const [page, setPage] = useState(0)
  const filters: Filter[] = [
    ...(status ? [{ col: 'effective_status', op: 'eq' as const, value: status }] : []),
    ...(municipality ? [{ col: 'municipality_id', op: 'eq' as const, value: Number(municipality) }] : []),
  ]
  const q = useQuery({
    queryKey: ['admin', 'schedules', filters, page],
    queryFn: async () => {
      const res = await gw.select<Row>('v_schedules', {
        filters,
        order: [{ col: 'municipality_id' }, { col: 'weekday' }, { col: 'start_time' }],
        limit: PAGE,
        offset: page * PAGE,
        count: true,
      })
      const profIds = [...new Set(res.rows.map((r) => r.professional_id))]
      const estIds = [...new Set(res.rows.map((r) => r.establishment_id).filter(Boolean))] as string[]
      const [profs, ests] = await Promise.all([
        profIds.length ? gw.select<{ id: string; full_name: string; display_name: string | null }>('v_professional_cards', { columns: ['id', 'full_name', 'display_name'], filters: [{ col: 'id', op: 'in', value: profIds }] }) : Promise.resolve({ rows: [] }),
        estIds.length ? gw.select<{ id: string; name: string }>('v_establishment_cards', { columns: ['id', 'name'], filters: [{ col: 'id', op: 'in', value: estIds }] }) : Promise.resolve({ rows: [] }),
      ])
      return {
        ...res,
        profs: new Map(profs.rows.map((p) => [p.id, professionalName(p)])),
        ests: new Map(ests.rows.map((e) => [e.id, e.name])),
      }
    },
    placeholderData: (p) => p,
  })

  return (
    <div>
      <AdminHeader
        title="Agendas territoriais"
        description="Confirme com o profissional ou o estabelecimento os dias e locais de atendimento. Agenda sem confirmação há mais de 120 dias aparece como “pode estar desatualizada”. Confirmação de agenda não é vaga."
      />
      <FilterRow>
        <Field label="Situação" className="w-56">
          {(id) => (
            <Select id={id} value={status} onChange={(e) => { setStatus(e.target.value as ScheduleStatus | ''); setPage(0) }}>
              <option value="">Todas</option>
              {Object.entries(SCHEDULE_STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Município" className="w-56">
          {(id) => (
            <Select id={id} value={municipality} onChange={(e) => { setMunicipality(e.target.value); setPage(0) }}>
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
        <EmptyState icon={<CalendarClock className="size-6" />} title="Nenhuma agenda nesta situação" />
      ) : (
        <>
          <div className="space-y-3">
            {q.data.rows.map((s) => (
              <div key={s.id}>
                <Link to={`/admin/profissionais/${s.professional_id}`} className="mb-1 inline-block text-xs font-medium text-navy-500 underline-offset-2 hover:underline">
                  {q.data.profs.get(s.professional_id) ?? 'Profissional'}
                </Link>
                <ul>
                  <ScheduleRow
                    key={`${s.id}-${s.effective_status}-${s.slots_confirmed_until ?? ''}`}
                    s={{ ...s, status: s.effective_status }}
                    label={`${WEEKDAYS[s.weekday]} · ${ref.municipalityById.get(s.municipality_id)?.name ?? ''}${s.establishment_id ? ` · ${q.data.ests.get(s.establishment_id) ?? ''}` : ''}`}
                  />
                </ul>
              </div>
            ))}
          </div>
          <Pager page={page} pageSize={PAGE} total={q.data.count ?? 0} onPage={setPage} />
        </>
      )}
    </div>
  )
}
