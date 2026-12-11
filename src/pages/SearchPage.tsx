import { useMemo, useState, lazy, Suspense } from 'react'
import { Link, useSearchParams } from 'react-router'
import { List, Map as MapIcon, Siren } from 'lucide-react'
import { TerritorialSearch } from '@/components/search/TerritorialSearch'
import { WhatSearch } from '@/components/search/WhatSearch'
import { SpecialtyGrid } from '@/components/search/SpecialtyGrid'
import { EstablishmentResult, ProfessionalResult } from '@/components/results/ResultCards'
import { AdSlot } from '@/components/commerce/CampaignCard'
import { ChipToggle } from '@/components/ui/Form'
import { EmptyState, Notice, Skeleton } from '@/components/ui/Feedback'
import { Button } from '@/components/ui/Button'
import { useReferenceData } from '@/data/context'
import { placeParam, useCurrentPlace } from '@/data/placeStore'
import { useAds, useEstablishments, useEstablishmentsIn, useProfessionals } from '@/data/queries'
import { loadSessionPlace, nearestMunicipalities, placeFromKey, type Place } from '@/domain/places'
import {
  establishmentMatch, establishmentPresence, professionalMatches, professionalPresences, rankByProximity,
  whatFromKey, type Ranked, type RankedGroups, type WhatQuery,
} from '@/domain/search'
import type { EstablishmentCard, ProfessionalCard } from '@/domain/types'
import { MODALITY_LABEL, professionalName } from '@/domain/labels'
import { formatKm } from '@/lib/geo'
import { pluralize } from '@/lib/text'
import { cn } from '@/lib/cn'
import { PageBand } from '@/components/layout/PageHeader'

const ResultsMap = lazy(() => import('@/components/results/ResultsMap').then((m) => ({ default: m.ResultsMap })))

type Tipo = 'todos' | 'profissionais' | 'estabelecimentos'
const PAGE = 20

function noPlaceGroups<T>(items: T[], presencesOf: (i: T) => ReturnType<typeof professionalPresences>, nameOf: (i: T) => string): RankedGroups<T> {
  const nearby = items
    .map((item) => ({ item, distanceKm: null, nearest: presencesOf(item)[0] ?? null, isLocal: false }))
    .sort((a, b) => nameOf(a.item).localeCompare(nameOf(b.item), 'pt-BR'))
  return { local: [], nearby, radiusKm: null, expanded: false }
}

export function SearchPage() {
  const ref = useReferenceData()
  const [params, setParams] = useSearchParams()
  const [, setStoredPlace] = useCurrentPlace()
  const [view, setView] = useState<'lista' | 'mapa'>('lista')
  const [hovered, setHovered] = useState<string | null>(null)
  const [limit, setLimit] = useState(PAGE)

  const ondeKey = params.get('onde')
  const place: Place | null = useMemo(() => {
    if (ondeKey === 'gps' || ondeKey === 'end') {
      const p = loadSessionPlace()
      return p && p.kind === (ondeKey === 'gps' ? 'gps' : 'endereco') ? p : null
    }
    return placeFromKey(ref, ondeKey)
  }, [ref, ondeKey])
  const what: WhatQuery | null = useMemo(() => whatFromKey(ref, params.get('o')), [ref, params])
  const tipo = (params.get('t') as Tipo) || 'todos'
  const mod = params.get('mod')
  const onlyConfirmed = params.get('conf') === '1'

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    setLimit(PAGE)
    setParams(next, { replace: false })
  }
  const setPlace = (p: Place | null) => {
    setStoredPlace(p)
    update({ onde: placeParam(p) })
  }

  const profsQ = useProfessionals(what, Boolean(what))
  const estsQ = useEstablishments(what, Boolean(what))
  const localEsts = useEstablishmentsIn(place?.kind === 'municipio' ? place.municipalityId : undefined)
  const ads = useAds('resultados_lateral')
  const topAds = useAds('resultados_topo')

  const groups = useMemo(() => {
    if (!what || !profsQ.data || !estsQ.data) return null
    let profs = profsQ.data.filter((p) => professionalMatches(p, what))
    let ests = estsQ.data
      .map((e) => ({ e, m: establishmentMatch(e, what) }))
      .filter((x) => x.m)
    if (mod) {
      profs = profs.filter((p) => p.modalities.includes(mod))
      ests = ests.filter((x) => x.e.modalities.includes(mod))
    }
    if (onlyConfirmed) profs = profs.filter((p) => p.schedules.some((s) => s.status === 'confirmada'))
    const matchOf = new Map(ests.map((x) => [x.e.id, x.m]))
    const estItems = ests.map((x) => x.e)
    const pres = (p: ProfessionalCard) => professionalPresences(p, ref)
    const epres = (e: EstablishmentCard) => establishmentPresence(e, ref)
    const p = place ? rankByProximity(profs, pres, place, ref, { nameOf: professionalName }) : noPlaceGroups(profs, pres, professionalName)
    const e = place ? rankByProximity(estItems, epres, place, ref, { nameOf: (x) => x.name }) : noPlaceGroups(estItems, epres, (x) => x.name)
    return { p, e, matchOf }
  }, [what, profsQ.data, estsQ.data, place, ref, mod, onlyConfirmed])

  const showProfs = tipo !== 'estabelecimentos'
  const showEsts = tipo !== 'profissionais'
  const loading = Boolean(what) && (profsQ.isLoading || estsQ.isLoading)

  const visibleProfs: Ranked<ProfessionalCard>[] = groups && showProfs ? [...groups.p.local, ...groups.p.nearby] : []
  const visibleEsts: Ranked<EstablishmentCard>[] = groups && showEsts ? [...groups.e.local, ...groups.e.nearby] : []
  const total = visibleProfs.length + visibleEsts.length
  const localTotal = groups ? (showProfs ? groups.p.local.length : 0) + (showEsts ? groups.e.local.length : 0) : 0
  const expanded = Boolean(place && groups && localTotal === 0 && total > 0)
  const radius = groups ? (showProfs && visibleProfs.length ? groups.p.radiusKm : groups.e.radiusKm) : null

  return (
    <div className="relative isolate">
    <PageBand className="h-[188px]" />
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6">
      {/* Barra de busca: local e o quê, em qualquer ordem */}
      <div className="rounded-[24px] bg-white p-3 shadow-lift ring-1 ring-line sm:p-4">
        <div className="grid gap-3 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="mb-1.5 px-1 text-xs font-semibold uppercase tracking-[0.12em] text-navy-400">Onde você está?</p>
            <TerritorialSearch key={place?.key ?? 'none'} value={place} onChange={setPlace} size="md" compact />
          </div>
          <div>
            <p className="mb-1.5 px-1 text-xs font-semibold uppercase tracking-[0.12em] text-navy-400">O que está procurando?</p>
            <WhatSearch key={what?.key ?? 'none'} value={what} onChange={(w) => update({ o: w.key })} />
          </div>
        </div>
        {what ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
            {(['todos', 'profissionais', 'estabelecimentos'] as Tipo[]).map((t) => (
              <ChipToggle key={t} selected={tipo === t} onClick={() => update({ t: t === 'todos' ? null : t })}>
                {t === 'todos' ? 'Tudo' : t === 'profissionais' ? 'Profissionais' : 'Estabelecimentos'}
              </ChipToggle>
            ))}
            <span className="mx-1 hidden h-5 w-px bg-line sm:block" aria-hidden />
            {['sus', 'particular', 'convenio'].map((m) => (
              <ChipToggle key={m} selected={mod === m} onClick={() => update({ mod: mod === m ? null : m })}>
                {MODALITY_LABEL[m]}
              </ChipToggle>
            ))}
            <ChipToggle selected={onlyConfirmed} onClick={() => update({ conf: onlyConfirmed ? null : '1' })}>
              Agenda confirmada
            </ChipToggle>
          </div>
        ) : null}
      </div>

      {!what ? (
        <div className="mt-8">
          <h1 className="text-2xl font-semibold">O que está procurando{place ? ` em ${place.label}` : ''}?</h1>
          <p className="mt-1 text-sm text-navy-400">Escolha pela área do corpo ou digite uma especialidade, serviço ou necessidade acima.</p>
          <SpecialtyGrid className="mt-6" onSelect={(a) => update({ o: `g:${a.slug}` })} />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
          <div className={cn('min-w-0', view === 'mapa' ? 'hidden lg:block' : '')}>
            <header className="mb-4">
              <h1 className="text-[22px] font-semibold leading-tight">
                {what.label}
                {place ? <span className="text-navy-400"> · {place.label}</span> : <span className="text-navy-400"> · todo o estado</span>}
              </h1>
              {groups ? (
                <p className="mt-1 text-sm text-navy-400" role="status">
                  {pluralize(total, 'resultado', 'resultados')}
                  {place && localTotal ? ` · ${localTotal} em ${place.label}` : ''}
                </p>
              ) : null}
            </header>

            <div className="space-y-3">
              {what.need?.red_flag ? (
                <Notice tone="emergency" icon={<Siren className="size-[18px]" />} title="Atenção">
                  {what.need.red_flag}
                </Notice>
              ) : null}
              {what.need?.guidance ? <Notice title="Orientação de busca (não é diagnóstico)">{what.need.guidance}</Notice> : null}
              {what.note ? <Notice>{what.note}</Notice> : null}
              {!place ? (
                <Notice title="Informe onde você está para ver os mais próximos">
                  Sem um local, mostramos todo o estado em ordem alfabética, sem distâncias.
                </Notice>
              ) : null}
              {expanded && place ? (
                <Notice title={`Não encontramos ${what.label} cadastrado(a) em ${place.label}.`}>
                  Mostramos os mais próximos{radius ? `, até ${radius} km em linha reta` : ' no estado'}, ordenados por distância.
                  {place.municipalityId ? (
                    <>
                      {' '}Municípios vizinhos:{' '}
                      {nearestMunicipalities(ref, place, place.municipalityId, 4)
                        .map((n) => `${n.m.name} (${formatKm(n.km)})`)
                        .join(', ')}
                      .
                    </>
                  ) : null}
                </Notice>
              ) : null}
            </div>

            <div className="mt-5 space-y-3">
              {loading ? (
                <>
                  <Skeleton className="h-36" />
                  <Skeleton className="h-36" />
                  <Skeleton className="h-36" />
                </>
              ) : null}

              {groups && total === 0 ? (
                <EmptyState
                  title={`Nenhum cadastro de ${what.label} encontrado${mod || onlyConfirmed ? ' com esses filtros' : ''}.`}
                  action={
                    mod || onlyConfirmed ? (
                      <Button variant="outline" onClick={() => update({ mod: null, conf: null })}>Limpar filtros</Button>
                    ) : (
                      <Link to="/cadastro" className="text-sm font-medium text-navy-600 hover:text-navy-900">Atende nessa área? Cadastre-se →</Link>
                    )
                  }
                >
                  Ausência de cadastro no Perto Ponto não significa ausência de atendimento. Procure a Unidade Básica de Saúde do seu município ou a Secretaria Municipal de Saúde.
                  {localEsts.data?.length ? ` Há ${localEsts.data.length} estabelecimentos de saúde registrados no CNES em ${place?.label}, mas a fonte não informa as especialidades atendidas.` : ''}
                </EmptyState>
              ) : null}

              {/* Publicidade fica fora da lista e não altera a ordem dos resultados. */}
              {groups && total > 0 && topAds.data?.[0] ? <AdSlot ad={topAds.data[0]} compact /> : null}

              {groups ? (
                <ResultGroups
                  place={place}
                  groups={groups}
                  showProfs={showProfs}
                  showEsts={showEsts}
                  hovered={hovered}
                  setHovered={setHovered}
                  limit={limit}
                />
              ) : null}

              {groups && (visibleProfs.length > limit || visibleEsts.length > limit) ? (
                <div className="pt-2 text-center">
                  <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>Mostrar mais</Button>
                </div>
              ) : null}

              {ads.data?.length ? (
                <div className="pt-4">
                  <AdSlot ad={ads.data[0]} compact />
                </div>
              ) : null}
              <p className="pt-4 text-xs leading-relaxed text-navy-400">
                Distâncias em linha reta entre coordenadas (sede municipal ou endereço cadastrado); o trajeto por estrada costuma ser maior.
                A ordem dos resultados considera apenas a distância — nunca pagamento ou anúncio. Agenda informada não é vaga disponível: confirme por telefone antes de se deslocar.
              </p>
            </div>
          </div>

          <div className={cn('lg:sticky lg:top-20 lg:block lg:h-[calc(100dvh-6.5rem)]', view === 'mapa' ? 'block h-[72dvh]' : 'hidden')}>
            <div className="h-full overflow-hidden rounded-2xl border border-line bg-baby-100">
              <Suspense fallback={<Skeleton className="h-full rounded-none" />}>
                <ResultsMap place={place} professionals={visibleProfs.slice(0, 120)} establishments={visibleEsts.slice(0, 400)} hovered={hovered} />
              </Suspense>
            </div>
          </div>
        </div>
      )}

      {what ? (
        <div className="fixed inset-x-0 bottom-5 z-[550] flex justify-center lg:hidden">
          <Button className="rounded-full px-5 shadow-lift" onClick={() => setView(view === 'lista' ? 'mapa' : 'lista')} icon={view === 'lista' ? <MapIcon className="size-4" /> : <List className="size-4" />}>
            {view === 'lista' ? 'Ver no mapa' : 'Ver lista'}
          </Button>
        </div>
      ) : null}
    </div>
    </div>
  )
}

function GroupTitle({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 pt-3">
      <h2 className="text-[15px] font-semibold text-navy-800">{children}</h2>
      {hint ? <span className="text-xs text-navy-400">{hint}</span> : null}
    </div>
  )
}

function ResultGroups({
  place, groups, showProfs, showEsts, hovered, setHovered, limit,
}: {
  place: Place | null
  groups: { p: RankedGroups<ProfessionalCard>; e: RankedGroups<EstablishmentCard>; matchOf: Map<string, 'especialidade' | 'tipo' | null> }
  showProfs: boolean
  showEsts: boolean
  hovered: string | null
  setHovered: (id: string | null) => void
  limit: number
}) {
  const sections: { key: string; title: string; hint?: string; profs: Ranked<ProfessionalCard>[]; ests: Ranked<EstablishmentCard>[] }[] = []
  if (place) {
    const lp = showProfs ? groups.p.local : []
    const le = showEsts ? groups.e.local : []
    if (lp.length || le.length) sections.push({ key: 'local', title: place.kind === 'regiao' ? `Na ${place.label}` : `Em ${place.kind === 'municipio' || place.kind === 'distrito' ? place.label : 'seu município'}`, profs: lp, ests: le })
    const np = showProfs ? groups.p.nearby : []
    const ne = showEsts ? groups.e.nearby : []
    const r = groups.p.radiusKm ?? groups.e.radiusKm
    if (np.length || ne.length) sections.push({ key: 'near', title: lp.length || le.length ? 'Também perto' : 'Mais próximos', hint: r ? `até ${r} km em linha reta` : 'todo o estado', profs: np, ests: ne })
  } else {
    sections.push({ key: 'all', title: 'Todo o estado', profs: showProfs ? groups.p.nearby : [], ests: showEsts ? groups.e.nearby : [] })
  }
  return (
    <>
      {sections.map((s) => (
        <section key={s.key} className="space-y-3" aria-label={s.title}>
          <GroupTitle hint={s.hint}>{s.title}</GroupTitle>
          {s.profs.slice(0, limit).map((r) => (
            <ProfessionalResult key={r.item.id} r={r} place={place} selected={hovered === r.item.id} onHover={setHovered} />
          ))}
          {s.ests.slice(0, limit).map((r) => (
            <EstablishmentResult key={r.item.id} r={r} place={place} selected={hovered === r.item.id} onHover={setHovered} matchedBy={groups.matchOf.get(r.item.id)} />
          ))}
        </section>
      ))}
    </>
  )
}
