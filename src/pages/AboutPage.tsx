import { Link } from 'react-router'
import { Database, ExternalLink, Megaphone, MapPinned, Scale, Target } from 'lucide-react'
import { usePublicStats } from '@/data/queries'
import { formatNumber } from '@/lib/format'

const SOURCES: { name: string; what: string; date: string; url: string; license: string }[] = [
  {
    name: 'IBGE — API de Localidades',
    what: '52 municípios, 56 distritos e subdistritos de Rondônia, com códigos oficiais.',
    date: 'Consulta em 08/12/2026',
    url: 'https://servicodados.ibge.gov.br/api/docs/localidades',
    license: 'Dados públicos',
  },
  {
    name: 'IBGE — Malha municipal',
    what: 'Limites dos municípios, usados no mapa e para identificar o município a partir da localização.',
    date: 'Consulta em 08/12/2026',
    url: 'https://servicodados.ibge.gov.br/api/docs/malhas',
    license: 'Dados públicos',
  },
  {
    name: 'IBGE — Censo Demográfico 2022',
    what: 'População residente por município (tabela 4709), usada nos indicadores.',
    date: 'Censo 2022',
    url: 'https://sidra.ibge.gov.br/tabela/4709',
    license: 'Dados públicos',
  },
  {
    name: 'DATASUS — Base Territorial',
    what: 'Regiões e macrorregiões de saúde e coordenadas das sedes municipais.',
    date: 'Versão de junho/2026',
    url: 'https://datasus.saude.gov.br/territorio/',
    license: 'Dados públicos',
  },
  {
    name: 'Ministério da Saúde — CNES (dados abertos)',
    what: 'Estabelecimentos de saúde ativos em Rondônia: nome, tipo, endereço, telefone e coordenadas.',
    date: 'Consulta em 08/12/2026',
    url: 'https://apidadosabertos.saude.gov.br/',
    license: 'Dados públicos',
  },
  {
    name: 'OpenStreetMap',
    what: 'Coordenadas de 25 distritos e mapa de fundo. Distritos sem coordenada usam a sede do município, com aviso.',
    date: 'Consulta em 08/12/2026',
    url: 'https://www.openstreetmap.org/copyright',
    license: 'ODbL — © colaboradores do OpenStreetMap',
  },
  {
    name: 'CFM e CNRM/MEC',
    what: 'Lista de especialidades médicas e áreas de atuação reconhecidas (Resolução CFM nº 2.472/2026 — Portaria CME nº 1/2026, Listas A e B).',
    date: 'Resolução vigente',
    url: 'https://portal.cfm.org.br/',
    license: 'Norma pública',
  },
]

export function AboutPage() {
  const stats = usePublicStats()
  return (
    <div className="mx-auto w-full max-w-4xl space-y-14 px-4 pb-20 pt-10 sm:px-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-navy-400">Sobre o Perto Ponto</p>
        <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-[40px]">A saúde mais perto de você.</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-navy-500">
          Uma plataforma de inteligência territorial em saúde para Rondônia: mostra onde há atendimento, quem atende em cada município e em quais dias, para reduzir deslocamentos desnecessários.
        </p>
        {stats.data ? (
          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Municípios', stats.data.municipalities],
              ['Regiões de saúde', stats.data.health_regions],
              ['Estabelecimentos', stats.data.establishments],
              ['Profissionais', stats.data.professionals],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-line bg-white p-4">
                <dt className="text-xs text-navy-400">{k}</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">{formatNumber(v as number)}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {stats.data?.demo_professionals ? (
          <p className="mt-2 text-xs text-navy-400">Dos profissionais, {formatNumber(stats.data.demo_professionals)} são demonstrativos (fictícios) nesta versão.</p>
        ) : null}
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: MapPinned, t: 'Território primeiro', b: 'Município, distrito, região de saúde ou localização atual. Sem resultado no local, mostramos os mais próximos por distância.' },
          { icon: Target, t: 'Sem diagnóstico', b: 'Ajudamos a encontrar atendimento. Não indicamos tratamento nem substituímos a avaliação profissional.' },
          { icon: Scale, t: 'Transparência', b: 'Cada dado mostra sua origem. Agenda informada não é vaga. Demonstrativos são sempre identificados.' },
        ].map((x) => (
          <div key={x.t} className="rounded-2xl border border-line bg-white p-5">
            <x.icon className="size-6 text-navy-500" />
            <h2 className="mt-3 font-semibold">{x.t}</h2>
            <p className="mt-1 text-sm leading-relaxed text-navy-500">{x.b}</p>
          </div>
        ))}
      </section>

      <section id="dados" className="scroll-mt-24">
        <h2 className="flex items-center gap-2 text-2xl font-semibold"><Database className="size-6 text-navy-500" /> Fontes de dados</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-navy-500">Nenhum município, distrito ou coordenada foi inventado. Quando a fonte não traz um dado, o site diz isso.</p>
        <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-white">
          {SOURCES.map((s) => (
            <li key={s.name} className="grid gap-1 p-4 sm:grid-cols-[220px_1fr] sm:gap-4 sm:p-5">
              <div>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-800 hover:underline">
                  {s.name} <ExternalLink className="size-3" />
                </a>
                <p className="text-xs text-navy-400">{s.date} · {s.license}</p>
              </div>
              <p className="text-sm leading-relaxed text-navy-600">{s.what}</p>
            </li>
          ))}
        </ul>
        <div className="mt-5 space-y-2 text-sm leading-relaxed text-navy-500">
          <p><strong className="text-navy-800">O que o CNES aberto não informa:</strong> as especialidades atendidas em cada estabelecimento. Por isso, nas buscas, estabelecimentos do CNES aparecem como “tipo compatível” (ex.: laboratório para análises clínicas), nunca como oferta confirmada da especialidade.</p>
          <p><strong className="text-navy-800">Recorte da importação:</strong> entraram os estabelecimentos ativos, exceto consultórios isolados (cerca de 3,2 mil), que dependem de cadastro próprio para mostrar especialidade e agenda. Coordenadas fora do município informado foram descartadas.</p>
          <p><strong className="text-navy-800">Distâncias:</strong> calculadas em linha reta entre coordenadas. A distância por estrada só aparece quando você pede, como estimativa do OSRM, sem trânsito.</p>
        </div>
      </section>

      <section id="publicidade" className="scroll-mt-24">
        <h2 className="flex items-center gap-2 text-2xl font-semibold"><Megaphone className="size-6 text-navy-500" /> Publicidade e regras éticas</h2>
        <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-navy-600">
          <li>Anúncios e campanhas aparecem sempre com o selo <strong>Publicidade</strong> ou <strong>Patrocinado</strong>.</li>
          <li>A ordem dos resultados considera apenas a distância. Pagamento não altera posição, selo de validação nem conferência de registro.</li>
          <li>Não vendemos classificação de qualidade médica nem publicamos avaliações de pacientes.</li>
          <li>Médicos só aparecem como especialistas com RQE; no máximo duas especialidades; pós-graduação aparece como “NÃO ESPECIALISTA” (Resolução CFM nº 2.336/2023).</li>
          <li>Campanhas de saúde informam o responsável técnico e não prometem resultado.</li>
        </ul>
      </section>

      <section className="rounded-3xl bg-navy-900 p-6 text-white sm:p-8">
        <h2 className="text-xl font-semibold">Atende em Rondônia?</h2>
        <p className="mt-1 text-sm text-navy-200">Cadastre-se gratuitamente e apareça para quem está perto.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/cadastro" className="inline-flex h-11 items-center rounded-xl bg-baby-400 px-5 text-sm font-semibold text-navy-950 hover:bg-baby-300">Fazer cadastro</Link>
          <Link to="/privacidade" className="inline-flex h-11 items-center rounded-xl px-4 text-sm font-medium text-white ring-1 ring-white/25 hover:bg-white/10">Privacidade</Link>
        </div>
      </section>
    </div>
  )
}
