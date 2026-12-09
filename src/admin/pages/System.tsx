import { useState } from 'react'
import { Navigate } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Database, RotateCcw, Trash2 } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import { useData, useGateway } from '@/data/context'
import type { PublicStats } from '@/domain/types'
import { Notice } from '@/components/ui/Feedback'
import { formatNumber } from '@/lib/format'
import { OFFLINE } from '@/lib/external'
import { AdminHeader, ConfirmButton, KV, useAdminAction } from '../ui'

const INTEGRATIONS: [string, string, string][] = [
  ['IBGE — Localidades e malhas', 'Importado', 'Municípios, distritos e limites municipais (scripts/data, executado offline).'],
  ['IBGE — Censo 2022', 'Importado', 'População por município (tabela 4709).'],
  ['DATASUS — Base territorial', 'Importado', 'Regiões de saúde e coordenadas das sedes.'],
  ['CNES — dados abertos', 'Importado', 'Estabelecimentos ativos (npm run data:cnes). Atualização manual, sem raspagem.'],
  ['CFM — busca de médicos', 'Conferência manual', 'O portal não oferece API aberta: a equipe consulta e registra o resultado no painel.'],
  ['SES-RO', 'Preparado', 'Estrutura de regiões e agendas pronta para receber dados oficiais quando houver acordo de compartilhamento.'],
  ['OpenStreetMap / Nominatim / OSRM', 'Sob demanda', 'Mapa base, localização de endereço e distância por estrada — só quando a pessoa clica.'],
]

export function SystemPage() {
  const { user } = useAuth()
  const { backend, boot } = useData()
  const gw = useGateway()
  const stats = useQuery({ queryKey: ['stats'], queryFn: () => gw.rpc<PublicStats>('pp_public_stats') })
  const [purged, setPurged] = useState<Record<string, number> | null>(null)
  const purge = useAdminAction(async () => {
    const r = await gw.rpc<Record<string, number>>('pp_purge_demo_data')
    setPurged(r)
    return r
  }, 'Dados demonstrativos removidos')

  if (user?.role !== 'admin') return <Navigate to="/admin" replace />

  return (
    <div>
      <AdminHeader title="Sistema" description="Ambiente, integrações e manutenção dos dados." />
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="mb-3 flex items-center gap-2 text-[15px] font-semibold"><Database className="size-4 text-navy-400" /> Ambiente</h2>
          <KV items={[
            ['Banco de dados', backend.mode === 'local' ? 'Local no navegador (PGlite)' : 'Supabase (PostgreSQL)'],
            ['Persistência', backend.mode === 'local' ? (boot.persistent ? 'IndexedDB deste navegador' : 'Somente memória (dados somem ao fechar)') : 'Servidor'],
            ['Serviços externos', OFFLINE ? 'Desativados (modo offline)' : 'Somente sob clique (mapa, endereço, rota)'],
            ['Municípios', formatNumber(stats.data?.municipalities)],
            ['Estabelecimentos publicados', formatNumber(stats.data?.establishments)],
            ['Profissionais publicados', `${formatNumber(stats.data?.professionals)} (${formatNumber(stats.data?.demo_professionals)} demonstrativos)`],
          ]} />
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="mb-1 text-[15px] font-semibold">Dados demonstrativos</h2>
          <p className="mb-4 text-sm leading-relaxed text-navy-500">
            Profissionais, clínicas, campanhas e anúncios fictícios usados para demonstrar o sistema. Remova antes de divulgar a plataforma ao público.
            Território e estabelecimentos do CNES não são afetados.
          </p>
          <ConfirmButton
            label="Remover dados demonstrativos"
            icon={<Trash2 className="size-4" />}
            title="Remover todos os dados demonstrativos?"
            body="Apaga profissionais, estabelecimentos, campanhas, cupons e anúncios marcados como demonstrativos, com as solicitações ligadas a eles. Não pode ser desfeito pelo painel."
            confirmLabel="Remover"
            onConfirm={() => purge.mutateAsync(undefined)}
          />
          {purged ? (
            <p className="mt-3 text-sm text-navy-600">
              Removidos: {Object.entries(purged).map(([k, v]) => `${formatNumber(Number(v))} ${k}`).join(', ')}.
            </p>
          ) : null}
        </section>

        {backend.mode === 'local' ? <ResetLocal /> : null}

        <section className="rounded-2xl border border-line bg-white p-5 lg:col-span-2">
          <h2 className="mb-3 text-[15px] font-semibold">Fontes e integrações</h2>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[560px] text-left text-[13px]">
              <thead className="bg-baby-50 text-xs text-navy-500"><tr><th className="px-3 py-2 font-medium">Fonte</th><th className="px-3 py-2 font-medium">Situação</th><th className="px-3 py-2 font-medium">Como funciona</th></tr></thead>
              <tbody className="divide-y divide-line">
                {INTEGRATIONS.map(([a, b, c]) => (
                  <tr key={a}><td className="px-3 py-2 font-medium">{a}</td><td className="px-3 py-2">{b}</td><td className="px-3 py-2 text-navy-600">{c}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}

function ResetLocal() {
  const { signOut } = useAuth()
  const [error, setError] = useState<string | null>(null)
  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <h2 className="mb-1 text-[15px] font-semibold">Recriar banco local</h2>
      <p className="mb-4 text-sm leading-relaxed text-navy-500">
        Apaga tudo o que foi feito neste navegador (cadastros, contas da equipe, solicitações e histórico) e recarrega os dados oficiais e demonstrativos.
      </p>
      <ConfirmButton
        label="Recriar banco local"
        icon={<RotateCcw className="size-4" />}
        title="Recriar o banco deste navegador?"
        body="Todas as contas, cadastros e solicitações locais serão apagados. Você precisará criar a conta administrativa de novo."
        confirmLabel="Apagar e recriar"
        onConfirm={async () => {
          try {
            const { resetLocalDb } = await import('@/db/local')
            await resetLocalDb()
            await signOut()
            window.location.assign('/admin')
          } catch (e) {
            setError(e instanceof Error ? e.message : String(e))
          }
        }}
      />
      {error ? <Notice tone="error" className="mt-3">{error}</Notice> : null}
    </section>
  )
}
