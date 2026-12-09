import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, Download } from 'lucide-react'
import { useGateway, useReferenceData } from '@/data/context'
import type { Indicators } from '@/domain/types'
import { ESTABLISHMENT_CATEGORY_LABEL, ORIGIN_LABEL, VERIFICATION_LABEL } from '@/domain/labels'
import { Checkbox } from '@/components/ui/Form'
import { Notice, Spinner } from '@/components/ui/Feedback'
import { Button } from '@/components/ui/Button'
import { formatDateTime, formatNumber } from '@/lib/format'
import { downloadCsv } from '@/lib/csv'
import { cn } from '@/lib/cn'
import { AdminHeader, FilterRow } from '../ui'
import { ChartCard, Choropleth, RankedBars, StatTile, DataTableView } from '../charts'

type MapMetric = 'est_10k' | 'prof_10k' | 'establishments'

const METRIC_LABEL: Record<MapMetric, string> = {
  est_10k: 'Estabelecimentos por 10 mil hab.',
  prof_10k: 'Profissionais por 10 mil hab.',
  establishments: 'Estabelecimentos (total)',
}

export function Dashboard() {
  const gw = useGateway()
  const [includeDemo, setIncludeDemo] = useState(false)
  const q = useQuery({
    queryKey: ['admin', 'indicators', includeDemo],
    queryFn: () => gw.rpc<Indicators>('pp_indicators', { p_include_demo: includeDemo }),
    placeholderData: (prev) => prev,
  })
  const data = q.data

  return (
    <div>
      <AdminHeader
        title="Indicadores territoriais"
        description="Distribuição de profissionais e estabelecimentos publicados nos 52 municípios de Rondônia. Use para identificar vazios assistenciais e priorizar a validação."
      />
      <FilterRow>
        <Checkbox
          label="Incluir dados demonstrativos"
          hint="Profissionais e clínicas fictícios usados para demonstrar o sistema."
          checked={includeDemo}
          onChange={(e) => setIncludeDemo(e.target.checked)}
        />
        {data ? <p className="ml-auto self-center text-xs text-navy-400">Calculado em {formatDateTime(data.generated_at)}</p> : null}
      </FilterRow>

      {q.isError ? <Notice tone="error">{(q.error as Error).message}</Notice> : null}
      {!data ? (
        <div className="grid place-items-center py-24"><Spinner label="Calculando indicadores…" /></div>
      ) : (
        <div className={cn('flex flex-col gap-5 transition-opacity', q.isFetching && 'opacity-60')}>
          <Totals data={data} />
          {!includeDemo && data.totals.professionals_published === 0 ? (
            <Notice tone="info">
              Ainda não há profissionais reais validados. Os indicadores de profissionais aparecem à medida que cadastros forem aprovados —
              marque “Incluir dados demonstrativos” para ver o exemplo.
            </Notice>
          ) : null}
          <div className="grid gap-5 xl:grid-cols-[1.15fr_1fr]">
            <MunicipalityMap data={data} />
            <RegionBars data={data} />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <CategoryBars data={data} />
            <SpecialtyBars data={data} />
          </div>
          <CapitalInterior data={data} />
          <Gaps data={data} />
          <Inventory data={data} />
        </div>
      )}
    </div>
  )
}

function Totals({ data }: { data: Indicators }) {
  const t = data.totals
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 2xl:grid-cols-7">
      <StatTile label="Profissionais publicados" value={t.professionals_published} hint={`${formatNumber(t.professionals_all)} cadastrados`} />
      <StatTile label="Médicos únicos" value={t.unique_doctors} hint="Contados uma vez por CRM" />
      <StatTile label="Com RQE validado" value={t.rqe_validated_professionals} />
      <StatTile label="Estabelecimentos" value={t.establishments} hint={`${formatNumber(t.hospitals)} hospitais`} />
      <StatTile label="Unidades básicas" value={t.primary_care} />
      <Link to="/admin/solicitacoes" className="rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-baby-300/50">
        <StatTile label="Solicitações pendentes" value={t.requests_pending} tone={t.requests_pending ? 'attention' : undefined} hint="Abrir fila →" />
      </Link>
      <StatTile label="Credenciais a conferir" value={t.credentials_pending} tone={t.credentials_pending ? 'attention' : undefined} />
    </div>
  )
}

function MunicipalityMap({ data }: { data: Indicators }) {
  const [metric, setMetric] = useState<MapMetric>('est_10k')
  const { values, names } = useMemo(() => {
    const values = new Map<number, number>()
    const names = new Map<number, string>()
    for (const m of data.by_municipality) {
      names.set(m.id, m.name)
      const pop = m.population ?? 0
      const v =
        metric === 'establishments' ? m.establishments
        : metric === 'prof_10k' ? (pop ? (m.professionals * 10000) / pop : 0)
        : pop ? (m.establishments * 10000) / pop : 0
      values.set(m.id, v)
    }
    return { values, names }
  }, [data, metric])
  const digits = metric === 'establishments' ? 0 : 1
  const rows = [...data.by_municipality].sort((a, b) => (values.get(b.id) ?? 0) - (values.get(a.id) ?? 0))
  return (
    <ChartCard
      title={METRIC_LABEL[metric]}
      description="Por município. Fonte da população: IBGE, Censo 2022. Cinco faixas por quantis; cinza-azulado = zero."
      table={{
        columns: [
          { key: 'name', label: 'Município' },
          { key: 'population', label: 'População', numeric: true },
          { key: 'establishments', label: 'Estabelecimentos', numeric: true },
          { key: 'professionals', label: 'Profissionais', numeric: true },
          { key: 'value', label: METRIC_LABEL[metric], numeric: true },
        ],
        rows: rows.map((m) => ({
          name: m.name,
          population: formatNumber(m.population),
          establishments: formatNumber(m.establishments),
          professionals: formatNumber(m.professionals),
          value: formatNumber(values.get(m.id), digits),
        })),
      }}
    >
      <div className="mb-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Métrica do mapa">
        {(Object.keys(METRIC_LABEL) as MapMetric[]).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={metric === k}
            onClick={() => setMetric(k)}
            className={cn(
              'h-8 rounded-full border px-3 text-xs font-medium',
              metric === k ? 'border-baby-500 bg-baby-300/60 text-navy-900' : 'border-line text-navy-600 hover:bg-baby-50',
            )}
          >
            {METRIC_LABEL[k]}
          </button>
        ))}
      </div>
      <Choropleth
        values={values}
        names={names}
        format={(n) => formatNumber(n, digits)}
        unit={metric === 'establishments' ? 'estabelecimentos' : 'por 10 mil hab.'}
        label={`Mapa de Rondônia: ${METRIC_LABEL[metric]} por município`}
      />
    </ChartCard>
  )
}

function RegionBars({ data }: { data: Indicators }) {
  const rows = [...data.by_region].sort((a, b) => b.establishments - a.establishments)
  return (
    <ChartCard
      title="Estabelecimentos por região de saúde"
      description="Regiões de saúde da SES-RO (DATASUS). Passe o mouse para ver população e hospitais."
      table={{
        columns: [
          { key: 'name', label: 'Região de saúde' },
          { key: 'municipalities', label: 'Municípios', numeric: true },
          { key: 'population', label: 'População', numeric: true },
          { key: 'establishments', label: 'Estabelecimentos', numeric: true },
          { key: 'hospitals', label: 'Hospitais', numeric: true },
          { key: 'professionals', label: 'Profissionais', numeric: true },
        ],
        rows: rows.map((r) => ({
          name: r.name,
          municipalities: formatNumber(r.municipalities),
          population: formatNumber(r.population),
          establishments: formatNumber(r.establishments),
          hospitals: formatNumber(r.hospitals),
          professionals: formatNumber(r.professionals),
        })),
      }}
    >
      <RankedBars
        unit="estabelecimentos"
        labelWidth={150}
        data={rows.map((r) => ({
          label: r.name,
          value: r.establishments,
          detail: `${formatNumber(r.municipalities)} municípios · ${formatNumber(r.population)} hab. · ${formatNumber(r.hospitals)} hospitais`,
        }))}
      />
    </ChartCard>
  )
}

function CategoryBars({ data }: { data: Indicators }) {
  const rows = Object.entries(data.establishments_by_category)
    .map(([k, v]) => ({ label: ESTABLISHMENT_CATEGORY_LABEL[k as keyof typeof ESTABLISHMENT_CATEGORY_LABEL] ?? k, value: Number(v) }))
    .sort((a, b) => b.value - a.value)
  return (
    <ChartCard
      title="Estabelecimentos por tipo"
      description="Classificação a partir do tipo de unidade do CNES. Consultórios isolados não foram importados."
      table={{ columns: [{ key: 'label', label: 'Tipo' }, { key: 'value', label: 'Estabelecimentos', numeric: true }], rows: rows.map((r) => ({ label: r.label, value: formatNumber(r.value) })) }}
    >
      <RankedBars unit="estabelecimentos" data={rows} />
    </ChartCard>
  )
}

function SpecialtyBars({ data }: { data: Indicators }) {
  const all = data.by_specialty
  const top = all.slice(0, 12)
  return (
    <ChartCard
      title="Profissionais por especialidade"
      description={all.length > 12 ? `As 12 com mais profissionais publicados (de ${all.length}). Especialidade médica só conta com RQE validado.` : 'Especialidade médica só conta com RQE validado.'}
      table={{
        columns: [
          { key: 'name', label: 'Especialidade' },
          { key: 'professionals', label: 'Profissionais', numeric: true },
          { key: 'with_rqe', label: 'Com RQE validado', numeric: true },
        ],
        rows: all.map((s) => ({ name: s.name, professionals: formatNumber(s.professionals), with_rqe: formatNumber(s.with_rqe) })),
      }}
    >
      {top.length ? (
        <RankedBars unit="profissionais" data={top.map((s) => ({ label: s.name, value: s.professionals }))} />
      ) : (
        <p className="py-10 text-center text-sm text-navy-400">Nenhum profissional publicado com especialidade visível.</p>
      )}
    </ChartCard>
  )
}

function CapitalInterior({ data }: { data: Indicators }) {
  const c = data.capital_vs_interior
  const rows = (['capital', 'interior'] as const).map((k) => {
    const x = c[k]
    const pop = Number(x.population) || 0
    return {
      k,
      label: k === 'capital' ? 'Porto Velho (capital)' : 'Demais 51 municípios',
      population: pop,
      establishments: Number(x.establishments),
      professionals: Number(x.professionals),
      est10k: pop ? (Number(x.establishments) * 10000) / pop : 0,
      prof10k: pop ? (Number(x.professionals) * 10000) / pop : 0,
    }
  })
  const totalPop = rows.reduce((s, r) => s + r.population, 0)
  return (
    <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <h2 className="text-[15px] font-semibold text-navy-900">Capital × interior</h2>
      <p className="mt-0.5 text-xs text-navy-400">Comparação proporcional à população (taxas por 10 mil habitantes).</p>
      <div className="mt-4">
        <DataTableView
          spec={{
            columns: [
              { key: 'label', label: 'Recorte' },
              { key: 'pop', label: 'População', numeric: true },
              { key: 'share', label: '% da população', numeric: true },
              { key: 'est', label: 'Estabelecimentos', numeric: true },
              { key: 'est10k', label: 'Estab. / 10 mil hab.', numeric: true },
              { key: 'prof', label: 'Profissionais', numeric: true },
              { key: 'prof10k', label: 'Prof. / 10 mil hab.', numeric: true },
            ],
            rows: rows.map((r) => ({
              label: r.label,
              pop: formatNumber(r.population),
              share: `${formatNumber(totalPop ? (r.population * 100) / totalPop : 0, 1)}%`,
              est: formatNumber(r.establishments),
              est10k: formatNumber(r.est10k, 1),
              prof: formatNumber(r.professionals),
              prof10k: formatNumber(r.prof10k, 2),
            })),
          }}
        />
      </div>
    </section>
  )
}

function Gaps({ data }: { data: Indicators }) {
  const [open, setOpen] = useState<number | null>(null)
  const gaps = [...data.gaps].sort((a, b) => b.uncovered_population - a.uncovered_population)
  const exportCsv = () =>
    downloadCsv(
      `perto-ponto-vazios-${new Date().toISOString().slice(0, 10)}.csv`,
      ['especialidade', 'municipio_sem_cobertura', 'populacao', 'municipio_mais_proximo_com_cobertura', 'distancia_linha_reta_km'],
      gaps.flatMap((g) => g.uncovered.map((u) => [g.name, u.name, u.population, u.nearest_name, u.nearest_km])),
    )
  return (
    <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold text-navy-900">Vazios assistenciais por especialidade</h2>
          <p className="mt-0.5 max-w-3xl text-xs leading-relaxed text-navy-400">
            Especialidades da grade anatômica sem profissional publicado no município. A distância até o município mais próximo com cobertura é em
            linha reta (não é tempo de viagem).
          </p>
        </div>
        <Button size="sm" variant="outline" icon={<Download className="size-4" />} onClick={exportCsv}>Exportar CSV</Button>
      </header>
      <div className="relative overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[620px] text-left text-[13px]">
          <thead className="bg-baby-50 text-xs text-navy-500">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">Especialidade</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Municípios com cobertura</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Sem cobertura</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">População sem cobertura</th>
              <th scope="col" className="w-10 px-3 py-2"><span className="sr-only">Detalhes</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {gaps.map((g) => (
              <GapRow key={g.specialty_id} g={g} open={open === g.specialty_id} onToggle={() => setOpen(open === g.specialty_id ? null : g.specialty_id)} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function GapRow({ g, open, onToggle }: { g: Indicators['gaps'][number]; open: boolean; onToggle: () => void }) {
  const ref = useReferenceData()
  return (
    <>
      <tr>
        <td className="px-3 py-2 font-medium text-navy-900">{g.name}</td>
        <td className="px-3 py-2 text-right tabular-nums">{formatNumber(g.covered_municipalities)}</td>
        <td className="px-3 py-2 text-right tabular-nums">{formatNumber(g.uncovered_municipalities)}</td>
        <td className="px-3 py-2 text-right tabular-nums">{formatNumber(g.uncovered_population)}</td>
        <td className="px-3 py-2">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-label={`${open ? 'Ocultar' : 'Ver'} municípios sem ${g.name}`}
            className="grid size-7 place-items-center rounded-lg text-navy-500 hover:bg-baby-100"
          >
            <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
          </button>
        </td>
      </tr>
      {open ? (
        <tr>
          <td colSpan={5} className="bg-baby-50/60 px-3 py-3">
            {g.uncovered.length ? (
              <ul className="grid gap-x-6 gap-y-1 text-[13px] sm:grid-cols-2 lg:grid-cols-3">
                {g.uncovered.map((u) => (
                  <li key={u.municipality_id} className="flex justify-between gap-3">
                    <span>{u.name} <span className="text-navy-400">({ref.regionById.get(ref.municipalityById.get(u.municipality_id)?.health_region_id ?? 0)?.name ?? '—'})</span></span>
                    <span className="shrink-0 text-navy-500">
                      {u.nearest_name ? `${u.nearest_name}, ${formatNumber(u.nearest_km, 0)} km` : 'sem cobertura no estado'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-navy-500">Todos os municípios têm cobertura.</p>
            )}
          </td>
        </tr>
      ) : null}
    </>
  )
}

function Inventory({ data }: { data: Indicators }) {
  const toRows = (rec: Record<string, number>) =>
    Object.entries(rec)
      .map(([k, n]) => {
        const [origin, status] = k.split(':')
        return {
          origin: ORIGIN_LABEL[origin as keyof typeof ORIGIN_LABEL] ?? origin,
          status: VERIFICATION_LABEL[status as keyof typeof VERIFICATION_LABEL] ?? status,
          n: formatNumber(Number(n)),
          sort: Number(n),
        }
      })
      .sort((a, b) => b.sort - a.sort)
  const cols = [
    { key: 'origin', label: 'Origem' },
    { key: 'status', label: 'Situação' },
    { key: 'n', label: 'Registros', numeric: true },
  ]
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <h2 className="mb-3 text-[15px] font-semibold text-navy-900">Profissionais por origem e situação</h2>
        <DataTableView spec={{ columns: cols, rows: toRows(data.professionals_by_origin) }} />
      </section>
      <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <h2 className="mb-3 text-[15px] font-semibold text-navy-900">Estabelecimentos por origem e situação</h2>
        <DataTableView spec={{ columns: cols, rows: toRows(data.establishments_by_origin) }} />
      </section>
    </div>
  )
}
