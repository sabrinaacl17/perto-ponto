// Consultas públicas (React Query). Sempre filtram o que é publicável, mesmo
// quando a pessoa logada é da equipe — o site público mostra o mesmo para todos.
import { useQuery } from '@tanstack/react-query'
import type { Filter } from '@/db/contract'
import type { WhatQuery } from '@/domain/search'
import type {
  Advertisement, Campaign, Coupon, EstablishmentCard, ProfessionalCard, PublicStats,
} from '@/domain/types'
import { useGateway } from './context'

const PUBLIC_PROF: Filter[] = [
  { col: 'is_published', op: 'is', value: true },
  { col: 'verification_status', op: 'eq', value: 'validado' },
]
const PUBLIC_EST: Filter[] = [{ col: 'is_published', op: 'is', value: true }]

export function usePublicStats() {
  const gw = useGateway()
  return useQuery({ queryKey: ['stats'], queryFn: () => gw.rpc<PublicStats>('pp_public_stats'), staleTime: 60_000 })
}

export function useProfessionals(what: WhatQuery | null, enabled = true) {
  const gw = useGateway()
  const ids = what?.specialtyIds ?? []
  return useQuery({
    queryKey: ['professionals', ids],
    enabled: enabled && (!what || ids.length > 0),
    queryFn: async () => {
      const filters: Filter[] = [...PUBLIC_PROF]
      if (what) filters.push({ col: 'public_specialty_ids', op: 'ov', value: ids })
      return (await gw.select<ProfessionalCard>('v_professional_cards', { filters, order: [{ col: 'full_name' }] })).rows
    },
  })
}

export function useEstablishments(what: WhatQuery | null, enabled = true) {
  const gw = useGateway()
  const ids = what?.specialtyIds ?? []
  const cats = what?.categories ?? []
  return useQuery({
    queryKey: ['establishments', ids, cats],
    enabled,
    queryFn: async () => {
      if (!what) {
        return (await gw.select<EstablishmentCard>('v_establishment_cards', { filters: PUBLIC_EST, order: [{ col: 'name' }] })).rows
      }
      const [bySpec, byCat] = await Promise.all([
        ids.length
          ? gw.select<EstablishmentCard>('v_establishment_cards', { filters: [...PUBLIC_EST, { col: 'specialty_ids', op: 'ov', value: ids }] })
          : Promise.resolve({ rows: [] as EstablishmentCard[] }),
        cats.length
          ? gw.select<EstablishmentCard>('v_establishment_cards', { filters: [...PUBLIC_EST, { col: 'category', op: 'in', value: cats }] })
          : Promise.resolve({ rows: [] as EstablishmentCard[] }),
      ])
      const map = new Map<string, EstablishmentCard>()
      for (const e of [...bySpec.rows, ...byCat.rows]) map.set(e.id, e)
      return [...map.values()]
    },
  })
}

/** Contagem de estabelecimentos por município e categoria (para estados vazios honestos). */
export function useEstablishmentsIn(municipalityId: number | undefined) {
  const gw = useGateway()
  return useQuery({
    queryKey: ['establishments-in', municipalityId],
    enabled: municipalityId != null,
    queryFn: async () =>
      (
        await gw.select<Pick<EstablishmentCard, 'id' | 'category' | 'data_origin'>>('v_establishment_cards', {
          columns: ['id', 'category', 'data_origin'],
          filters: [...PUBLIC_EST, { col: 'municipality_id', op: 'eq', value: municipalityId as number }],
        })
      ).rows,
  })
}

export interface EstablishmentOption {
  id: string
  name: string
  municipality_id: number
  type_name: string
  address_street: string | null
  data_origin: EstablishmentCard['data_origin']
}

/** Estabelecimentos publicados nos municípios informados (para vincular cadastros). */
export function useEstablishmentOptions(municipalityIds: number[]) {
  const gw = useGateway()
  const ids = [...municipalityIds].sort((a, b) => a - b)
  return useQuery({
    queryKey: ['establishment-options', ids],
    enabled: ids.length > 0,
    queryFn: async () =>
      (
        await gw.select<EstablishmentOption>('v_establishment_cards', {
          columns: ['id', 'name', 'municipality_id', 'type_name', 'address_street', 'data_origin'],
          filters: [...PUBLIC_EST, { col: 'municipality_id', op: 'in', value: ids }],
          order: [{ col: 'name' }],
        })
      ).rows,
    staleTime: 5 * 60_000,
  })
}

export function useProfessional(id: string | undefined) {
  const gw = useGateway()
  return useQuery({
    queryKey: ['professional', id],
    enabled: Boolean(id),
    queryFn: async () =>
      (await gw.select<ProfessionalCard>('v_professional_cards', { filters: [...PUBLIC_PROF, { col: 'id', op: 'eq', value: id as string }] })).rows[0] ?? null,
  })
}

export function useEstablishment(id: string | undefined) {
  const gw = useGateway()
  return useQuery({
    queryKey: ['establishment', id],
    enabled: Boolean(id),
    queryFn: async () =>
      (await gw.select<EstablishmentCard>('v_establishment_cards', { filters: [...PUBLIC_EST, { col: 'id', op: 'eq', value: id as string }] })).rows[0] ?? null,
  })
}

export function useEstablishmentProfessionals(establishmentId: string | undefined) {
  const gw = useGateway()
  return useQuery({
    queryKey: ['establishment-professionals', establishmentId],
    enabled: Boolean(establishmentId),
    queryFn: async () => {
      const links = await gw.select<{ professional_id: string }>('professional_establishments', {
        columns: ['professional_id'],
        filters: [{ col: 'establishment_id', op: 'eq', value: establishmentId as string }],
      })
      const ids = links.rows.map((r) => r.professional_id)
      if (!ids.length) return []
      return (await gw.select<ProfessionalCard>('v_professional_cards', { filters: [...PUBLIC_PROF, { col: 'id', op: 'in', value: ids }], order: [{ col: 'full_name' }] })).rows
    },
  })
}

export interface CampaignWithCoupons extends Campaign {
  coupons: Coupon[]
  establishment: { id: string; name: string; municipality_id: number } | null
  professional: { id: string; full_name: string; display_name: string | null } | null
}

export function useCampaigns() {
  const gw = useGateway()
  return useQuery({
    queryKey: ['campaigns'],
    queryFn: async (): Promise<CampaignWithCoupons[]> => {
      const today = new Date().toISOString().slice(0, 10)
      const [c, k] = await Promise.all([
        gw.select<Campaign>('campaigns', {
          filters: [{ col: 'status', op: 'eq', value: 'ativa' }, { col: 'starts_at', op: 'lte', value: today }, { col: 'ends_at', op: 'gte', value: today }],
          order: [{ col: 'ends_at' }],
        }),
        gw.select<Coupon>('coupons', {
          filters: [{ col: 'is_active', op: 'is', value: true }, { col: 'valid_from', op: 'lte', value: today }, { col: 'valid_until', op: 'gte', value: today }],
        }),
      ])
      const estIds = [...new Set(c.rows.map((x) => x.establishment_id).filter(Boolean))] as string[]
      const profIds = [...new Set(c.rows.map((x) => x.professional_id).filter(Boolean))] as string[]
      const [ests, profs] = await Promise.all([
        estIds.length
          ? gw.select<{ id: string; name: string; municipality_id: number }>('v_establishment_cards', {
              columns: ['id', 'name', 'municipality_id'],
              filters: [...PUBLIC_EST, { col: 'id', op: 'in', value: estIds }],
            })
          : Promise.resolve({ rows: [] }),
        profIds.length
          ? gw.select<{ id: string; full_name: string; display_name: string | null }>('v_professional_cards', {
              columns: ['id', 'full_name', 'display_name'],
              filters: [...PUBLIC_PROF, { col: 'id', op: 'in', value: profIds }],
            })
          : Promise.resolve({ rows: [] }),
      ])
      return c.rows.map((x) => ({
        ...x,
        coupons: k.rows.filter((y) => y.campaign_id === x.id),
        establishment: ests.rows.find((e) => e.id === x.establishment_id) ?? null,
        professional: profs.rows.find((p) => p.id === x.professional_id) ?? null,
      }))
    },
    staleTime: 60_000,
  })
}

export function useAds(placement: Advertisement['placement']) {
  const gw = useGateway()
  return useQuery({
    queryKey: ['ads', placement],
    queryFn: async () => {
      const today = new Date().toISOString().slice(0, 10)
      return (
        await gw.select<Advertisement>('advertisements', {
          filters: [
            { col: 'placement', op: 'eq', value: placement },
            { col: 'is_active', op: 'is', value: true },
            { col: 'starts_at', op: 'lte', value: today },
            { col: 'ends_at', op: 'gte', value: today },
          ],
        })
      ).rows
    },
    staleTime: 60_000,
  })
}

export interface MapEstablishment {
  id: string
  name: string
  lat: number | null
  lng: number | null
  municipality_id: number
  category: EstablishmentCard['category']
  type_name: string
  data_origin: EstablishmentCard['data_origin']
  coord_source: string | null
  address_street: string | null
  address_number: string | null
  address_district: string | null
  specialty_ids: number[]
  modalities: string[]
}

export function useMapEstablishments() {
  const gw = useGateway()
  return useQuery({
    queryKey: ['map-establishments'],
    queryFn: async () =>
      (
        await gw.select<MapEstablishment>('v_establishment_cards', {
          columns: ['id', 'name', 'lat', 'lng', 'municipality_id', 'category', 'type_name', 'data_origin', 'coord_source', 'address_street', 'address_number', 'address_district', 'specialty_ids', 'modalities'],
          filters: PUBLIC_EST,
        })
      ).rows,
    staleTime: 5 * 60_000,
  })
}
