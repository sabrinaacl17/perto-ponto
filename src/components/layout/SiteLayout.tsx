import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { Lock, Menu, Siren } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { Sheet } from '@/components/ui/Sheet'
import { cn } from '@/lib/cn'
import { useAuth, isStaff } from '@/auth/AuthContext'
import { useData } from '@/data/context'
import { introGate } from '@/intro/introGate'

const NAV = [
  { to: '/buscar', label: 'Buscar' },
  { to: '/mapa', label: 'Mapa' },
  { to: '/especialidades', label: 'Especialidades' },
  { to: '/cadastro', label: 'Para profissionais' },
  { to: '/sobre', label: 'Sobre' },
]

export function DemoBanner() {
  return (
    <div className="bg-navy-900 px-4 py-2 text-center text-[12.5px] leading-snug text-baby-200">
      <span className="font-medium text-white">Versão de demonstração.</span> Profissionais e clínicas marcados como{' '}
      <span className="rounded bg-baby-400/20 px-1.5 py-0.5 font-medium text-baby-300">Demonstrativo</span> são fictícios. Estabelecimentos do CNES são dados públicos ainda não validados pela equipe.{' '}
      <Link to="/sobre#dados" className="font-medium text-white underline decoration-baby-400/60 underline-offset-2 hover:decoration-white">
        Saiba mais
      </Link>
    </div>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  // a abertura animada leva a logo até aqui assim que o cabeçalho existe
  useLayoutEffect(() => introGate.setStatus('pronto'), [])
  const linkCls = ({ isActive }: { isActive: boolean }) =>
    cn('rounded-lg px-3 py-2 text-[14px] font-medium transition-colors', isActive ? 'bg-baby-100 text-navy-900' : 'text-navy-700 hover:bg-baby-100/70 hover:text-navy-900')
  return (
    <header className="sticky top-0 z-[500] border-b border-line/80 bg-white">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="shrink-0 rounded-lg" aria-label="Perto Ponto — página inicial">
          <Logo size="sm" brandTarget="header" />
        </Link>
        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Principal">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkCls}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/admin"
            className="hidden h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium text-navy-600 hover:bg-baby-100 sm:inline-flex"
          >
            <Lock className="size-3.5" aria-hidden />
            {isStaff(user) ? 'Painel' : 'Área restrita'}
          </Link>
          <button type="button" className="grid size-10 place-items-center rounded-lg text-navy-800 hover:bg-baby-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menu">
            <Menu className="size-5" />
          </button>
        </div>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Menu">
        <nav className="flex flex-col gap-1" aria-label="Menu móvel">
          <NavLink to="/" end className={linkCls}>Início</NavLink>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkCls}>
              {n.label}
            </NavLink>
          ))}
          <NavLink to="/admin" className={linkCls}>
            {isStaff(user) ? 'Painel administrativo' : 'Área restrita (equipe)'}
          </NavLink>
        </nav>
      </Sheet>
    </header>
  )
}

function Footer() {
  const { backend } = useData()
  return (
    <footer className="mt-auto bg-navy-900 text-baby-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo inverse size="md" />
          <p className="mt-4 text-sm leading-relaxed text-baby-200/85">A saúde mais perto de você. Inteligência territorial e acesso à saúde em Rondônia.</p>
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-white/5 p-3 text-[13px] leading-relaxed text-baby-100">
            <Siren className="mt-0.5 size-4 shrink-0 text-[#ffb4ab]" aria-hidden />
            <span>
              Em emergência, ligue <strong className="text-white">192</strong> (SAMU) ou <strong className="text-white">193</strong> (Bombeiros). O Perto Ponto não faz diagnóstico nem substitui avaliação profissional.
            </span>
          </p>
        </div>
        <FooterCol title="Encontrar" links={[['/buscar', 'Buscar atendimento'], ['/mapa', 'Mapa da saúde'], ['/especialidades', 'Especialidades']]} />
        <FooterCol title="Profissionais" links={[['/cadastro/profissional', 'Cadastrar profissional'], ['/cadastro/estabelecimento', 'Cadastrar estabelecimento'], ['/cadastro', 'Como funciona a validação']]} />
        <FooterCol title="Transparência" links={[['/sobre#dados', 'Fontes de dados'], ['/privacidade', 'Privacidade e LGPD'], ['/sobre#publicidade', 'Publicidade e CFM']]} />
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-baby-200/70 sm:px-6">
          <span>
            Território: IBGE e DATASUS · Estabelecimentos: CNES/DATASUS · Mapa: © colaboradores do OpenStreetMap
          </span>
          <span>{backend.mode === 'local' ? 'Banco local no navegador (modo demonstração)' : 'Conectado ao Supabase'}</span>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-baby-400">{title}</p>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map(([to, label]) => (
          <li key={to + label}>
            <Link to={to} className="text-baby-100 hover:text-white">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SiteLayout() {
  const loc = useLocation()
  useEffect(() => {
    if (!loc.hash) window.scrollTo({ top: 0 })
  }, [loc.pathname, loc.hash])
  const fullBleed = loc.pathname.startsWith('/mapa')
  return (
    <div className={cn('flex flex-col', fullBleed ? 'h-dvh overflow-hidden' : 'min-h-dvh')}>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[1000] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">
        Pular para o conteúdo
      </a>
      <DemoBanner />
      <Header />
      <main id="conteudo" className="flex min-h-0 flex-1 flex-col">
        <Outlet />
      </main>
      {fullBleed ? null : <Footer />}
    </div>
  )
}
