import { Link } from 'react-router'
import { ArrowRight, BadgeCheck, Building2, CalendarDays, Megaphone, ShieldCheck, Stethoscope } from 'lucide-react'

const STEPS = [
  { icon: Stethoscope, title: 'Você se cadastra', body: 'Registro no conselho, especialidades, locais e dias de atendimento. Leva cerca de 5 minutos.' },
  { icon: ShieldCheck, title: 'A equipe confere', body: 'Registro profissional e RQE (médicos) são conferidos nos portais oficiais antes da publicação.' },
  { icon: BadgeCheck, title: 'O perfil é publicado', body: 'Você passa a aparecer nas buscas por especialidade e município, ordenadas apenas por distância.' },
]

export function RegisterHub() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-navy-400">Para profissionais e estabelecimentos</p>
      <h1 className="mt-2 max-w-3xl text-3xl font-semibold leading-tight sm:text-[40px]">Seja encontrado por quem precisa de atendimento perto de você.</h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-navy-500">
        O Perto Ponto mostra onde e quando cada profissional atende em Rondônia, inclusive quem viaja entre municípios. O cadastro básico é gratuito.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Link to="/cadastro/profissional" className="group rounded-3xl border border-line bg-white p-6 shadow-soft transition-shadow hover:shadow-lift sm:p-8">
          <Stethoscope className="size-8 text-navy-600" />
          <h2 className="mt-4 text-xl font-semibold">Sou profissional de saúde</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-navy-500">Médicos, psicólogos, dentistas, fisioterapeutas, nutricionistas e demais profissões com conselho.</p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 group-hover:text-navy-900">Cadastrar profissional <ArrowRight className="size-4" /></span>
        </Link>
        <Link to="/cadastro/estabelecimento" className="group rounded-3xl border border-line bg-white p-6 shadow-soft transition-shadow hover:shadow-lift sm:p-8">
          <Building2 className="size-8 text-navy-600" />
          <h2 className="mt-4 text-xl font-semibold">Represento um estabelecimento</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-navy-500">Clínicas, consultórios, laboratórios, centros de imagem e hospitais. Confira antes se ele já está no mapa (dados do CNES).</p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 group-hover:text-navy-900">Cadastrar estabelecimento <ArrowRight className="size-4" /></span>
        </Link>
      </div>

      <section className="mt-14">
        <h2 className="text-xl font-semibold">Como funciona</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-8 place-items-center rounded-full bg-baby-200 text-sm font-semibold text-navy-800">{i + 1}</span>
                <s.icon className="size-5 text-navy-500" />
              </div>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-navy-500">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
          <h2 className="text-lg font-semibold">Perfil gratuito</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-600">
            <li className="flex gap-2"><BadgeCheck className="mt-0.5 size-4 shrink-0 text-navy-500" /> Nome, registro, especialidades com RQE e títulos</li>
            <li className="flex gap-2"><CalendarDays className="mt-0.5 size-4 shrink-0 text-navy-500" /> Agenda territorial: municípios, locais e dias</li>
            <li className="flex gap-2"><Stethoscope className="mt-0.5 size-4 shrink-0 text-navy-500" /> Telefone, WhatsApp, links e “Como chegar”</li>
          </ul>
        </div>
        <div className="rounded-3xl border border-baby-400 bg-baby-50 p-6 sm:p-8">
          <h2 className="text-lg font-semibold">Perfil ampliado <span className="ml-1 align-middle text-xs font-medium text-navy-400">em breve</span></h2>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-600">
            <li className="flex gap-2"><Megaphone className="mt-0.5 size-4 shrink-0 text-navy-500" /> Campanhas e cupons, sempre identificados como “Patrocinado”</li>
            <li className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-navy-500" /> Pagamento nunca altera a ordem dos resultados nem a validação</li>
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-navy-400">
            Nesta versão não há cobrança: o cadastro só registra o interesse. Toda publicidade segue a Resolução CFM nº 2.336/2023 e os códigos de ética de cada conselho.
          </p>
        </div>
      </section>
    </div>
  )
}
