import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Search } from 'lucide-react'
import { SpecialtyGrid } from '@/components/search/SpecialtyGrid'
import { SpecialtySheet } from '@/components/search/SpecialtySheet'
import { Input } from '@/components/ui/Form'
import { Section } from '@/components/ui/Feedback'
import { useReferenceData } from '@/data/context'
import type { AnatomicalItem } from '@/domain/reference'
import type { SpecialtyKind } from '@/domain/types'
import { SPECIALTY_KIND_LABEL } from '@/domain/labels'
import { matchScore } from '@/lib/text'
import { cn } from '@/lib/cn'

const KINDS: SpecialtyKind[] = ['especialidade_medica', 'profissao', 'servico', 'area_atuacao']

export function SpecialtiesPage() {
  const ref = useReferenceData()
  const [open, setOpen] = useState<AnatomicalItem | null>(null)
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<SpecialtyKind | 'todas'>('todas')

  const list = useMemo(() => {
    let items = ref.specialties
    if (kind !== 'todas') items = items.filter((s) => s.kind === kind)
    if (q.trim()) {
      items = items
        .map((s) => ({ s, score: Math.max(matchScore(q, s.name), ...s.synonyms.map((y) => matchScore(q, y) * 0.8)) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.s)
    }
    return items
  }, [ref, q, kind])

  return (
    <div className="mx-auto w-full max-w-6xl space-y-14 px-4 pb-20 pt-10 sm:px-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-navy-400">Especialidades e serviços</p>
        <h1 className="mt-2 text-3xl font-semibold">O que cada área cuida</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-navy-500">Explore pelo corpo ou pela lista completa. As descrições são informativas e não substituem a orientação de um profissional.</p>
      </header>

      <Section title="Pelo corpo">
        <SpecialtyGrid onSelect={setOpen} />
        <SpecialtySheet item={open} onClose={() => setOpen(null)} />
      </Section>

      <Section title="Lista completa" description="Especialidades médicas e áreas de atuação seguem a Resolução CFM nº 2.472/2026 (Portaria CME nº 1/2026). Profissões e serviços completam a busca.">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block flex-1">
            <span className="sr-only">Filtrar especialidades</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
            <Input className="pl-10" placeholder="Filtrar por nome ou termo popular (ex.: dentista, coração)" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {(['todas', ...KINDS] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
                className={cn('h-8 rounded-full border px-3 text-[13px] font-medium', kind === k ? 'border-baby-500 bg-baby-300/60' : 'border-line bg-white hover:bg-baby-50')}
              >
                {k === 'todas' ? 'Todas' : SPECIALTY_KIND_LABEL[k]}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-3 text-xs text-navy-400" role="status">{list.length} itens</p>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {list.map((s) => (
            <li key={s.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold leading-snug">{s.name}</h3>
                <span className="shrink-0 text-[11px] font-medium uppercase tracking-wide text-navy-400">{SPECIALTY_KIND_LABEL[s.kind]}</span>
              </div>
              {s.description ? <p className="mt-1.5 text-sm leading-relaxed text-navy-500">{s.description}</p> : null}
              {s.kind === 'area_atuacao' ? <p className="mt-1.5 text-xs text-navy-400">Área de atuação: exige especialidade de base e RQE próprio.</p> : null}
              <Link to={`/buscar?o=s:${s.slug}`} className="mt-3 inline-block text-sm font-medium text-navy-600 hover:text-navy-900">
                Encontrar atendimento →
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  )
}
