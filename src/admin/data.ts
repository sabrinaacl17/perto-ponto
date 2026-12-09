// Consultas do painel: leem tudo o que a equipe pode ver (inclusive não publicado).
import { useQuery } from '@tanstack/react-query'
import { useGateway } from '@/data/context'
import type { AuditLog, EstablishmentCard, ProfessionalCard, VerificationRecord } from '@/domain/types'

export function useAdminProfessional(id: string | undefined) {
  const gw = useGateway()
  return useQuery({
    queryKey: ['admin', 'professional', id],
    enabled: Boolean(id),
    queryFn: async () =>
      (await gw.select<ProfessionalCard>('v_professional_cards', { filters: [{ col: 'id', op: 'eq', value: id as string }] })).rows[0] ?? null,
  })
}

export function useAdminEstablishment(id: string | undefined) {
  const gw = useGateway()
  return useQuery({
    queryKey: ['admin', 'establishment', id],
    enabled: Boolean(id),
    queryFn: async () =>
      (await gw.select<EstablishmentCard>('v_establishment_cards', { filters: [{ col: 'id', op: 'eq', value: id as string }] })).rows[0] ?? null,
  })
}

/** Municípios declarados (sem os inferidos pela agenda/vínculos). */
export function useDeclaredMunicipalities(professionalId: string | undefined) {
  const gw = useGateway()
  return useQuery({
    queryKey: ['admin', 'declared-municipalities', professionalId],
    enabled: Boolean(professionalId),
    queryFn: async () =>
      (
        await gw.select<{ municipality_id: number }>('professional_municipalities', {
          columns: ['municipality_id'],
          filters: [{ col: 'professional_id', op: 'eq', value: professionalId as string }],
        })
      ).rows.map((r) => r.municipality_id),
  })
}

export function useVerificationRecords(entityIds: string[]) {
  const gw = useGateway()
  const ids = [...entityIds].sort()
  return useQuery({
    queryKey: ['admin', 'verification', ids],
    enabled: ids.length > 0,
    queryFn: async () =>
      (
        await gw.select<VerificationRecord>('verification_records', {
          filters: [{ col: 'entity_id', op: 'in', value: ids }],
          order: [{ col: 'checked_at', asc: false }],
          limit: 100,
        })
      ).rows,
  })
}

export function useAuditFor(entityType: string, entityId: string | undefined) {
  const gw = useGateway()
  return useQuery({
    queryKey: ['admin', 'audit-for', entityType, entityId],
    enabled: Boolean(entityId),
    queryFn: async () =>
      (
        await gw.select<AuditLog>('audit_logs', {
          filters: [{ col: 'entity_type', op: 'eq', value: entityType }, { col: 'entity_id', op: 'eq', value: entityId as string }],
          order: [{ col: 'occurred_at', asc: false }],
          limit: 30,
        })
      ).rows,
  })
}

export function useStaffNames() {
  const gw = useGateway()
  return useQuery({
    queryKey: ['admin', 'staff-names'],
    queryFn: async () => {
      const rows = (await gw.select<{ id: string; full_name: string }>('profiles', { columns: ['id', 'full_name'] })).rows
      return new Map(rows.map((r) => [r.id, r.full_name]))
    },
    staleTime: 5 * 60_000,
  })
}

/** Campos alterados entre dois registros (para o histórico). */
export function diffKeys(a: Record<string, unknown> | null, b: Record<string, unknown> | null): string[] {
  const keys = new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])
  const out: string[] = []
  for (const k of keys) {
    if (k === 'updated_at') continue
    if (JSON.stringify(a?.[k] ?? null) !== JSON.stringify(b?.[k] ?? null)) out.push(k)
  }
  return out
}
