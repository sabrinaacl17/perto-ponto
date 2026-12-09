import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, Building2, FlaskConical, Hospital, MapPin, ScanLine, Siren, Stethoscope } from 'lucide-react'
import { TerritorialSearch } from '@/components/search/TerritorialSearch'
import { SpecialtyGrid } from '@/components/search/SpecialtyGrid'
import { SpecialtySheet } from '@/components/search/SpecialtySheet'
import { WhatSearch } from '@/components/search/WhatSearch'
import { AnatomyIcon } from '@/components/anatomy/AnatomyIcon'
import { RoMapSvg, regionFill } from '@/components/map/RoMapSvg'
import { AdSlot, CampaignCard } from '@/components/commerce/CampaignCard'
import { Section } from '@/components/ui/Feedback'
import { useReferenceData } from '@/data/context'
import { useCurrentPlace } from '@/data/placeStore'
import { useAds, useCampaigns, usePublicStats } from '@/data/queries'
import { CONTOURS, CONTOUR_VIEWBOX } from '@/intro/contours'
import { municipalityPlace, searchPlaces, type Place } from '@/domain/places'
import type { AnatomicalItem } from '@/domain/reference'
import { searchWhat, whatFromKey, type WhatQuery } from '@/domain/search'
import { searchHref } from '@/domain/urls'
import { cn } from '@/lib/cn'

const BodyExplorer = lazy(() => import('@/components/explorer/BodyExplorer').then((m) => ({ default: m.BodyExplorer })))
import { formatNumber } from '@/lib/format'

const QUICK_NEEDS = [
  ['n:dor-de-cabeca', 'Dor de cabeça'],
  ['n:dor-na-coluna', 'Coluna'],
  ['n:problemas-cardiacos', 'Coração'],
  ['n:dificuldades-respiratorias', 'Respiração'],
  ['n:alteracoes-de-visao', 'Visão'],
  ['n:dores-articulares', 'Articulações'],
  ['n:problemas-hormonais', 'Hormônios'],
] as const

const QUICK_PLACES = [
  ['c:hospital', 'Hospitais', Hospital],
  ['c:unidade_basica', 'Unidades básicas', Building2],
  ['c:laboratorio', 'Laboratórios', FlaskConical],
  ['c:imagem', 'Exames de imagem', ScanLine],
  ['c:clinica', 'Clínicas', Stethoscope],
] as const

/** Especialidades populares (seção 7 do briefing), na ordem pedida. Dermatologia fica em destaque. */
const POPULAR = ['dermatologia', 'cardiologia', 'neurologia', 'ginecologia', 'ortopedia', 'oftalmologia', 'pediatria', 'psiquiatria', 'endocrinologia']

const FIELD_LABEL = 'mb-2 block text-[11.5px] font-semibold uppercase tracking-[0.14em] text-navy-500'

type Hint = 'o-que' | 'onde' | null

export function HomePage() {
  const ref = useReferenceData()
  const nav = useNavigate()
  const [place, setPlace] = useCurrentPlace()
  const [what, setWhat] = useState<WhatQuery | null>(null)
  const [whatText, setWhatText] = useState('')
  const [placeText, setPlaceText] = useState('')
  const [hint, setHint] = useState<Hint>(null)
  const [sheet, setSheet] = useState<AnatomicalItem | null>(null)
  const heroRef = useRef<HTMLElement>(null)
  const whatBox = useRef<HTMLDivElement>(null)
  const whereBox = useRef<HTMLDivElement>(null)
  const stats = usePublicStats()
  const campaigns = useCampaigns()
  const ads = useAds('home_destaque')
  const regionIds = ref.regions.map((r) => r.id)

  const popular = useMemo(
    () =>
      POPULAR.flatMap((slug) => {
        const g = ref.anatomical.find((a) => a.slug === slug)
        const sp = g && ref.specialtyById.get(g.specialtyIds[0])
        return g && sp ? [{ grid: g, specialty: sp, key: `s:${sp.slug}` }] : []
      }),
    [ref],
  )

  const focusField = (box: HTMLDivElement | null) => {
    const input = box?.querySelector('input')
    if (!input) return
    input.focus({ preventScroll: true })
    heroRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const go = (w: WhatQuery, p: Place) => nav(searchHref(p, w))

  /** "O que" escolhido: com o lugar já definido, vai direto aos resultados; senão, pede o município. */
  const chooseWhat = (w: WhatQuery) => {
    setWhat(w)
    setWhatText(w.label)
    if (place) return go(w, place)
    setHint('onde')
    window.setTimeout(() => focusField(whereBox.current), 0)
  }

  const choosePlace = (p: Place) => {
    setPlace(p)
    setPlaceText(p.label)
    setHint(null)
  }

  const submit = () => {
    const w = what ?? whatFromKey(ref, searchWhat(ref, whatText)[0]?.key)
    if (!w) {
      setHint('o-que')
      return focusField(whatBox.current)
    }
    let p = place
    if (!p && placeText.trim()) {
      p = searchPlaces(ref, placeText)[0]?.place ?? null
      if (p) setPlace(p)
    }
    if (!p) {
      setWhat(w)
      setHint('onde')
      return focusField(whereBox.current)
    }
    go(w, p)
  }

  return (
    <>
      {/* 1. Busca simples: o que → onde → resultados */}
      <section ref={heroRef} className="relative scroll-mt-20 overflow-hidden border-b border-line/70 bg-hero">
        <HeroContours />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-[12.5px] font-medium text-navy-600 ring-1 ring-line">
              <span className="size-1.5 rounded-full bg-gold-500" aria-hidden />
              Rondônia · 52 municípios
            </p>
            <h1 className="mt-5 text-balance text-[34px] font-semibold leading-[1.06] tracking-[-0.03em] sm:text-[50px]">
              Encontre atendimento de saúde perto de você.
            </h1>
            <p className="mt-4 max-w-xl text-balance text-[16px] leading-relaxed text-navy-600 sm:text-[17px]">
              Especialidades, clínicas, hospitais, laboratórios e exames, com distâncias calculadas a partir de coordenadas oficiais.
            </p>

            <div className="mt-8 rounded-[28px] bg-white p-4 shadow-lift ring-1 ring-line sm:p-6" role="search" aria-label="Buscar atendimento">
              <div ref={whatBox}>
                <span className={FIELD_LABEL} aria-hidden>
                  O que você procura?
                </span>
                <WhatSearch
                  size="lg"
                  value={what}
                  label="O que você procura? Especialidade, serviço, exame ou necessidade"
                  placeholder="Especialidade, clínica ou exame"
                  onTextChange={(t) => {
                    setWhatText(t)
                    if (what && t !== what.label) setWhat(null)
                  }}
                  onChange={chooseWhat}
                />
              </div>
              <div ref={whereBox} className="mt-4">
                <span className={FIELD_LABEL} aria-hidden>
                  Onde você procura?
                </span>
                <TerritorialSearch
                  compact
                  value={place}
                  label="Onde você procura? Município, distrito ou região"
                  placeholder="Município ou distrito"
                  onTextChange={(t) => {
                    setPlaceText(t)
                    if (place && t !== place.label) setPlace(null)
                  }}
                  onChange={choosePlace}
                />
              </div>
              {hint ? (
                <p className="mt-3 text-[13.5px] font-medium text-navy-700" role="status">
                  {hint === 'o-que' ? 'Escolha o que você procura: uma especialidade, um serviço ou um exame.' : 'Agora escolha o município, o distrito ou a região.'}
                </p>
              ) : null}
              <button
                type="button"
                onClick={submit}
                className="mt-5 inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-navy-900 text-[14.5px] font-semibold tracking-[0.08em] text-white shadow-[0_14px_30px_-14px_rgb(3_36_67/0.6)] transition-[background,transform] hover:bg-navy-800 active:scale-[0.99]"
              >
                ENCONTRAR ATENDIMENTO <ArrowRight className="size-4" aria-hidden />
              </button>
              <p className="mt-3 flex items-start gap-1.5 text-[12.5px] leading-snug text-navy-400">
                <Siren className="mt-px size-3.5 shrink-0 text-danger" aria-hidden />
                Orientação de busca, não diagnóstico. Em emergência, ligue 192 (SAMU).
              </p>
            </div>
          </div>

          {/* Mapa discreto: limites oficiais do IBGE. Tocar num município escolhe o lugar da busca. */}
          <div className="relative hidden lg:block">
            <RoMapSvg
              className="mx-auto w-full max-w-[520px] drop-shadow-[0_24px_40px_rgb(29_69_128/0.12)]"
              label="Mapa de Rondônia com os limites dos 52 municípios. Toque num município para escolhê-lo."
              fillFor={(id) => (id === place?.municipalityId ? '#bfddf7' : '#ffffff')}
              borderStroke="#c9dcef"
              highlight={place?.municipalityId ?? null}
              highlightStroke="#032443"
              showHighlightName
              onSelect={(id) => {
                const p = municipalityPlace(ref, id)
                if (p) choosePlace(p)
              }}
            />
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-navy-400">
              <MapPin className="size-3.5" aria-hidden />
              {place?.municipalityId ? `${place.label} · toque em outro município para trocar` : 'Toque num município para escolher onde procurar'}
              <span className="text-navy-300">· Limites: IBGE</span>
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-14 sm:px-6">
        {/* 2. Especialidades populares */}
        <Section
          id="especialidades"
          title="Especialidades populares"
          description="Escolha a especialidade e, em seguida, o município. Se o lugar já estiver escolhido, você vai direto aos resultados."
          action={
            <Link
              to="/especialidades"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-[12.5px] font-semibold tracking-[0.08em] text-navy-800 hover:border-baby-500 hover:bg-baby-50"
            >
              VER TODAS AS ESPECIALIDADES <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          }
        >
          {/* Todos os cartões do mesmo tamanho; Dermatologia vem primeiro, com um destaque discreto. */}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4" aria-label="Especialidades populares">
            {popular.map(({ grid, key }, i) => {
              const featured = i === 0
              const pick = () => {
                const w = whatFromKey(ref, key)
                if (w) chooseWhat(w)
              }
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={pick}
                    aria-label={`${grid.label}: escolher o município`}
                    className={cn(
                      'group relative flex h-full w-full flex-col items-start gap-3 rounded-3xl border p-4 text-left sm:flex-row sm:items-center sm:gap-4 transition-[background,border,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-baby-400 hover:shadow-soft sm:p-5',
                      featured ? 'border-baby-400 bg-gradient-to-br from-white to-baby-100/80' : 'border-line bg-white',
                    )}
                  >
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-navy-800 ring-1 ring-line transition-colors group-hover:ring-baby-400 sm:size-16">
                      <AnatomyIcon name={grid.icon_key} className="size-10 sm:size-12" />
                    </span>
                    <span className="min-w-0">
                      <span className="block break-words text-[15px] font-semibold leading-tight text-navy-900 sm:text-[16px]">{grid.label}</span>
                      <span className="mt-1 block text-[12.5px] leading-snug text-navy-400">{grid.body_area}</span>
                    </span>
                    {featured ? (
                      <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-gold-600">
                        <span className="size-1.5 rounded-full bg-gold-500" aria-hidden />
                        Destaque
                      </span>
                    ) : null}
                    <ArrowRight className="ml-auto hidden size-4 shrink-0 text-navy-300 transition-transform group-hover:translate-x-0.5 group-hover:text-navy-700 sm:block" aria-hidden />
                  </button>
                </li>
              )
            })}
          </ul>
        </Section>

        {/* 3. Por área do corpo, na ordem anatômica */}
        <Section
          id="areas-do-corpo"
          title="Por área do corpo"
          description="Toque na área para ver o que a especialidade cuida, como ela funciona e onde há atendimento perto de você."
        >
          <SpecialtyGrid selected={sheet?.slug} onSelect={setSheet} />
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[13px] text-navy-400">Ou comece pelo que você sente:</span>
            {QUICK_NEEDS.map(([key, label]) => (
              <Link key={key} to={searchHref(place, whatFromKey(ref, key))} className="rounded-full bg-baby-100 px-3 py-1.5 text-[13px] font-medium text-navy-700 hover:bg-baby-200">
                {label}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs text-navy-400">Orientação de busca, não diagnóstico. Em emergência, ligue 192.</p>
        </Section>

        {/* 3b. Explorador do corpo (opcional) */}
        <ExplorerSection />

        {/* 4. Mapa */}
        <Section title="Mapa da saúde em Rondônia" description="Municípios, regiões de saúde e serviços cadastrados, com distâncias calculadas a partir de coordenadas oficiais.">
          <div className="grid overflow-hidden rounded-3xl border border-line bg-white md:grid-cols-[1.1fr_1fr]">
            <Link to="/mapa" className="group relative block bg-baby-50 p-6" aria-label="Abrir o mapa interativo">
              <RoMapSvg
                className="mx-auto w-full max-w-md transition-transform duration-300 group-hover:scale-[1.01]"
                label="Mapa de Rondônia com os 52 municípios coloridos por região de saúde"
                fillFor={(_, r) => regionFill(regionIds, r)}
                highlight={place?.municipalityId ?? null}
              />
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3.5 py-2 text-[13px] font-medium text-white shadow-soft">
                Abrir mapa <ArrowRight className="size-3.5" />
              </span>
            </Link>
            <div className="flex flex-col justify-center gap-6 p-6 sm:p-8">
              <dl className="grid grid-cols-2 gap-5">
                <Stat label="Municípios" value={stats.data?.municipalities} />
                <Stat label="Regiões de saúde" value={stats.data?.health_regions} />
                <Stat label="Estabelecimentos" value={stats.data?.establishments} hint="CNES e cadastros" />
                <Stat label="Profissionais validados" value={stats.data?.professionals} hint={stats.data?.demo_professionals ? `${stats.data.demo_professionals} demonstrativos` : undefined} />
              </dl>
              <div className="flex flex-wrap gap-2">
                {QUICK_PLACES.map(([key, label, Icon]) => (
                  <Link key={key} to={searchHref(place, whatFromKey(ref, key))} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[13px] font-medium text-navy-700 hover:border-baby-500 hover:bg-baby-50">
                    <Icon className="size-3.5 text-navy-500" aria-hidden /> {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* 5. Estabelecimentos e campanhas */}
        <Section
          title="Campanhas e destaques"
          description="Conteúdo patrocinado é sempre identificado e não altera a ordem dos resultados de busca."
          action={
            <Link to="/cadastro" className="text-sm font-medium text-navy-600 hover:text-navy-900">
              Divulgar meu serviço →
            </Link>
          }
        >
          <div className="grid gap-4 md:grid-cols-3">
            {campaigns.data?.slice(0, 2).map((c) => <CampaignCard key={c.id} c={c} />)}
            {ads.data?.slice(0, 1).map((a) => <AdSlot key={a.id} ad={a} />)}
            {!campaigns.isLoading && !campaigns.data?.length && !ads.data?.length ? (
              <p className="text-sm text-navy-400 md:col-span-3">Nenhuma campanha ativa no momento.</p>
            ) : null}
          </div>
        </Section>
      </div>
      <SpecialtySheet item={sheet} onClose={() => setSheet(null)} />
    </>
  )
}

/** Curvas de nível decorativas, bem suaves e só nas bordas (não representam relevo nem serviços). */
function HeroContours() {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${CONTOUR_VIEWBOX.w} ${CONTOUR_VIEWBOX.h}`}
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 size-full text-navy-300 [mask-image:radial-gradient(ellipse_70%_65%_at_40%_45%,transparent_35%,black_100%)]"
    >
      {CONTOURS.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="currentColor" strokeOpacity={0.22} strokeWidth={1} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  )
}

function Stat({ label, value, hint }: { label: string; value: number | undefined; hint?: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-[0.12em] text-navy-400">{label}</dt>
      <dd className="mt-1 text-[28px] font-semibold leading-none tracking-tight text-navy-900">{value == null ? '—' : formatNumber(value)}</dd>
      {hint ? <dd className="mt-1 text-xs text-navy-400">{hint}</dd> : null}
    </div>
  )
}

/** Explorador do corpo: opcional, abre só quando a pessoa pede (o código é carregado sob demanda). */
function ExplorerSection() {
  const [open, setOpen] = useState(false)
  return (
    <section id="explorar-o-corpo" className="scroll-mt-24">
      <div className="overflow-hidden rounded-[32px] border border-baby-300 bg-gradient-to-br from-white via-baby-50 to-baby-100 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-navy-900 sm:text-[28px]">Não sabe qual especialidade procurar?</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-navy-600">Explore as regiões do corpo e descubra possibilidades de atendimento.</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="explorador-corpo"
            className="inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-2xl bg-navy-900 px-5 text-[13.5px] font-semibold tracking-[0.06em] text-white hover:bg-navy-800 sm:self-auto"
          >
            {open ? 'FECHAR O EXPLORADOR' : 'EXPLORAR O CORPO'} <ArrowRight className={cn('size-4 transition-transform', open && 'rotate-90')} aria-hidden />
          </button>
        </div>
        {open ? (
          <div id="explorador-corpo" className="mt-8">
            <Suspense fallback={<p className="py-16 text-center text-sm text-navy-400">Carregando o explorador…</p>}>
              <BodyExplorer />
            </Suspense>
          </div>
        ) : null}
      </div>
    </section>
  )
}
