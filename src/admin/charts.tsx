// Gráficos do painel. Regras (guia de visualização do projeto):
// - uma série = uma cor (azul da marca), sem legenda; valor na ponta da barra;
// - escala sequencial de azul validada para o mapa, com classe "zero" à parte;
// - toda visualização tem uma tabela equivalente (botão "Tabela");
// - textos usam as cores de texto, nunca a cor da série.
import { useMemo, useState, type ReactNode } from 'react'
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Table2, BarChart3 } from 'lucide-react'
import { RoMapSvg } from '@/components/map/RoMapSvg'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/cn'

export const SERIES = '#2F78BE'
export const SERIES_ACTIVE = '#1D4580'
/** Rampa sequencial validada (monótona, ΔL ≥ 0,06, extremo claro ≥ 2:1 sobre branco). */
export const SEQ_RAMP = ['#84B9E8', '#4F95D6', '#2F78BE', '#1D4580', '#0A1A33']
export const ZERO_FILL = '#E3EAF4'

export function StatTile({ label, value, hint, tone }: { label: string; value: number | string; hint?: string; tone?: 'attention' }) {
  return (
    <div className={cn('rounded-2xl border bg-white p-4', tone === 'attention' ? 'border-baby-500' : 'border-line')}>
      <p className="text-[13px] text-navy-500">{label}</p>
      <p className="mt-1 text-[28px] font-semibold leading-none text-navy-900">{typeof value === 'number' ? formatNumber(value) : value}</p>
      {hint ? <p className="mt-1.5 text-xs text-navy-400">{hint}</p> : null}
    </div>
  )
}

export interface TableSpec {
  columns: { key: string; label: string; numeric?: boolean }[]
  rows: Record<string, ReactNode>[]
}

export function ChartCard({
  title, description, actions, table, children, className,
}: { title: string; description?: ReactNode; actions?: ReactNode; table?: TableSpec; children: ReactNode; className?: string }) {
  const [asTable, setAsTable] = useState(false)
  return (
    <section className={cn('rounded-2xl border border-line bg-white p-4 sm:p-5', className)}>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-[12rem] flex-1">
          <h2 className="text-[15px] font-semibold text-navy-900">{title}</h2>
          {description ? <p className="mt-0.5 text-xs leading-relaxed text-navy-400">{description}</p> : null}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          {table ? (
            <button
              type="button"
              onClick={() => setAsTable((v) => !v)}
              aria-pressed={asTable}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs font-medium text-navy-600 hover:bg-baby-50"
            >
              {asTable ? <BarChart3 className="size-3.5" /> : <Table2 className="size-3.5" />}
              {asTable ? 'Gráfico' : 'Tabela'}
            </button>
          ) : null}
        </div>
      </header>
      {asTable && table ? <DataTableView spec={table} /> : children}
    </section>
  )
}

export function DataTableView({ spec, maxHeight = 420 }: { spec: TableSpec; maxHeight?: number }) {
  return (
    <div className="scrollbar-thin relative overflow-auto rounded-xl border border-line" style={{ maxHeight }}>
      <table className="w-full text-left text-[13px]">
        <thead className="sticky top-0 bg-baby-50 text-xs text-navy-500">
          <tr>
            {spec.columns.map((c) => (
              <th key={c.key} scope="col" className={cn('px-3 py-2 font-medium', c.numeric && 'text-right')}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {spec.rows.map((r, i) => (
            <tr key={i}>
              {spec.columns.map((c) => (
                <td key={c.key} className={cn('px-3 py-2 text-navy-800', c.numeric && 'text-right tabular-nums')}>{r[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface BarDatum {
  label: string
  value: number
  detail?: string
}

function BarTip({ active, payload, unit }: { active?: boolean; payload?: { payload: BarDatum }[]; unit: string }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 text-[13px] shadow-soft">
      <p className="font-semibold text-navy-900">{formatNumber(d.value)} {unit}</p>
      <p className="text-navy-500">{d.label}</p>
      {d.detail ? <p className="text-xs text-navy-400">{d.detail}</p> : null}
    </div>
  )
}

/** Barras horizontais ordenadas, uma série, valor na ponta. */
export function RankedBars({ data, unit, labelWidth = 170 }: { data: BarDatum[]; unit: string; labelWidth?: number }) {
  const height = data.length * 30 + 8
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 48, bottom: 0, left: 0 }} barCategoryGap={8}>
          <XAxis type="number" hide domain={[0, 'dataMax']} />
          <YAxis
            type="category"
            dataKey="label"
            width={labelWidth}
            tickLine={false}
            axisLine={{ stroke: '#D9E6F3' }}
            tick={{ fill: '#14315E', fontSize: 12 }}
            interval={0}
          />
          <Tooltip cursor={{ fill: 'rgba(191,221,247,0.25)' }} content={<BarTip unit={unit} />} />
          <Bar dataKey="value" fill={SERIES} barSize={14} radius={[0, 4, 4, 0]} activeBar={{ fill: SERIES_ACTIVE }} isAnimationActive={false}>
            <LabelList dataKey="value" position="right" offset={6} fill="#0F2547" fontSize={12} formatter={(v: unknown) => formatNumber(Number(v))} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Quebras por quantis dos valores > 0 (até 5 classes, arredondadas). */
export function quantileBreaks(values: number[], classes = SEQ_RAMP.length): number[] {
  const v = values.filter((x) => x > 0).sort((a, b) => a - b)
  if (!v.length) return []
  const out: number[] = []
  for (let i = 1; i < classes; i++) {
    const q = v[Math.min(v.length - 1, Math.floor((i / classes) * v.length))]
    const r = q >= 10 ? Math.round(q) : Math.round(q * 10) / 10
    if (!out.length || r > out[out.length - 1]) out.push(r)
  }
  return out
}

export function classOf(value: number, breaks: number[]): number {
  if (value <= 0) return -1
  let i = 0
  while (i < breaks.length && value > breaks[i]) i++
  return i
}

export function Choropleth({
  values, names, format, unit, label,
}: { values: Map<number, number>; names: Map<number, string>; format: (n: number) => string; unit: string; label: string }) {
  const breaks = useMemo(() => quantileBreaks([...values.values()]), [values])
  const fill = (id: number) => {
    const c = classOf(values.get(id) ?? 0, breaks)
    return c < 0 ? ZERO_FILL : SEQ_RAMP[c]
  }
  const legend = [
    { color: ZERO_FILL, text: 'zero' },
    ...SEQ_RAMP.slice(0, breaks.length + 1).map((color, i) => ({
      color,
      text: i === 0 ? `até ${format(breaks[0])}` : i === breaks.length ? `acima de ${format(breaks[i - 1])}` : `${format(breaks[i - 1])}–${format(breaks[i])}`,
    })),
  ]
  return (
    <div>
      <RoMapSvg
        className="mx-auto w-full max-w-[560px]"
        label={label}
        fillFor={(id) => fill(id)}
        titleFor={(id, name) => `${names.get(id) ?? name}: ${format(values.get(id) ?? 0)} ${unit}`}
      />
      <ul className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-navy-600" aria-label="Legenda">
        {legend.map((l) => (
          <li key={l.text} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-5 rounded-sm ring-1 ring-navy-200" style={{ background: l.color }} aria-hidden />
            {l.text}
          </li>
        ))}
      </ul>
    </div>
  )
}
