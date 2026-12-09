import { useMemo } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Info, MapPin } from 'lucide-react'
import { TerritorialSearch } from '@/components/search/TerritorialSearch'
import { EstablishmentResult, ProfessionalResult } from '@/components/results/ResultCards'
import { Skeleton } from '@/components/ui/Feedback'
import { useReferenceData } from '@/data/context'
import { useCurrentPlace } from '@/data/placeStore'
import { useEstablishments, useProfessionals } from '@/data/queries'
import type { Guidance } from '@/domain/orientacao'
import {
  establishmentMatch, establishmentPresence, professionalMatches, professionalPresences, rankByProximity,
  whatFromKey, type Ranked, type WhatQuery,
} from '@/domain/search'
import { searchHref } from '@/domain/urls'
import type { EstablishmentCard, ProfessionalCard } from '@/domain/types'
import { pluralize } from '@/lib/text'

const MAX_PROFS = 2
const MAX_ESTS = 3

/**
 * "Onde você está?" e serviços próximos, depois da devolutiva do explorador (briefing, seção 12).
 * Mostra só o que está cadastrado, com origem e data; nunca afirma vaga, horário ou atendimento imediato.
 * Não aparece em emergências: nesses casos o SAMU 192 faz a regulação.
 */
export function NearbyServices({ item, mainKey }: { item: Guidance; mainKey: string }) {
  const ref = useReferenceData()
  const [place, setPlace] = useCurrentPlace()

  // Serviços (UBS e pronto atendimento) ou especialidades indicadas
  const what: WhatQuery | null = useMemo(() => {
    if (!item.services?.length) return whatFromKey(ref, mainKey)
    const parts = item.services.map((s) => whatFromKey(ref, `c:${s}`)).filter((w): w is WhatQuery => !!w)
    if (!parts.length) return null
    return { ...parts[0], label: 'Postos de saúde e pronto atendimento', categories: parts.flatMap((w) => w.categories) }
  }, [ref, item, mainKey])

  const profs = useProfessionals(what, Boolean(what) && !item.services?.length)
  const ests = useEstablishments(what, Boolean(what))

  const ranked = useMemo(() => {
    if (!place || !what || !ests.data || (!item.services?.length && !profs.data)) return null
    const p = item.services?.length
      ? null
      : rankByProximity((profs.data ?? []).filter((x) => professionalMatches(x, what)), (x) => professionalPresences(x, ref), place, ref)
    const e = rankByProximity(ests.data.filter((x) => establishmentMatch(x, what)), (x) => establishmentPresence(x, ref), place, ref)
    return { p, e }
  }, [place, what, profs.data, ests.data, ref, item.services])

  const loading = Boolean(place) && !ranked && (ests.isLoading || profs.isLoading)
  const top = <T,>(g: { local: Ranked<T>[]; nearby: Ranked<T>[] } | null, n: number) => (g ? [...g.local, ...g.nearby].slice(0, n) : [])
  const topProfs = top<ProfessionalCard>(ranked?.p ?? null, MAX_PROFS)
  const topEsts = top<EstablishmentCard>(ranked?.e ?? null, MAX_ESTS)
  const localCount = (ranked?.p?.local.length ?? 0) + (ranked?.e.local.length ?? 0)
  const expanded = Boolean(ranked && (ranked.e.expanded || ranked.p?.expanded))
  const radius = ranked?.e.radiusKm ?? ranked?.p?.radiusKm ?? null

  const lead = item.services?.length
    ? 'Postos de saúde (UBS) e unidades de pronto atendimento cadastrados perto do local escolhido.'
    : `Profissionais e estabelecimentos de ${what?.label ?? 'saúde'} cadastrados perto do local escolhido.`

  return (
    <section id="onde-atendimento" className="mt-6 scroll-mt-24 rounded-[24px] border border-white bg-white/90 p-5 shadow-soft backdrop-blur motion-safe:animate-slide-up sm:p-7">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-8">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-navy-500">Localização</p>
          <h3 className="mt-2 text-[22px] font-semibold leading-snug text-navy-900">
            Onde encontrar atendimento{place ? <> em {place.label}</> : null}
          </h3>
          <p className="mt-2 text-[14.5px] leading-relaxed text-navy-600">{lead}</p>

          <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.14em] text-navy-500">Onde você está?</p>
          <div className="mt-2">
            <TerritorialSearch value={place} onChange={setPlace} size="md" compact />
          </div>
          <p className="mt-2 text-[12.5px] leading-relaxed text-navy-400">
            Escolha o município ou o distrito, ou use a sua localização (só com a sua autorização). Você pode trocar o local quando quiser.
          </p>

          <p className="mt-5 flex gap-2 rounded-2xl bg-baby-100 p-3.5 text-[13px] leading-relaxed text-navy-700">
            <Info className="mt-0.5 size-4 shrink-0 text-navy-500" aria-hidden />
            <span>
              Endereço cadastrado não significa vaga nem atendimento imediato. O Perto Ponto não tem integração com agendas ou com a disponibilidade dos
              serviços: ligue antes de ir.
            </span>
          </p>
        </div>

        <div className="min-w-0" aria-live="polite">
          {!place ? (
            <div className="grid h-full min-h-40 place-items-center rounded-2xl border border-dashed border-baby-400 p-6 text-center text-[14px] text-navy-500">
              <span className="inline-flex flex-col items-center gap-2">
                <MapPin className="size-5 text-navy-400" aria-hidden />
                Escolha onde você está para ver o que existe perto.
              </span>
            </div>
          ) : loading ? (
            <div className="space-y-3">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </div>
          ) : ranked ? (
            <div className="space-y-3">
              <p className="text-[13.5px] leading-relaxed text-navy-700" role="status">
                {localCount > 0 ? (
                  <>
                    Em <strong>{place.label}</strong>:{' '}
                    {ranked.p ? <>{pluralize(ranked.p.local.length, 'profissional', 'profissionais')} e </> : null}
                    {pluralize(ranked.e.local.length, 'estabelecimento compatível', 'estabelecimentos compatíveis')}.
                  </>
                ) : (
                  <>
                    Não há cadastro compatível em <strong>{place.label}</strong>. Mostramos o mais próximo
                    {radius ? ` (até ${radius} km em linha reta)` : ' no estado'}. Isso não quer dizer que não exista atendimento no local.
                  </>
                )}
                {localCount > 0 && expanded ? ' Também mostramos opções próximas.' : null}
              </p>
              {topProfs.length + topEsts.length === 0 ? (
                <p className="rounded-2xl border border-line p-4 text-[14px] leading-relaxed text-navy-600">
                  Não encontramos cadastros compatíveis. Procure a Unidade Básica de Saúde (UBS) mais próxima, que é a porta de entrada do SUS.
                </p>
              ) : null}
              <ul className="space-y-3">
                {topProfs.map((r, i) => (
                  <li key={r.item.id} className="motion-safe:animate-slide-up" style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}>
                    <ProfessionalResult r={r} place={place} />
                  </li>
                ))}
                {topEsts.map((r, i) => (
                  <li key={r.item.id} className="motion-safe:animate-slide-up" style={{ animationDelay: `${(topProfs.length + i) * 60}ms`, animationFillMode: 'both' }}>
                    <EstablishmentResult r={r} place={place} matchedBy={what ? establishmentMatch(r.item, what) : null} />
                  </li>
                ))}
              </ul>
              {what ? (
                <Link
                  to={searchHref(place, what)}
                  className="inline-flex h-12 items-center gap-2 rounded-2xl bg-navy-900 px-5 text-[13.5px] font-semibold tracking-[0.06em] text-white hover:bg-navy-800"
                >
                  VER TODOS OS RESULTADOS <ArrowRight className="size-4" aria-hidden />
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
