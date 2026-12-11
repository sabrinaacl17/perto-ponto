import { lazy, Suspense } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, BadgeCheck, Building2, CalendarDays, ExternalLink, FileEdit, GraduationCap, MapPin, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { EmptyState, Notice, Skeleton } from '@/components/ui/Feedback'
import { ContactButtons, DirectionsButtons } from '@/components/results/Contact'
import { ScheduleTable } from '@/components/results/ScheduleList'
import { AdSlot } from '@/components/commerce/CampaignCard'
import { useReferenceData } from '@/data/context'
import { useAds, useProfessional } from '@/data/queries'
import {
  CATEGORY_LABEL, councilLine, CREDENTIAL_LABEL, MODALITY_LABEL, professionalName, publicSpecialties, SPECIALTY_KIND_LABEL, VERIFICATION_LABEL,
} from '@/domain/labels'
import type { CardCredential, ProfessionalCard } from '@/domain/types'
import { CFM_BUSCA_MEDICOS } from '@/lib/links'
import { formatDate } from '@/lib/format'
import { initials } from '@/lib/text'
import { cn } from '@/lib/cn'
import { PageBand } from '@/components/layout/PageHeader'

const MiniMap = lazy(() => import('@/components/map/MiniMap').then((m) => ({ default: m.MiniMap })))

function Card({ title, icon, children, className }: { title: string; icon?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('rounded-2xl border border-line bg-white p-5 sm:p-6', className)}>
      <h2 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-navy-900">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  )
}

function CredentialItem({ c, isDoctor, specialtyName, demo }: { c: CardCredential; isDoctor: boolean; specialtyName: string | null; demo: boolean }) {
  const notSpecialist = isDoctor && (c.kind === 'pos_graduacao' || c.kind === 'curso')
  return (
    <li className="flex gap-3 py-3">
      <GraduationCap className="mt-0.5 size-4 shrink-0 text-navy-400" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-navy-900">
          {c.kind === 'rqe' ? `RQE ${c.registry_number ?? ''}${c.registry_uf ? `/${c.registry_uf}` : ''}${specialtyName ? ` — ${specialtyName}` : ''}` : c.title}
          {notSpecialist ? <span className="ml-1.5 text-xs font-semibold tracking-wide text-navy-600">NÃO ESPECIALISTA</span> : null}
        </p>
        <p className="text-xs text-navy-400">
          {CREDENTIAL_LABEL[c.kind]}
          {c.institution ? ` · ${c.institution}` : ''}
          {c.year_end ? ` · ${c.year_end}` : c.year_start ? ` · desde ${c.year_start}` : ''}
        </p>
      </div>
      <Badge tone={demo ? 'baby' : c.verification_status === 'validado' ? 'navy' : 'muted'} className="shrink-0 self-start">
        {demo ? 'Demonstrativo' : c.verification_status === 'validado' ? 'Conferido' : VERIFICATION_LABEL[c.verification_status]}
      </Badge>
    </li>
  )
}

export function ProfessionalPage() {
  const { id } = useParams()
  const q = useProfessional(id)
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
        <EmptyState title="Perfil não encontrado ou não publicado." action={<Link to="/buscar" className="text-sm font-medium text-navy-600">Fazer uma busca →</Link>}>
          O perfil pode estar em análise pela equipe, suspenso ou ter sido removido a pedido do titular.
        </EmptyState>
      </div>
    )
  }
  return <ProfessionalView p={q.data} onBack={() => (window.history.length > 1 ? nav(-1) : nav('/buscar'))} />
}

function ProfessionalView({ p, onBack }: { p: ProfessionalCard; onBack: () => void }) {
  const ref = useReferenceData()
  const ads = useAds('perfil')
  const demo = p.data_origin === 'demonstrativo'
  const isDoctor = p.category === 'medico'
  const specs = publicSpecialties(p)
  const council = councilLine(p)
  const hiddenSpecs = p.specialties.filter((s) => !s.is_public)
  const estName = (eid: string | null) => p.establishments.find((e) => e.id === eid)?.name ?? null
  const points = p.establishments
    .filter((e) => e.lat != null && e.lng != null)
    .map((e) => ({ key: e.id, lat: e.lat as number, lng: e.lng as number, label: e.name }))
  const otherMunicipalities = p.municipality_ids.filter((m) => !p.establishments.some((e) => e.municipality_id === m))
  const credentials = [...p.credentials].sort((a, b) => ['rqe', 'residencia', 'doutorado', 'mestrado', 'pos_graduacao', 'curso', 'outro'].indexOf(a.kind) - ['rqe', 'residencia', 'doutorado', 'mestrado', 'pos_graduacao', 'curso', 'outro'].indexOf(b.kind))

  return (
    <div className="relative isolate">
    <PageBand />
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6">
      <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-[0.04em] text-navy-500 hover:text-navy-900">
        <ArrowLeft className="size-4" /> Voltar
      </button>

      {demo ? (
        <Notice tone="warning" title="Perfil demonstrativo" className="mb-4">
          Este profissional é fictício e existe apenas para demonstrar a plataforma. Nomes, registros e contatos não são reais.
        </Notice>
      ) : null}

      <header className="rounded-[28px] bg-white p-5 shadow-lift ring-1 ring-line sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="grid size-20 shrink-0 place-items-center rounded-full bg-baby-200 text-2xl font-semibold text-navy-800" aria-hidden>
            {initials(professionalName(p))}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold leading-tight sm:text-[28px]">{professionalName(p)}</h1>
              {demo ? <Badge tone="baby">Demonstrativo</Badge> : <Badge tone="navy" icon={<BadgeCheck className="size-3" />}>Cadastro validado</Badge>}
            </div>
            <p className="mt-1 text-[15px] text-navy-500">
              {CATEGORY_LABEL[p.category]}
              {council ? ` · ${council}` : ''}
            </p>
            {specs.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {specs.map((s) => (
                  <li key={s.id}>
                    <span className="inline-flex flex-wrap items-center gap-x-1.5 rounded-xl border border-baby-400 bg-baby-50 px-3 py-1.5 text-sm">
                      <strong className="font-semibold text-navy-900">{s.name}</strong>
                      {s.rqe_number ? <span className="text-navy-500">RQE {s.rqe_number}{s.rqe_uf ? `/${s.rqe_uf}` : ''}</span> : null}
                      {s.kind === 'area_atuacao' ? <span className="text-xs text-navy-400">· {SPECIALTY_KIND_LABEL.area_atuacao}</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : isDoctor ? (
              <p className="mt-3 text-sm text-navy-500">Médico(a) sem especialidade com RQE validado — atua como clínico(a) geral.</p>
            ) : null}
            {p.modalities.length ? <p className="mt-3 text-sm text-navy-500">Atende: {p.modalities.map((m) => MODALITY_LABEL[m] ?? m).join(' · ')}</p> : null}
            <ContactButtons className="mt-5" data={p} demo={demo} size="md" name={professionalName(p)} show={['booking', 'whatsapp', 'phone', 'email', 'instagram', 'website']} />
          </div>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {p.bio || p.experience ? (
            <Card title="Sobre">
              {p.bio ? <p className="whitespace-pre-line text-[15px] leading-relaxed text-navy-700">{p.bio}</p> : null}
              {p.experience ? <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-navy-500">{p.experience}</p> : null}
            </Card>
          ) : null}

          <Card title="Agenda territorial" icon={<CalendarDays className="size-4 text-navy-400" />}>
            <ScheduleTable schedules={p.schedules} establishmentName={estName} />
            <p className="mt-3 text-xs leading-relaxed text-navy-400">
              A agenda mostra onde e quando o profissional costuma atender. Ela não indica vaga disponível nem atendimento imediato: ligue antes para agendar.
            </p>
          </Card>

          <Card title="Onde atende" icon={<MapPin className="size-4 text-navy-400" />}>
            {points.length ? (
              <div className="mb-4 h-56 overflow-hidden rounded-xl border border-line bg-baby-100">
                <Suspense fallback={<Skeleton className="h-full rounded-none" />}>
                  <MiniMap points={points} professional />
                </Suspense>
              </div>
            ) : null}
            <ul className="divide-y divide-line">
              {p.establishments.map((e) => {
                const mun = ref.municipalityById.get(e.municipality_id)
                return (
                  <li key={e.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex gap-3">
                      <Building2 className="mt-0.5 size-4 shrink-0 text-navy-400" aria-hidden />
                      <div>
                        <Link to={`/estabelecimento/${e.id}`} className="text-sm font-medium text-navy-900 hover:underline">{e.name}</Link>
                        <p className="text-xs text-navy-400">{[e.address, mun?.name].filter(Boolean).join(' — ')}</p>
                      </div>
                    </div>
                    {e.lat != null && e.lng != null ? <DirectionsButtons dest={{ lat: e.lat, lng: e.lng }} approximate={e.coord_source === 'sede_municipal'} /> : null}
                  </li>
                )
              })}
              {otherMunicipalities.map((mid) => (
                <li key={mid} className="flex gap-3 py-3 text-sm text-navy-700">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-navy-400" aria-hidden />
                  {ref.municipalityById.get(mid)?.name} <span className="text-xs text-navy-400">(local de atendimento não informado)</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Formação e títulos" icon={<GraduationCap className="size-4 text-navy-400" />}>
            {credentials.length ? (
              <ul className="divide-y divide-line">
                {credentials.map((c) => (
                  <CredentialItem key={c.id} c={c} isDoctor={isDoctor} demo={demo} specialtyName={c.specialty_id ? ref.specialtyById.get(c.specialty_id)?.name ?? null : null} />
                ))}
              </ul>
            ) : (
              <p className="text-sm text-navy-400">Nenhum título informado.</p>
            )}
            {isDoctor ? (
              <p className="mt-3 text-xs leading-relaxed text-navy-400">
                Conforme a Resolução CFM nº 2.336/2023, o médico só se apresenta como especialista com RQE. Pós-graduação lato sensu aparece com a expressão “NÃO ESPECIALISTA”; mestrado e doutorado são títulos acadêmicos.
              </p>
            ) : null}
            {hiddenSpecs.length ? (
              <p className="mt-2 text-xs text-navy-400">
                {hiddenSpecs.length === 1 ? 'Uma especialidade informada aguarda' : `${hiddenSpecs.length} especialidades informadas aguardam`} validação do RQE e não {hiddenSpecs.length === 1 ? 'é exibida' : 'são exibidas'}.
              </p>
            ) : null}
          </Card>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="size-4 text-navy-500" /> Verificação</h2>
            <dl className="mt-3 space-y-2 text-[13px]">
              <div className="flex justify-between gap-3"><dt className="text-navy-400">Registro</dt><dd className="text-right font-medium">{council ?? '—'}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-navy-400">Situação</dt><dd className="text-right font-medium">{demo ? 'Demonstrativo' : VERIFICATION_LABEL[p.verification_status]}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-navy-400">Última revisão</dt><dd className="text-right">{p.last_reviewed_at ? formatDate(p.last_reviewed_at) : '—'}</dd></div>
            </dl>
            {isDoctor && !demo ? (
              <a href={CFM_BUSCA_MEDICOS} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-navy-600 hover:text-navy-900">
                Conferir no portal do CFM <ExternalLink className="size-3" />
              </a>
            ) : null}
            <p className="mt-3 text-[11px] leading-relaxed text-navy-400">A validação confere registro e títulos. Não é avaliação da qualidade do atendimento, e nenhum plano pago altera essa conferência.</p>
          </div>

          <Link to={`/atualizacao/profissional/${p.id}`} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-5 text-sm hover:border-baby-500">
            <FileEdit className="mt-0.5 size-4 shrink-0 text-navy-500" />
            <span>
              <strong className="block font-semibold">É você? Atualize seus dados</strong>
              <span className="text-xs text-navy-400">Telefones, agenda, links e textos passam por conferência antes de publicar.</span>
            </span>
          </Link>

          {ads.data?.[0] ? <AdSlot ad={ads.data[0]} compact /> : null}

          <p className="px-1 text-[11px] leading-relaxed text-navy-400">
            O Perto Ponto não agenda consultas nem faz diagnóstico. Em emergência, ligue 192 (SAMU) ou 193 (Bombeiros). Para exercer seus direitos de titular de dados (LGPD), acesse a <Link to="/privacidade" className="underline">página de privacidade</Link>.
          </p>
        </aside>
      </div>
    </div>
    </div>
  )
}
