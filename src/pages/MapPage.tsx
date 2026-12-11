import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Polyline } from 'react-leaflet'
import type { LatLngBoundsExpression } from 'leaflet'
import { Car, Info, Layers, Route, X } from 'lucide-react'
import { BaseMap, FitBounds } from '@/components/map/BaseMap'
import { CATEGORY_STYLE, OriginMarker, PlaceMarker, ProfessionalMarker } from '@/components/map/markers'
import { regionFill } from '@/components/map/RoMapSvg'
import { TerritorialSearch } from '@/components/search/TerritorialSearch'
import { WhatSearch } from '@/components/search/WhatSearch'
import { DirectionsButtons } from '@/components/results/Contact'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ChipToggle } from '@/components/ui/Form'
import { Spinner } from '@/components/ui/Feedback'
import { useReferenceData } from '@/data/context'
import { placeParam, useCurrentPlace } from '@/data/placeStore'
import { useMapEstablishments, useProfessionals, type MapEstablishment } from '@/data/queries'
import { loadSessionPlace, placeFromKey, type Place } from '@/domain/places'
import { establishmentMatch, professionalMatches, professionalPresences, whatFromKey, type Presence } from '@/domain/search'
import type { EstablishmentCategory, ProfessionalCard } from '@/domain/types'
import { CATEGORY_LABEL, ESTABLISHMENT_CATEGORY_LABEL, professionalName, publicSpecialties } from '@/domain/labels'
import { formatKm, haversineKm } from '@/lib/geo'
import { OFFLINE, roadRoute, type RoadRoute } from '@/lib/external'
import { formatNumber } from '@/lib/format'

const GROUPS: { key: string; label: string; cats: EstablishmentCategory[] }[] = [
  { key: 'hospital', label: 'Hospitais', cats: ['hospital'] },
  { key: 'urgencia', label: 'Urgência', cats: ['pronto_atendimento'] },
  { key: 'ubs', label: 'Unidades básicas', cats: ['unidade_basica'] },
  { key: 'clinicas', label: 'Clínicas e consultórios', cats: ['clinica', 'consultorio', 'policlinica'] },
  { key: 'lab', label: 'Laboratórios', cats: ['laboratorio', 'apoio_diagnostico'] },
  { key: 'imagem', label: 'Imagem', cats: ['imagem'] },
  { key: 'outros', label: 'Outros', cats: ['reabilitacao', 'saude_mental', 'hemoterapia', 'outro'] },
]

type Selected =
  | { kind: 'est'; item: MapEstablishment }
  | { kind: 'prof'; item: ProfessionalCard; presence: Presence }

export function MapPage() {
  const ref = useReferenceData()
  const [params, setParams] = useSearchParams()
  const [, setStoredPlace] = useCurrentPlace()
  const ests = useMapEstablishments()
  const profs = useProfessionals(null)

  const ondeKey = params.get('onde')
  const place: Place | null = useMemo(() => {
    if (ondeKey === 'gps' || ondeKey === 'end') {
      const p = loadSessionPlace()
      return p && p.kind === (ondeKey === 'gps' ? 'gps' : 'endereco') ? p : null
    }
    return placeFromKey(ref, ondeKey)
  }, [ref, ondeKey])
  const what = useMemo(() => whatFromKey(ref, params.get('o')), [ref, params])

  const [groups, setGroups] = useState<Set<string>>(() => new Set(GROUPS.map((g) => g.key)))
  const [showProfs, setShowProfs] = useState(true)
  const [byRegion, setByRegion] = useState(false)
  const [selected, setSelected] = useState<Selected | null>(null)
  const [route, setRoute] = useState<{ state: 'idle' | 'loading' | 'ok' | 'none' | 'error'; data?: RoadRoute; error?: string }>({ state: 'idle' })
  const abort = useRef<AbortController | null>(null)

  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v)
    else next.delete(k)
    setParams(next, { replace: true })
  }
  const setPlace = (p: Place | null) => {
    setStoredPlace(p)
    setParam('onde', placeParam(p))
  }

  const activeCats = useMemo(() => new Set(GROUPS.filter((g) => groups.has(g.key)).flatMap((g) => g.cats)), [groups])

  const visible = useMemo(() => {
    const rows = ests.data ?? []
    let withCoords = 0
    let withoutCoords = 0
    const out: MapEstablishment[] = []
    for (const e of rows) {
      if (!activeCats.has(e.category)) continue
      if (what && !establishmentMatch(e, what)) continue
      if (e.lat == null || e.lng == null) {
        withoutCoords++
        continue
      }
      withCoords++
      out.push(e)
    }
    return { items: out, withCoords, withoutCoords }
  }, [ests.data, activeCats, what])

  const profPoints = useMemo(() => {
    if (!showProfs) return []
    return (profs.data ?? [])
      .filter((p) => professionalMatches(p, what))
      .flatMap((p) => professionalPresences(p, ref).map((pr, i) => ({ key: `${p.id}-${i}`, p, pr })))
  }, [profs.data, showProfs, what, ref])

  const bounds = useMemo<LatLngBoundsExpression | null>(() => {
    if (place) {
      const d = place.kind === 'regiao' ? 1.6 : 0.5
      return [[place.lat - d, place.lng - d * 1.2], [place.lat + d, place.lng + d * 1.2]]
    }
    return null
  }, [place])

  const selKey = selected ? (selected.kind === 'est' ? selected.item.id : `${selected.item.id}`) : null
  const dest = selected ? (selected.kind === 'est' ? { lat: selected.item.lat as number, lng: selected.item.lng as number } : selected.presence) : null
  const straight = place && dest ? haversineKm(place, dest) : null

  useEffect(() => {
    abort.current?.abort()
    setRoute({ state: 'idle' })
  }, [selKey, place?.key])

  const calcRoute = async () => {
    if (!place || !dest) return
    abort.current?.abort()
    const ctrl = new AbortController()
    abort.current = ctrl
    setRoute({ state: 'loading' })
    try {
      const r = await roadRoute(place, dest, ctrl.signal)
      setRoute(r ? { state: 'ok', data: r } : { state: 'none' })
    } catch (e) {
      if (ctrl.signal.aborted) return
      setRoute({ state: 'error', error: e instanceof Error ? e.message : 'Falha ao calcular a rota.' })
    }
  }

  const regionIds = useMemo(() => ref.regions.map((r) => r.id), [ref])
  const styleFor = byRegion ? (_id: number, regionId: number) => ({ fillColor: regionFill(regionIds, regionId), fillOpacity: 0.6 }) : undefined

  return (
    <div className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
      {/* Painel */}
      <aside className="flex max-h-[48dvh] min-h-0 flex-col border-t border-line bg-white lg:max-h-none lg:w-[400px] lg:shrink-0 lg:border-r lg:border-t-0">
        <div className="scrollbar-thin flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          <div>
            <h1 className="text-lg font-semibold">Mapa da saúde em Rondônia</h1>
            <p className="mt-0.5 text-[13px] text-navy-400">Estabelecimentos do CNES e cadastros do Perto Ponto, com a malha municipal do IBGE.</p>
          </div>

          <div className="space-y-2.5">
            <TerritorialSearch key={`onde-${place?.key ?? 'nenhum'}`} value={place} onChange={setPlace} size="md" compact />
            <WhatSearch key={`o-${what?.key ?? 'nenhum'}`} value={what} onChange={(w) => setParam('o', w.key)} placeholder="Filtrar por especialidade ou serviço" />
            {what ? (
              <button type="button" onClick={() => setParam('o', null)} className="inline-flex items-center gap-1 text-xs font-medium text-navy-500 hover:text-navy-900">
                <X className="size-3.5" /> Remover filtro “{what.label}”
              </button>
            ) : null}
          </div>

          {selected ? (
            <SelectedCard
              selected={selected}
              place={place}
              straight={straight}
              route={route}
              onRoute={calcRoute}
              onClose={() => setSelected(null)}
            />
          ) : null}

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-navy-400">Tipos de estabelecimento</p>
            <div className="flex flex-wrap gap-1.5">
              {GROUPS.map((g) => (
                <ChipToggle
                  key={g.key}
                  selected={groups.has(g.key)}
                  onClick={() =>
                    setGroups((prev) => {
                      const next = new Set(prev)
                      if (next.has(g.key)) next.delete(g.key)
                      else next.add(g.key)
                      return next
                    })
                  }
                >
                  <span className="mr-1 inline-block size-2.5 rounded-full" style={{ background: CATEGORY_STYLE[g.cats[0]].fill }} aria-hidden />
                  {g.label}
                </ChipToggle>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <ChipToggle selected={showProfs} onClick={() => setShowProfs((v) => !v)}>
                Profissionais
              </ChipToggle>
              <ChipToggle selected={byRegion} onClick={() => setByRegion((v) => !v)}>
                <Layers className="mr-1 size-3.5" /> Regiões de saúde
              </ChipToggle>
            </div>
          </div>

          <div className="rounded-xl bg-baby-50 p-3 text-[13px] text-navy-600" role="status">
            {ests.isLoading ? (
              <Spinner label="Carregando estabelecimentos…" />
            ) : (
              <>
                <p>
                  <strong className="text-navy-900">{formatNumber(visible.withCoords)}</strong> estabelecimentos no mapa
                  {showProfs ? (
                    <>
                      {' '}· <strong className="text-navy-900">{formatNumber(new Set(profPoints.map((x) => x.p.id)).size)}</strong> profissionais
                    </>
                  ) : null}
                </p>
                {visible.withoutCoords ? (
                  <p className="mt-1 text-xs text-navy-400">
                    {formatNumber(visible.withoutCoords)} sem coordenadas na fonte não aparecem no mapa, mas estão na <Link className="underline" to={what ? `/buscar?o=${what.key}` : '/buscar'}>busca</Link>.
                  </p>
                ) : null}
              </>
            )}
          </div>

          {byRegion ? (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-navy-400">Regiões de saúde (SES-RO)</p>
              <ul className="grid grid-cols-2 gap-1.5 text-[12.5px]">
                {ref.regions.map((r) => (
                  <li key={r.id} className="flex items-center gap-2">
                    <span className="size-3 shrink-0 rounded-sm border border-navy-200" style={{ background: regionFill(regionIds, r.id) }} aria-hidden />
                    {r.name}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <p className="flex gap-2 text-xs leading-relaxed text-navy-400">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Pontos de profissionais ficam no endereço do estabelecimento informado ou, sem ele, na sede do município (posição aproximada).
            {OFFLINE ? ' Modo offline: mapa de fundo desligado.' : ' Mapa de fundo © colaboradores do OpenStreetMap.'}
          </p>
        </div>
      </aside>

      {/* Mapa */}
      <div className="relative min-h-[52dvh] flex-1 bg-baby-100 lg:min-h-0">
        <BaseMap highlight={place?.municipalityId ?? null} styleFor={styleFor}>
          <FitBounds bounds={bounds} />
          {visible.items.map((e) => (
            <PlaceMarker
              key={e.id}
              lat={e.lat as number}
              lng={e.lng as number}
              category={e.category}
              selected={selected?.kind === 'est' && selected.item.id === e.id}
              onClick={() => setSelected({ kind: 'est', item: e })}
            />
          ))}
          {profPoints.map(({ key, p, pr }) => (
            <ProfessionalMarker
              key={key}
              lat={pr.lat}
              lng={pr.lng}
              selected={selected?.kind === 'prof' && selected.item.id === p.id}
              onClick={() => setSelected({ kind: 'prof', item: p, presence: pr })}
            />
          ))}
          {route.state === 'ok' && route.data ? <Polyline positions={route.data.geometry} pathOptions={{ color: '#032443', weight: 4, opacity: 0.85 }} /> : null}
          {place ? <OriginMarker lat={place.lat} lng={place.lng} label={place.label} /> : null}
        </BaseMap>
      </div>
    </div>
  )
}

function SelectedCard({
  selected, place, straight, route, onRoute, onClose,
}: {
  selected: Selected
  place: Place | null
  straight: number | null
  route: { state: string; data?: RoadRoute; error?: string }
  onRoute: () => void
  onClose: () => void
}) {
  const ref = useReferenceData()
  const isEst = selected.kind === 'est'
  const mun = ref.municipalityById.get(isEst ? selected.item.municipality_id : selected.presence.municipalityId)
  const dest = isEst ? { lat: selected.item.lat as number, lng: selected.item.lng as number } : selected.presence
  const approximate = isEst ? selected.item.coord_source === 'sede_municipal' : selected.presence.approximate
  const demo = selected.item.data_origin === 'demonstrativo'
  return (
    <div className="animate-fade-in rounded-2xl border border-baby-400 bg-white p-4 shadow-soft">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-400">
            {isEst ? ESTABLISHMENT_CATEGORY_LABEL[selected.item.category] : CATEGORY_LABEL[selected.item.category]}
          </p>
          <h2 className="mt-0.5 text-[15.5px] font-semibold leading-snug">{isEst ? selected.item.name : professionalName(selected.item)}</h2>
        </div>
        <button type="button" onClick={onClose} className="grid size-8 shrink-0 place-items-center rounded-lg text-navy-400 hover:bg-baby-100" aria-label="Fechar">
          <X className="size-4" />
        </button>
      </div>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {demo ? <Badge tone="baby">Demonstrativo</Badge> : null}
        {isEst && selected.item.data_origin === 'importado_cnes' ? <Badge tone="muted">Fonte: CNES</Badge> : null}
        {!isEst
          ? publicSpecialties(selected.item).map((s) => (
              <Badge key={s.id} tone="outline">
                {s.name}
              </Badge>
            ))
          : null}
      </div>
      <p className="mt-2 text-[13px] text-navy-600">
        {isEst
          ? [selected.item.type_name, [selected.item.address_street, selected.item.address_number].filter(Boolean).join(', '), selected.item.address_district].filter(Boolean).join(' · ')
          : selected.presence.label}
        {mun ? ` — ${mun.name}` : ''}
      </p>
      {approximate ? <p className="mt-1 text-xs text-navy-400">Posição aproximada (sede do município).</p> : null}

      {place && straight != null ? (
        <div className="mt-3 space-y-2 rounded-xl bg-baby-50 p-3 text-[13px]">
          <p>
            <Route className="mr-1.5 inline size-4 text-navy-500" aria-hidden />
            <strong>{formatKm(straight)}</strong> em linha reta a partir de {place.label}
          </p>
          {route.state === 'ok' && route.data ? (
            <p>
              <Car className="mr-1.5 inline size-4 text-navy-500" aria-hidden />
              <strong>{formatKm(route.data.km)}</strong> por estrada · cerca de {Math.round(route.data.minutes)} min
              <span className="block pl-6 text-xs text-navy-400">Estimativa do OSRM com dados do OpenStreetMap, sem trânsito nem condições da via.</span>
            </p>
          ) : null}
          {route.state === 'none' ? <p className="text-xs text-navy-400">O serviço não encontrou rota por estrada entre esses pontos.</p> : null}
          {route.state === 'error' ? <p className="text-xs text-danger">{route.error}</p> : null}
          {!OFFLINE && route.state !== 'ok' ? (
            <div>
              <Button size="sm" variant="outline" onClick={onRoute} disabled={route.state === 'loading'} icon={<Car className="size-4" />}>
                {route.state === 'loading' ? 'Calculando…' : 'Calcular distância por estrada'}
              </Button>
              <p className="mt-1 text-[11px] text-navy-400">Envia as coordenadas de origem e destino ao servidor público OSRM.</p>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="mt-3 text-xs text-navy-400">Informe onde você está para ver a distância.</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link
          to={isEst ? `/estabelecimento/${selected.item.id}` : `/profissional/${selected.item.id}`}
          className="inline-flex h-8 items-center rounded-xl bg-navy-900 px-3 text-[13px] font-medium text-white hover:bg-navy-700"
        >
          {isEst ? 'Ver detalhes' : 'Ver perfil'}
        </Link>
        <DirectionsButtons dest={dest} />
      </div>
    </div>
  )
}
