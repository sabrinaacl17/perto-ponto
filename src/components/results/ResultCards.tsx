import { Link } from 'react-router'
import { BadgeCheck, Building2, Clock, Database, FlaskConical, Hospital, MapPin, ScanLine, Stethoscope, HeartHandshake, Activity } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { ContactButtons, DirectionsButtons } from './Contact'
import { ScheduleChips } from './ScheduleList'
import { useReferenceData } from '@/data/context'
import type { Place } from '@/domain/places'
import { schedulesIn, scheduleMunicipality, type Ranked } from '@/domain/search'
import type { EstablishmentCard, EstablishmentCategory, ProfessionalCard } from '@/domain/types'
import { CATEGORY_LABEL, councilLine, MODALITY_LABEL, professionalName, provenance, publicSpecialties } from '@/domain/labels'
import type { DataOrigin, VerificationStatus } from '@/domain/types'
import { formatKm } from '@/lib/geo'
import { formatDate, formatPhone } from '@/lib/format'
import { initials } from '@/lib/text'
import { cn } from '@/lib/cn'

/** Origem do cadastro e data da última atualização (briefing, seções 12 e 15). */
export function ProvenanceLine({ origin, status, updatedAt, sourceDate }: { origin: DataOrigin; status: VerificationStatus; updatedAt: string; sourceDate?: string | null }) {
  const pv = provenance(origin, status)
  const date = sourceDate ? `atualizado na fonte em ${formatDate(sourceDate)}` : `atualizado em ${formatDate(updatedAt)}`
  return (
    <p className="flex items-start gap-1.5 text-[12px] text-navy-400" title={pv.hint}>
      <Database className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>
        Origem: {pv.label} · {date}
      </span>
    </p>
  )
}

function DistanceLine({ r, place }: { r: Ranked<unknown>; place: Place | null }) {
  const ref = useReferenceData()
  const mun = r.nearest ? ref.municipalityById.get(r.nearest.municipalityId) : null
  if (!mun) return null
  const where = r.nearest?.source === 'estabelecimento' && r.nearest.label !== mun.name ? `${r.nearest.label}, ${mun.name}` : mun.name
  let dist: string | null = null
  if (place && r.distanceKm != null) {
    if (r.isLocal && place.kind !== 'gps' && place.kind !== 'endereco') dist = place.kind === 'regiao' ? `na ${place.label}` : `em ${mun.name}`
    else dist = `${formatKm(r.distanceKm)} em linha reta`
  }
  return (
    <p className="flex items-start gap-1.5 text-[13px] text-navy-600">
      <MapPin className="mt-0.5 size-3.5 shrink-0 text-navy-400" aria-hidden />
      <span>
        {where}
        {dist ? <span className="text-navy-400"> · {dist}</span> : null}
      </span>
    </p>
  )
}

export function ProfessionalResult({ r, place, selected, onHover }: { r: Ranked<ProfessionalCard>; place: Place | null; selected?: boolean; onHover?: (id: string | null) => void }) {
  const ref = useReferenceData()
  const p = r.item
  const demo = p.data_origin === 'demonstrativo'
  const specs = publicSpecialties(p)
  const munId = scheduleMunicipality(r, place)
  const sched = schedulesIn(p, munId)
  const mun = munId ? ref.municipalityById.get(munId) : null
  const council = councilLine(p)
  return (
    <article
      onMouseEnter={() => onHover?.(p.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn('rounded-[22px] border bg-white p-4 transition-shadow sm:p-5', selected ? 'border-baby-500 shadow-soft' : 'border-line hover:shadow-soft')}
    >
      <div className="flex gap-3.5">
        <div className="grid size-12 shrink-0 place-items-center rounded-full bg-baby-200 text-[15px] font-semibold text-navy-800" aria-hidden>
          {initials(professionalName(p))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="text-[16px] font-semibold leading-snug">
              <Link to={`/profissional/${p.id}`} className="hover:underline">
                {professionalName(p)}
              </Link>
            </h3>
            {demo ? <Badge tone="baby">Demonstrativo</Badge> : <Badge tone="navy" icon={<BadgeCheck className="size-3" />}>Validado</Badge>}
          </div>
          <p className="mt-0.5 text-[13px] text-navy-400">
            {CATEGORY_LABEL[p.category]}
            {council ? ` · ${council}` : ''}
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {specs.map((s) => (
              <li key={s.id}>
                <Badge tone="outline" className="h-auto py-1">
                  {s.name}
                  {s.rqe_number ? <span className="ml-1 text-navy-400">· RQE {s.rqe_number}</span> : null}
                </Badge>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-2">
            <DistanceLine r={r} place={place} />
            {sched.length ? (
              <div>
                <p className="mb-1 text-xs font-medium text-navy-500">Costuma atender em {mun?.name}:</p>
                <ScheduleChips schedules={sched} />
              </div>
            ) : null}
            {p.modalities.length ? (
              <p className="text-xs text-navy-400">Atende: {p.modalities.map((m) => MODALITY_LABEL[m] ?? m).join(' · ')}</p>
            ) : null}
            <ProvenanceLine origin={p.data_origin} status={p.verification_status} updatedAt={p.updated_at} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Link to={`/profissional/${p.id}`} className="inline-flex h-8 items-center rounded-xl bg-navy-900 px-3 text-[13px] font-medium text-white hover:bg-navy-700">
              Ver perfil
            </Link>
            <ContactButtons data={p} demo={demo} name={professionalName(p)} />
            {r.nearest ? <DirectionsButtons dest={r.nearest} approximate={r.nearest.approximate} /> : null}
          </div>
        </div>
      </div>
    </article>
  )
}

const CAT_ICON: Partial<Record<EstablishmentCategory, typeof Hospital>> = {
  hospital: Hospital,
  pronto_atendimento: Activity,
  unidade_basica: Building2,
  laboratorio: FlaskConical,
  imagem: ScanLine,
  saude_mental: HeartHandshake,
}

export function EstablishmentResult({
  r, place, selected, onHover, matchedBy,
}: { r: Ranked<EstablishmentCard>; place: Place | null; selected?: boolean; onHover?: (id: string | null) => void; matchedBy?: 'especialidade' | 'tipo' | null }) {
  const e = r.item
  const Icon = CAT_ICON[e.category] ?? Stethoscope
  const demo = e.data_origin === 'demonstrativo'
  const address = [e.address_street && `${e.address_street}${e.address_number ? `, ${e.address_number}` : ''}`, e.address_district].filter(Boolean).join(' · ')
  return (
    <article
      onMouseEnter={() => onHover?.(e.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn('rounded-[22px] border bg-white p-4 transition-shadow sm:p-5', selected ? 'border-baby-500 shadow-soft' : 'border-line hover:shadow-soft')}
    >
      <div className="flex gap-3.5">
        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-navy-100 text-navy-700" aria-hidden>
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="text-[15.5px] font-semibold leading-snug">
              <Link to={`/estabelecimento/${e.id}`} className="hover:underline">
                {e.name}
              </Link>
            </h3>
            {demo ? <Badge tone="baby">Demonstrativo</Badge> : null}
            {e.data_origin === 'importado_cnes' ? (
              <Badge tone="muted" title="Dado público do Cadastro Nacional de Estabelecimentos de Saúde, ainda não conferido pela equipe">
                Fonte: CNES
              </Badge>
            ) : null}
            {e.verification_status === 'validado' && !demo ? <Badge tone="navy" icon={<BadgeCheck className="size-3" />}>Validado</Badge> : null}
          </div>
          <p className="mt-0.5 text-[13px] text-navy-400">
            {e.type_name}
            {e.cnes_code ? ` · CNES ${e.cnes_code}` : ''}
          </p>
          <div className="mt-2 space-y-1.5">
            <DistanceLine r={r} place={place} />
            {address ? <p className="pl-5 text-xs text-navy-400">{address}</p> : null}
            {matchedBy === 'tipo' ? (
              <p className="text-xs text-navy-400">Tipo de estabelecimento compatível com a busca. A fonte não informa as especialidades atendidas.</p>
            ) : null}
            {e.modalities.length ? <p className="text-xs text-navy-400">Atende: {e.modalities.map((m) => MODALITY_LABEL[m] ?? m).join(' · ')}</p> : null}
            {e.opening_hours ? (
              <p className="flex items-start gap-1.5 text-xs text-navy-500">
                <Clock className="mt-0.5 size-3.5 shrink-0 text-navy-400" aria-hidden />
                <span>
                  {e.opening_hours}{' '}
                  <span className="text-navy-400">
                    {e.verification_status === 'validado' && !demo ? '(horário verificado pela equipe; não indica vaga)' : '(horário informado, não confirmado)'}
                  </span>
                </span>
              </p>
            ) : null}
            <ProvenanceLine origin={e.data_origin} status={e.verification_status} updatedAt={e.updated_at} sourceDate={e.source_updated_at} />
          </div>
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <Link to={`/estabelecimento/${e.id}`} className="inline-flex h-8 items-center rounded-xl bg-navy-900 px-3 text-[13px] font-medium text-white hover:bg-navy-700">
              Ver detalhes
            </Link>
            {e.phone ? <ContactButtons data={{ phone: e.phone, whatsapp: e.whatsapp }} demo={demo} name={e.name} /> : null}
            {r.nearest ? <DirectionsButtons dest={r.nearest} approximate={r.nearest.approximate} /> : null}
          </div>
          {e.phone && !demo ? <span className="sr-only">Telefone {formatPhone(e.phone)}</span> : null}
        </div>
      </div>
    </article>
  )
}
