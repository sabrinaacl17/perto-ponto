import { useMemo, type CSSProperties } from 'react'
import { useNavigate } from 'react-router'
import { ArrowRight, Info } from 'lucide-react'
import { Sheet } from '@/components/ui/Sheet'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { AnatomyIcon } from '@/components/anatomy/AnatomyIcon'
import { TerritorialSearch } from './TerritorialSearch'
import { useReferenceData } from '@/data/context'
import { useCurrentPlace } from '@/data/placeStore'
import { useEstablishments, useProfessionals } from '@/data/queries'
import type { AnatomicalItem } from '@/domain/reference'
import { establishmentMatch, establishmentPresence, professionalMatches, professionalPresences, rankByProximity, whatFromKey } from '@/domain/search'
import { SPECIALTY_KIND_LABEL } from '@/domain/labels'
import { searchHref } from '@/domain/urls'
import { pluralize } from '@/lib/text'

/** Ao tocar um ícone: explica a área, como funciona e já mostra o que existe perto. */
export function SpecialtySheet({ item, onClose }: { item: AnatomicalItem | null; onClose: () => void }) {
  const ref = useReferenceData()
  const nav = useNavigate()
  const [place, setPlace] = useCurrentPlace()
  const what = useMemo(() => (item ? whatFromKey(ref, `g:${item.slug}`) : null), [ref, item])
  const profs = useProfessionals(what, Boolean(item))
  const ests = useEstablishments(what, Boolean(item))

  const preview = useMemo(() => {
    if (!place || !what || !profs.data || !ests.data) return null
    const p = rankByProximity(profs.data.filter((x) => professionalMatches(x, what)), (x) => professionalPresences(x, ref), place, ref)
    const e = rankByProximity(ests.data.filter((x) => establishmentMatch(x, what)), (x) => establishmentPresence(x, ref), place, ref)
    return { p, e }
  }, [place, what, profs.data, ests.data, ref])

  const specialties = (item?.specialtyIds ?? []).map((id) => ref.specialtyById.get(id)).filter(Boolean)

  return (
    <Sheet
      open={Boolean(item)}
      onClose={onClose}
      title={
        item ? (
          <span className="flex items-center gap-3" style={{ '--pp-icon-fill': 'rgb(169 210 245 / 0.95)' } as CSSProperties}>
            <span className="grid size-12 place-items-center rounded-xl bg-baby-200/70 text-navy-800">
              <AnatomyIcon name={item.icon_key} className="size-9" />
            </span>
            {item.label}
          </span>
        ) : null
      }
      footer={
        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <Button
            size="lg"
            className="flex-1"
            onClick={() => {
              if (!what) return
              onClose()
              nav(searchHref(place, what))
            }}
            icon={<ArrowRight className="size-4" />}
          >
            {place ? 'Ver resultados' : 'Ver em todo o estado'}
          </Button>
          <Button variant="ghost" size="lg" onClick={onClose}>
            Escolher outra área
          </Button>
        </div>
      }
    >
      {item ? (
        <div className="space-y-6">
          <p className="text-[15px] leading-relaxed text-navy-800">{item.description}</p>
          <div>
            <h3 className="text-sm font-semibold">Como funciona</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{item.how_it_works}</p>
          </div>
          {item.note ? (
            <p className="flex gap-2 rounded-xl bg-baby-100/70 p-3 text-[13px] leading-relaxed text-navy-700">
              <Info className="mt-0.5 size-4 shrink-0 text-navy-500" aria-hidden />
              {item.note}
            </p>
          ) : null}
          <div>
            <h3 className="text-sm font-semibold">O que vamos procurar</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {specialties.map((s) => (
                <Badge key={s!.id} tone="baby" title={SPECIALTY_KIND_LABEL[s!.kind]}>
                  {s!.name}
                </Badge>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-line p-4">
            <h3 className="text-sm font-semibold">Onde você está?</h3>
            <div className="mt-3">
              <TerritorialSearch value={place} onChange={setPlace} size="md" compact />
            </div>
            {place && preview ? (
              <p className="mt-3 text-sm leading-relaxed text-navy-700" role="status">
                {preview.p.local.length + preview.e.local.length > 0 ? (
                  <>
                    Em <strong>{place.label}</strong>: {pluralize(preview.p.local.length, 'profissional', 'profissionais')} e{' '}
                    {pluralize(preview.e.local.length, 'estabelecimento compatível', 'estabelecimentos compatíveis')}.
                  </>
                ) : (
                  <>
                    Nada cadastrado em <strong>{place.label}</strong> para esta área. Vamos mostrar o mais próximo
                    {preview.p.radiusKm ? ` (até ${preview.p.radiusKm} km em linha reta)` : ' no estado'}.
                  </>
                )}
              </p>
            ) : null}
          </div>
          <p className="text-xs leading-relaxed text-navy-400">
            O Perto Ponto ajuda a encontrar atendimento; não faz diagnóstico. Médicos aparecem como especialistas somente com RQE validado (Res. CFM 2.336/2023).
          </p>
        </div>
      ) : null}
    </Sheet>
  )
}
