import { lazy, Suspense } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, BadgeCheck, Clock, Database, ExternalLink, FileEdit, MapPin, Stethoscope, Users } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { EmptyState, Notice, Skeleton } from '@/components/ui/Feedback'
import { ContactButtons, DirectionsButtons } from '@/components/results/Contact'
import { ScheduleChips } from '@/components/results/ScheduleList'
import { useReferenceData } from '@/data/context'
import { AdSlot } from '@/components/commerce/CampaignCard'
import { useAds, useEstablishment, useEstablishmentProfessionals } from '@/data/queries'
import { CATEGORY_LABEL, councilLine, ESTABLISHMENT_CATEGORY_LABEL, MODALITY_LABEL, ORIGIN_LABEL, professionalName, publicSpecialties } from '@/domain/labels'
import type { EstablishmentCard } from '@/domain/types'
import { cnesHref } from '@/lib/links'
import { formatCep, formatCnpj, formatDate } from '@/lib/format'
import { initials } from '@/lib/text'
import { PageBand } from '@/components/layout/PageHeader'

const MiniMap = lazy(() => import('@/components/map/MiniMap').then((m) => ({ default: m.MiniMap })))

export function EstablishmentPage() {
  const { id } = useParams()
  const q = useEstablishment(id)
  const nav = useNavigate()
  if (q.isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8 sm:px-6">
        <Skeleton className="h-40" />
        <Skeleton className="h-64" />
      </div>
    )
  }
  if (!q.data) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState title="Estabelecimento não encontrado ou não publicado." action={<Link to="/mapa" className="text-sm font-medium text-navy-600">Abrir o mapa →</Link>} />
      </div>
    )
  }
  return <EstablishmentView e={q.data} onBack={() => (window.history.length > 1 ? nav(-1) : nav('/mapa'))} />
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 py-2.5 text-sm">
      <dt className="text-navy-400">{label}</dt>
      <dd className="min-w-0 break-words text-navy-800">{children}</dd>
    </div>
  )
}

function EstablishmentView({ e, onBack }: { e: EstablishmentCard; onBack: () => void }) {
  const ref = useReferenceData()
  const profs = useEstablishmentProfessionals(e.id)
  const ads = useAds('perfil')
  const mun = ref.municipalityById.get(e.municipality_id)
  const region = mun ? ref.regionById.get(mun.health_region_id) : null
  const demo = e.data_origin === 'demonstrativo'
  const cnes = e.data_origin === 'importado_cnes'
  const approximate = e.coord_source === 'sede_municipal'
  const address = [e.address_street && `${e.address_street}${e.address_number ? `, ${e.address_number}` : ''}`, e.address_district, e.address_complement].filter(Boolean).join(' · ')
  const specs = e.specialty_ids.map((sid) => ref.specialtyById.get(sid)).filter(Boolean)

  return (
    <div className="relative isolate">
    <PageBand />
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6">
      <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-[0.04em] text-navy-500 hover:text-navy-900">
        <ArrowLeft className="size-4" /> Voltar
      </button>
      {demo ? (
        <Notice tone="warning" title="Estabelecimento demonstrativo" className="mb-4">
          Este cadastro é fictício e existe apenas para demonstrar a plataforma.
        </Notice>
      ) : null}

      <header className="rounded-[28px] bg-white p-5 shadow-lift ring-1 ring-line sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-400">{ESTABLISHMENT_CATEGORY_LABEL[e.category]}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold leading-tight sm:text-[28px]">{e.name}</h1>
          {demo ? <Badge tone="baby">Demonstrativo</Badge> : null}
          {cnes ? <Badge tone="muted">Fonte: CNES</Badge> : null}
          {e.verification_status === 'validado' && !demo ? <Badge tone="navy" icon={<BadgeCheck className="size-3" />}>Validado pela equipe</Badge> : null}
        </div>
        <p className="mt-1 text-[15px] text-navy-500">
          {e.type_name} · {mun?.name}
          {region ? ` · ${region.name}` : ''}
        </p>
        {e.modalities.length ? <p className="mt-2 text-sm text-navy-500">Atende: {e.modalities.map((m) => MODALITY_LABEL[m] ?? m).join(' · ')}</p> : null}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <ContactButtons data={e} demo={demo} size="md" name={e.name} show={['whatsapp', 'phone', 'email', 'instagram', 'website']} />
          {e.lat != null && e.lng != null ? <DirectionsButtons dest={{ lat: e.lat, lng: e.lng }} size="md" approximate={approximate} /> : null}
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {e.description ? (
            <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
              <h2 className="mb-3 text-[15px] font-semibold">Sobre</h2>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-navy-700">{e.description}</p>
            </section>
          ) : null}

          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="mb-3 flex items-center gap-2 text-[15px] font-semibold"><MapPin className="size-4 text-navy-400" /> Endereço e funcionamento</h2>
            {e.lat != null && e.lng != null ? (
              <div className="mb-4 h-56 overflow-hidden rounded-xl border border-line bg-baby-100">
                <Suspense fallback={<Skeleton className="h-full rounded-none" />}>
                  <MiniMap points={[{ key: e.id, lat: e.lat, lng: e.lng, label: e.name, category: e.category }]} />
                </Suspense>
              </div>
            ) : (
              <p className="mb-3 text-sm text-navy-400">A fonte não informa coordenadas deste estabelecimento.</p>
            )}
            <dl className="divide-y divide-line">
              <Row label="Endereço">{address || 'Não informado'}</Row>
              <Row label="Município">{mun?.name}{e.postal_code ? ` · CEP ${formatCep(e.postal_code)}` : ''}</Row>
              <Row label="Horário"><span className="inline-flex items-center gap-1.5"><Clock className="size-3.5 text-navy-400" />{e.opening_hours || 'Não informado — ligue antes de ir'}</span></Row>
              {approximate ? <Row label="Posição">Aproximada (sede do município)</Row> : null}
            </dl>
          </section>

          {specs.length || e.services.length ? (
            <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
              <h2 className="mb-3 flex items-center gap-2 text-[15px] font-semibold"><Stethoscope className="size-4 text-navy-400" /> Especialidades e serviços informados</h2>
              <ul className="flex flex-wrap gap-2">
                {specs.map((s) => (
                  <li key={s!.id}><Badge tone="outline" className="h-auto py-1">{s!.name}</Badge></li>
                ))}
                {e.services.map((s) => (
                  <li key={s}><Badge tone="muted" className="h-auto py-1">{s}</Badge></li>
                ))}
              </ul>
            </section>
          ) : cnes ? (
            <Notice title="Especialidades não informadas pela fonte">
              O CNES aberto identifica o tipo de estabelecimento, mas não as especialidades atendidas. Se você é responsável por este local, solicite a atualização.
            </Notice>
          ) : null}

          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="mb-3 flex items-center gap-2 text-[15px] font-semibold"><Users className="size-4 text-navy-400" /> Profissionais cadastrados aqui</h2>
            {profs.isLoading ? <Skeleton className="h-20" /> : null}
            {profs.data && profs.data.length === 0 ? <p className="text-sm text-navy-400">Nenhum profissional cadastrado no Perto Ponto informou atender neste local.</p> : null}
            <ul className="divide-y divide-line">
              {profs.data?.map((p) => {
                const here = p.schedules.filter((s) => s.establishment_id === e.id)
                return (
                  <li key={p.id} className="flex gap-3 py-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-full bg-baby-200 text-sm font-semibold text-navy-800" aria-hidden>{initials(professionalName(p))}</div>
                    <div className="min-w-0 flex-1">
                      <Link to={`/profissional/${p.id}`} className="text-sm font-semibold hover:underline">{professionalName(p)}</Link>
                      {p.data_origin === 'demonstrativo' ? <Badge tone="baby" className="ml-1.5">Demonstrativo</Badge> : null}
                      <p className="text-xs text-navy-400">
                        {publicSpecialties(p).map((s) => s.name).join(', ') || CATEGORY_LABEL[p.category]}
                        {councilLine(p) ? ` · ${councilLine(p)}` : ''}
                      </p>
                      {here.length ? <div className="mt-1.5"><ScheduleChips schedules={here} /></div> : null}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><Database className="size-4 text-navy-500" /> Origem dos dados</h2>
            <dl className="mt-3 space-y-2 text-[13px]">
              <div className="flex justify-between gap-3"><dt className="text-navy-400">Fonte</dt><dd className="text-right font-medium">{ORIGIN_LABEL[e.data_origin]}</dd></div>
              {e.cnes_code ? <div className="flex justify-between gap-3"><dt className="text-navy-400">CNES</dt><dd className="text-right font-medium">{e.cnes_code}</dd></div> : null}
              {e.cnpj ? <div className="flex justify-between gap-3"><dt className="text-navy-400">CNPJ</dt><dd className="text-right">{formatCnpj(e.cnpj)}</dd></div> : null}
              {e.source_updated_at ? <div className="flex justify-between gap-3"><dt className="text-navy-400">Atualizado na fonte</dt><dd className="text-right">{formatDate(e.source_updated_at)}</dd></div> : null}
            </dl>
            {e.cnes_code && !demo ? (
              <a href={cnesHref(e.cnes_code)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-navy-600 hover:text-navy-900">
                Consultar no CNES/DATASUS <ExternalLink className="size-3" />
              </a>
            ) : null}
            {cnes ? <p className="mt-3 text-[11px] leading-relaxed text-navy-400">Dado público do Cadastro Nacional de Estabelecimentos de Saúde, ainda não conferido pela equipe. Telefones e horários podem ter mudado.</p> : null}
          </div>
          <Link to={`/atualizacao/estabelecimento/${e.id}`} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-5 text-sm hover:border-baby-500">
            <FileEdit className="mt-0.5 size-4 shrink-0 text-navy-500" />
            <span>
              <strong className="block font-semibold">Responsável por este local?</strong>
              <span className="text-xs text-navy-400">Solicite a atualização de telefone, horário e descrição.</span>
            </span>
          </Link>
          {ads.data?.[0] ? <AdSlot ad={ads.data[0]} compact /> : null}
          <p className="px-1 text-[11px] leading-relaxed text-navy-400">Endereço cadastrado não significa vaga disponível ou atendimento imediato. Em emergência, ligue 192 (SAMU).</p>
        </aside>
      </div>
    </div>
    </div>
  )
}
