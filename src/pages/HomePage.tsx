import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, Building2, FlaskConical, Hospital, MapPin, ScanLine, Stethoscope, X } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { TerritorialSearch } from '@/components/search/TerritorialSearch'
import { SpecialtyGrid } from '@/components/search/SpecialtyGrid'
import { SpecialtySheet } from '@/components/search/SpecialtySheet'
import { WhatSearch } from '@/components/search/WhatSearch'
import { RoMapSvg, regionFill } from '@/components/map/RoMapSvg'
import { AdSlot, CampaignCard } from '@/components/commerce/CampaignCard'
import { Section } from '@/components/ui/Feedback'
import { useReferenceData } from '@/data/context'
import { useCurrentPlace } from '@/data/placeStore'
import { useAds, useCampaigns, usePublicStats } from '@/data/queries'
import type { AnatomicalItem } from '@/domain/reference'
import { whatFromKey } from '@/domain/search'
import { searchHref } from '@/domain/urls'
import { cn } from '@/lib/cn'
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

function Steps({ step }: { step: 1 | 2 | 3 }) {
  const items = ['Onde você está?', 'O que está procurando?', 'Encontre o atendimento mais próximo']
  return (
    // Grade de 3 colunas: os passos nunca quebram linha de forma irregular, e
    // o conector liga o centro de um círculo ao do próximo em qualquer largura.
    <ol className="mx-auto grid max-w-xl grid-cols-3 text-[12px] leading-snug sm:text-[13px]" aria-label="Como funciona">
      {items.map((t, i) => {
        const n = (i + 1) as 1 | 2 | 3
        const state = n < step ? 'done' : n === step ? 'current' : 'next'
        return (
          <li key={t} className="relative flex flex-col items-center gap-1.5 px-1.5 text-center" aria-current={state === 'current' ? 'step' : undefined}>
            {i < 2 ? <span className="absolute left-[calc(50%+18px)] right-[calc(18px-50%)] top-3 h-px bg-navy-200" aria-hidden /> : null}
            <span
              className={cn(
                'relative grid size-6 place-items-center rounded-full text-[11px] font-semibold',
                state === 'current' ? 'bg-navy-900 text-white' : state === 'done' ? 'bg-baby-400 text-navy-900' : 'bg-white text-navy-400 ring-1 ring-line',
              )}
            >
              {n}
            </span>
            <span className={cn(state === 'next' ? 'text-navy-400' : 'font-medium text-navy-800')}>{t}</span>
          </li>
        )
      })}
    </ol>
  )
}

export function HomePage() {
  const ref = useReferenceData()
  const nav = useNavigate()
  const [place, setPlace] = useCurrentPlace()
  const [sheet, setSheet] = useState<AnatomicalItem | null>(null)
  const stats = usePublicStats()
  const campaigns = useCampaigns()
  const ads = useAds('home_destaque')
  const regionIds = ref.regions.map((r) => r.id)

  return (
    <>
      {/* 1. Onde você está? */}
      <section className="bg-hero bg-grid relative border-b border-line/70">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 pb-14 pt-12 text-center sm:px-6 sm:pb-16 sm:pt-16">
          <Logo variant="stacked" size="lg" />
          <h1 className="mt-8 text-balance text-[30px] font-semibold leading-[1.12] tracking-[-0.025em] sm:text-[44px]">
            Encontre atendimento de saúde perto de você.
          </h1>
          <p className="mt-3 max-w-xl text-balance text-[15px] leading-relaxed text-navy-600 sm:text-base">
            Profissionais, clínicas, hospitais e laboratórios nos 52 municípios de Rondônia.
          </p>
          <div className="mt-8 w-full">
            <Steps step={place ? 2 : 1} />
          </div>
          <div className="mt-6 w-full text-left">
            {place ? (
              <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-baby-400 bg-white/90 px-4 py-3 shadow-soft">
                <MapPin className="size-5 text-navy-600" aria-hidden />
                <span className="text-[15px] text-navy-800">
                  Você está em <strong className="text-navy-900">{place.label}</strong>
                  <span className="text-navy-400"> · {place.detail}</span>
                </span>
                <button type="button" onClick={() => setPlace(null)} className="ml-1 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-navy-600 hover:bg-baby-100">
                  <X className="size-3.5" /> Trocar
                </button>
              </div>
            ) : (
              <TerritorialSearch value={place} onChange={setPlace} autoFocus={false} />
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-14 sm:px-6">
        {/* 2. O que está procurando? */}
        <Section
          id="especialidades"
          title="O que está procurando?"
          description="Toque na área do corpo para ver a especialidade, como ela funciona e onde há atendimento perto de você."
        >
          <SpecialtyGrid selected={sheet?.slug} onSelect={setSheet} />
          <div className="mt-6 rounded-2xl border border-line bg-white p-4 sm:p-5">
            <p className="text-sm font-medium text-navy-800">Buscar outra especialidade ou necessidade</p>
            <WhatSearch
              className="mt-3"
              value={null}
              onChange={(w) => nav(searchHref(place, w))}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK_NEEDS.map(([key, label]) => (
                <Link key={key} to={searchHref(place, whatFromKey(ref, key))} className="rounded-full bg-baby-100 px-3 py-1.5 text-[13px] font-medium text-navy-700 hover:bg-baby-200">
                  {label}
                </Link>
              ))}
            </div>
            <p className="mt-3 text-xs text-navy-400">Orientação de busca, não diagnóstico. Em emergência, ligue 192.</p>
          </div>
        </Section>

        {/* 3. Mapa */}
        <Section title="Mapa da saúde em Rondônia" description="Municípios, regiões de saúde e serviços cadastrados, com distâncias calculadas a partir de coordenadas oficiais.">
          <div className="grid overflow-hidden rounded-2xl border border-line bg-white md:grid-cols-[1.1fr_1fr]">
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

        {/* 4. Estabelecimentos e campanhas */}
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

function Stat({ label, value, hint }: { label: string; value: number | undefined; hint?: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-[0.12em] text-navy-400">{label}</dt>
      <dd className="mt-1 text-[28px] font-semibold leading-none tracking-tight text-navy-900">{value == null ? '—' : formatNumber(value)}</dd>
      {hint ? <dd className="mt-1 text-xs text-navy-400">{hint}</dd> : null}
    </div>
  )
}
