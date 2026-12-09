import { CalendarCheck, CalendarClock, CalendarX } from 'lucide-react'
import { useReferenceData } from '@/data/context'
import type { CardSchedule } from '@/domain/types'
import { FREQUENCY_LABEL, SCHEDULE_STATUS_HINT, SCHEDULE_STATUS_LABEL } from '@/domain/labels'
import { formatDate, formatTime, WEEKDAYS, WEEKDAYS_SHORT } from '@/lib/format'
import { cn } from '@/lib/cn'

export function ScheduleStatusBadge({ s }: { s: Pick<CardSchedule, 'status' | 'confirmed_at'> }) {
  const Icon = s.status === 'confirmada' ? CalendarCheck : s.status === 'desatualizada' ? CalendarX : CalendarClock
  return (
    <span
      title={SCHEDULE_STATUS_HINT[s.status]}
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium',
        s.status === 'confirmada' ? 'bg-baby-300/60 text-navy-800' : s.status === 'desatualizada' ? 'bg-navy-100 text-navy-400 line-through decoration-navy-300/60' : 'bg-baby-100 text-navy-600',
      )}
    >
      <Icon className="size-3" aria-hidden />
      {SCHEDULE_STATUS_LABEL[s.status]}
      {s.status === 'confirmada' && s.confirmed_at ? ` em ${formatDate(s.confirmed_at)}` : ''}
    </span>
  )
}

/** Linha compacta para cards de resultado: "Seg 08:00–12:00 · Semanal". */
export function ScheduleChips({ schedules }: { schedules: CardSchedule[] }) {
  if (!schedules.length) return null
  return (
    <ul className="flex flex-wrap gap-1.5">
      {schedules.map((s) => (
        <li key={s.id} className={cn('inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[12px]', s.status === 'desatualizada' ? 'border-line text-navy-400' : 'border-baby-300 bg-baby-50 text-navy-700')}>
          <strong className="font-semibold">{WEEKDAYS_SHORT[s.weekday]}</strong>
          {s.start_time ? `${formatTime(s.start_time)}–${formatTime(s.end_time)}` : null}
          <span className="text-navy-400">· {FREQUENCY_LABEL[s.frequency] ?? s.frequency}</span>
          {s.status === 'confirmada' ? <CalendarCheck className="size-3.5 text-navy-600" aria-label="Agenda confirmada" /> : null}
          {s.status === 'desatualizada' ? <CalendarX className="size-3.5" aria-label="Pode estar desatualizada" /> : null}
        </li>
      ))}
    </ul>
  )
}

/** Agenda territorial completa (perfil). Nunca é apresentada como vaga disponível. */
export function ScheduleTable({ schedules, establishmentName }: { schedules: CardSchedule[]; establishmentName: (id: string | null) => string | null }) {
  const ref = useReferenceData()
  if (!schedules.length) return <p className="text-sm text-navy-400">Nenhuma agenda informada.</p>
  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <table className="w-full text-left text-sm">
        <thead className="bg-baby-50 text-xs uppercase tracking-wide text-navy-400">
          <tr>
            <th className="px-4 py-2.5 font-medium">Dia</th>
            <th className="px-4 py-2.5 font-medium">Onde</th>
            <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Situação</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {schedules.map((s) => (
            <tr key={s.id} className={s.status === 'desatualizada' ? 'text-navy-400' : ''}>
              <td className="px-4 py-3 align-top">
                <p className="font-medium text-navy-900">{WEEKDAYS[s.weekday]}</p>
                <p className="text-xs text-navy-400">
                  {s.start_time ? `${formatTime(s.start_time)}–${formatTime(s.end_time)} · ` : ''}
                  {FREQUENCY_LABEL[s.frequency] ?? s.frequency}
                </p>
              </td>
              <td className="px-4 py-3 align-top">
                <p className="text-navy-800">{ref.municipalityById.get(s.municipality_id)?.name}</p>
                {establishmentName(s.establishment_id) ? <p className="text-xs text-navy-400">{establishmentName(s.establishment_id)}</p> : null}
                {s.notes ? <p className="mt-0.5 text-xs text-navy-400">{s.notes}</p> : null}
                <div className="mt-1.5 sm:hidden">
                  <ScheduleStatusBadge s={s} />
                </div>
              </td>
              <td className="hidden px-4 py-3 align-top sm:table-cell">
                <ScheduleStatusBadge s={s} />
                {s.has_confirmed_slots && s.slots_confirmed_until ? (
                  <p className="mt-1 text-xs text-navy-600">Vagas confirmadas pela equipe até {formatDate(s.slots_confirmed_until)} — ligue para agendar.</p>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
