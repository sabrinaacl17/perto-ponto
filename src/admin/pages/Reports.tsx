// Relatórios em CSV (abrem no Excel/LibreOffice). Gerados no navegador:
// nenhum dado sai para serviços externos.
import { useState } from 'react'
import { Download, FileSpreadsheet } from 'lucide-react'
import { useGateway, useReferenceData } from '@/data/context'
import type { ChangeRequest, EstablishmentCard, Indicators, ProfessionalCard } from '@/domain/types'
import {
  CATEGORY_LABEL, ESTABLISHMENT_CATEGORY_LABEL, ORIGIN_LABEL, REQUEST_TYPE_LABEL, SCHEDULE_STATUS_LABEL, VERIFICATION_LABEL, councilLine,
} from '@/domain/labels'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Form'
import { useToast } from '@/components/ui/Toast'
import { downloadCsv, type CsvValue } from '@/lib/csv'
import { WEEKDAYS, formatDateTime } from '@/lib/format'
import { AdminHeader } from '../ui'

interface Report {
  id: string
  title: string
  description: string
  run: (includeDemo: boolean) => Promise<{ headers: string[]; rows: CsvValue[][] }>
}

export function Reports() {
  const gw = useGateway()
  const ref = useReferenceData()
  const toast = useToast()
  const [includeDemo, setIncludeDemo] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const mun = (id: number | null | undefined) => (id ? ref.municipalityById.get(id)?.name ?? '' : '')
  const region = (id: number) => ref.regionById.get(ref.municipalityById.get(id)?.health_region_id ?? 0)?.name ?? ''

  const reports: Report[] = [
    {
      id: 'municipios',
      title: 'Indicadores por município',
      description: 'População, estabelecimentos por tipo, profissionais e taxa por 10 mil habitantes nos 52 municípios.',
      run: async (demo) => {
        const ind = await gw.rpc<Indicators>('pp_indicators', { p_include_demo: demo })
        return {
          headers: ['codigo_ibge', 'municipio', 'regiao_saude', 'populacao', 'estabelecimentos', 'hospitais', 'clinicas', 'laboratorios', 'imagem', 'unidades_basicas', 'profissionais', 'medicos', 'profissionais_por_10mil'],
          rows: ind.by_municipality.map((m) => [m.id, m.name, region(m.id), m.population, m.establishments, m.hospitals, m.clinics, m.laboratories, m.imaging, m.primary_care, m.professionals, m.doctors, m.per_10k]),
        }
      },
    },
    {
      id: 'vazios',
      title: 'Vazios assistenciais',
      description: 'Municípios sem profissional publicado em cada especialidade da grade, com o município mais próximo que tem cobertura (linha reta).',
      run: async (demo) => {
        const ind = await gw.rpc<Indicators>('pp_indicators', { p_include_demo: demo })
        return {
          headers: ['especialidade', 'municipio_sem_cobertura', 'regiao_saude', 'populacao', 'municipio_mais_proximo_com_cobertura', 'distancia_linha_reta_km'],
          rows: ind.gaps.flatMap((g) => g.uncovered.map((u) => [g.name, u.name, region(u.municipality_id), u.population, u.nearest_name, u.nearest_km])),
        }
      },
    },
    {
      id: 'profissionais',
      title: 'Profissionais',
      description: 'Cadastro completo com situação de validação, especialidades (com indicação de RQE) e municípios de atuação.',
      run: async (demo) => {
        const res = await gw.select<ProfessionalCard>('v_professional_cards', {
          filters: demo ? [] : [{ col: 'data_origin', op: 'neq', value: 'demonstrativo' }],
          order: [{ col: 'full_name' }],
        })
        return {
          headers: ['id', 'nome', 'profissao', 'registro', 'situacao', 'publicado', 'origem', 'especialidades', 'especialidades_publicas', 'municipios', 'estabelecimentos', 'plano', 'atualizado_em'],
          rows: res.rows.map((p) => [
            p.id, p.full_name, CATEGORY_LABEL[p.category], councilLine(p), VERIFICATION_LABEL[p.verification_status], p.is_published ? 'sim' : 'não',
            ORIGIN_LABEL[p.data_origin], p.specialties.map((s) => `${s.name}${s.rqe_number ? ` (RQE ${s.rqe_number})` : ''}`).join('; '),
            p.specialties.filter((s) => s.is_public).map((s) => s.name).join('; '), p.municipality_ids.map(mun).join('; '),
            p.establishments.map((e) => e.name).join('; '), p.plan, formatDateTime(p.updated_at),
          ]),
        }
      },
    },
    {
      id: 'estabelecimentos',
      title: 'Estabelecimentos',
      description: 'Todos os estabelecimentos com CNES, CNPJ, tipo, endereço, coordenadas e origem dos dados.',
      run: async (demo) => {
        const res = await gw.select<EstablishmentCard>('v_establishment_cards', {
          filters: demo ? [] : [{ col: 'data_origin', op: 'neq', value: 'demonstrativo' }],
          order: [{ col: 'municipality_id' }, { col: 'name' }],
        })
        return {
          headers: ['id', 'nome', 'razao_social', 'cnes', 'cnpj', 'tipo', 'categoria', 'municipio', 'regiao_saude', 'endereco', 'bairro', 'cep', 'latitude', 'longitude', 'origem_coordenada', 'telefone', 'situacao', 'publicado', 'origem', 'atualizado_cnes'],
          rows: res.rows.map((e) => [
            e.id, e.name, e.legal_name, e.cnes_code, e.cnpj, e.type_name, ESTABLISHMENT_CATEGORY_LABEL[e.category], mun(e.municipality_id), region(e.municipality_id),
            [e.address_street, e.address_number].filter(Boolean).join(', '), e.address_district, e.postal_code, e.lat, e.lng, e.coord_source, e.phone,
            VERIFICATION_LABEL[e.verification_status], e.is_published ? 'sim' : 'não', ORIGIN_LABEL[e.data_origin], e.source_updated_at,
          ]),
        }
      },
    },
    {
      id: 'agendas',
      title: 'Agenda territorial',
      description: 'Dias e locais informados por profissional, com situação de confirmação. Não representa vagas.',
      run: async (demo) => {
        const res = await gw.select<ProfessionalCard>('v_professional_cards', {
          columns: ['id', 'full_name', 'display_name', 'data_origin', 'schedules', 'establishments'],
          filters: demo ? [] : [{ col: 'data_origin', op: 'neq', value: 'demonstrativo' }],
          order: [{ col: 'full_name' }],
        })
        return {
          headers: ['profissional', 'dia', 'municipio', 'local', 'inicio', 'fim', 'frequencia', 'situacao', 'confirmada_em', 'vagas_confirmadas_ate'],
          rows: res.rows.flatMap((p) =>
            p.schedules.map((s) => [
              p.display_name || p.full_name, WEEKDAYS[s.weekday], mun(s.municipality_id), p.establishments.find((e) => e.id === s.establishment_id)?.name ?? '',
              s.start_time?.slice(0, 5), s.end_time?.slice(0, 5), s.frequency, SCHEDULE_STATUS_LABEL[s.status], s.confirmed_at, s.slots_confirmed_until,
            ]),
          ),
        }
      },
    },
    {
      id: 'solicitacoes',
      title: 'Solicitações',
      description: 'Fila de cadastros e pedidos com tempo de análise. Sem o conteúdo das mensagens.',
      run: async () => {
        const res = await gw.select<ChangeRequest>('change_requests', { order: [{ col: 'created_at', asc: false }] })
        return {
          headers: ['id', 'tipo', 'situacao', 'recebida_em', 'analisada_em', 'horas_ate_analise'],
          rows: res.rows.map((r) => [
            r.id, REQUEST_TYPE_LABEL[r.request_type], r.status, r.created_at, r.reviewed_at,
            r.reviewed_at ? Math.round((new Date(r.reviewed_at).getTime() - new Date(r.created_at).getTime()) / 36e5) : null,
          ]),
        }
      },
    },
  ]

  const run = async (r: Report) => {
    setBusy(r.id)
    try {
      const { headers, rows } = await r.run(includeDemo)
      downloadCsv(`perto-ponto-${r.id}-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
      toast({ tone: 'success', title: `${r.title}: ${rows.length.toLocaleString('pt-BR')} linhas exportadas` })
    } catch (e) {
      toast({ tone: 'error', title: 'Falha ao gerar relatório', body: e instanceof Error ? e.message : String(e) })
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <AdminHeader
        title="Relatórios"
        description="Arquivos CSV (separador ponto e vírgula, UTF-8) gerados no próprio navegador. Contêm dados de profissionais: compartilhe apenas com quem precisa (LGPD)."
      />
      <div className="mb-4 rounded-2xl border border-line bg-white p-3">
        <Checkbox label="Incluir dados demonstrativos" checked={includeDemo} onChange={(e) => setIncludeDemo(e.target.checked)} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {reports.map((r) => (
          <article key={r.id} className="flex flex-col rounded-2xl border border-line bg-white p-5">
            <FileSpreadsheet className="size-6 text-navy-400" aria-hidden />
            <h2 className="mt-3 text-[15px] font-semibold">{r.title}</h2>
            <p className="mt-1 flex-1 text-sm leading-relaxed text-navy-500">{r.description}</p>
            <Button className="mt-4 self-start" variant="outline" icon={<Download className="size-4" />} loading={busy === r.id} onClick={() => run(r)}>
              Baixar CSV
            </Button>
          </article>
        ))}
      </div>
    </div>
  )
}
