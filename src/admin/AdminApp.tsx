// Painel administrativo (área restrita). Rotas internas em /admin/*.
import { lazy, Suspense, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router'
import {
  BarChart3, Building2, CalendarClock, ClipboardCheck, FileDown, History, LogOut, Megaphone, Menu,
  Settings, ShieldAlert, Stethoscope, Users,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Logo } from '@/components/brand/Logo'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Form'
import { Notice, Spinner } from '@/components/ui/Feedback'
import { Sheet } from '@/components/ui/Sheet'
import { useAuth, isStaff } from '@/auth/AuthContext'
import { useData, useGateway } from '@/data/context'
import { cn } from '@/lib/cn'

const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })))
const Requests = lazy(() => import('./pages/Requests').then((m) => ({ default: m.Requests })))
const Professionals = lazy(() => import('./pages/Professionals').then((m) => ({ default: m.Professionals })))
const ProfessionalAdmin = lazy(() => import('./pages/ProfessionalAdmin').then((m) => ({ default: m.ProfessionalAdmin })))
const Establishments = lazy(() => import('./pages/Establishments').then((m) => ({ default: m.Establishments })))
const EstablishmentAdmin = lazy(() => import('./pages/EstablishmentAdmin').then((m) => ({ default: m.EstablishmentAdmin })))
const Schedules = lazy(() => import('./pages/Schedules').then((m) => ({ default: m.Schedules })))
const Commerce = lazy(() => import('./pages/Commerce').then((m) => ({ default: m.Commerce })))
const Reports = lazy(() => import('./pages/Reports').then((m) => ({ default: m.Reports })))
const Audit = lazy(() => import('./pages/Audit').then((m) => ({ default: m.Audit })))
const Team = lazy(() => import('./pages/Team').then((m) => ({ default: m.Team })))
const SystemPage = lazy(() => import('./pages/System').then((m) => ({ default: m.SystemPage })))

export function AdminApp() {
  const { user, loading, needsSetup } = useAuth()
  useEffect(() => {
    document.title = 'Painel · Perto Ponto'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => {
      document.title = 'Perto Ponto · A saúde mais perto de você.'
      meta.remove()
    }
  }, [])

  if (loading) return <Centered><Spinner label="Verificando sessão…" /></Centered>
  if (!user) return needsSetup ? <SetupScreen /> : <LoginScreen />
  if (!isStaff(user)) return <NoAccess />
  return (
    <AdminLayout>
      <Suspense fallback={<div className="grid place-items-center py-24"><Spinner /></div>}>
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="solicitacoes" element={<Requests />} />
          <Route path="profissionais" element={<Professionals />} />
          <Route path="profissionais/:id" element={<ProfessionalAdmin />} />
          <Route path="estabelecimentos" element={<Establishments />} />
          <Route path="estabelecimentos/:id" element={<EstablishmentAdmin />} />
          <Route path="agendas" element={<Schedules />} />
          <Route path="campanhas" element={<Commerce />} />
          <Route path="relatorios" element={<Reports />} />
          <Route path="auditoria" element={<Audit />} />
          <Route path="equipe" element={<Team />} />
          <Route path="sistema" element={<SystemPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    </AdminLayout>
  )
}

function Centered({ children }: { children: ReactNode }) {
  return <div className="bg-hero grid min-h-dvh place-items-center px-4 py-10">{children}</div>
}

function AuthCard({ title, description, children }: { title: string; description: ReactNode; children: ReactNode }) {
  const { backend } = useData()
  return (
    <Centered>
      <div className="w-full max-w-md">
        <Link to="/" className="mx-auto mb-6 block w-fit" aria-label="Voltar ao site">
          <Logo card size="md" />
        </Link>
        <div className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <h1 className="text-xl font-semibold">{title}</h1>
          <div className="mt-1.5 text-sm leading-relaxed text-navy-400">{description}</div>
          <div className="mt-6">{children}</div>
        </div>
        {backend.mode === 'local' ? (
          <p className="mt-4 text-center text-xs leading-relaxed text-navy-400">
            Modo local: a conta fica guardada apenas neste navegador. Em produção, use o Supabase Auth (ver documentação de segurança).
          </p>
        ) : null}
      </div>
    </Centered>
  )
}

function LoginScreen() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await signIn(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }
  return (
    <AuthCard title="Área restrita" description="Acesso exclusivo da equipe de validação do Perto Ponto.">
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="E-mail">{(id) => <Input id={id} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />}</Field>
        <Field label="Senha">{(id) => <Input id={id} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />}</Field>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button type="submit" size="lg" disabled={busy || !email || !password}>{busy ? 'Entrando…' : 'Entrar'}</Button>
      </form>
    </AuthCard>
  )
}

function SetupScreen() {
  const { setupAdmin } = useAuth()
  const { backend } = useData()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  if (backend.mode !== 'local') {
    return (
      <AuthCard title="Configuração pendente" description="Nenhuma conta administrativa encontrada.">
        <Notice tone="info">Crie a primeira administradora pelo painel do Supabase (Authentication) e defina o papel “admin” na tabela profiles, como descrito no guia de implantação.</Notice>
      </AuthCard>
    )
  }
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirm) return setError('As senhas não conferem.')
    setBusy(true)
    setError(null)
    try {
      await setupAdmin({ fullName: form.fullName, email: form.email, password: form.password })
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }))
  return (
    <AuthCard
      title="Primeiro acesso"
      description="Crie a conta administrativa principal. Ela poderá validar cadastros e criar contas para o restante da equipe."
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Nome completo" required>{(id) => <Input id={id} autoComplete="name" value={form.fullName} onChange={set('fullName')} />}</Field>
        <Field label="E-mail" required>{(id) => <Input id={id} type="email" autoComplete="username" value={form.email} onChange={set('email')} />}</Field>
        <Field label="Senha" required hint="Mínimo de 10 caracteres, com letras e números.">
          {(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} />}
        </Field>
        <Field label="Confirme a senha" required>{(id) => <Input id={id} type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />}</Field>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button type="submit" size="lg" disabled={busy}>{busy ? 'Criando conta…' : 'Criar conta administrativa'}</Button>
      </form>
    </AuthCard>
  )
}

function NoAccess() {
  const { signOut } = useAuth()
  return (
    <AuthCard title="Sem permissão" description="Esta conta não tem acesso ao painel administrativo.">
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => void signOut()}>Sair</Button>
        <Link to="/" className="inline-flex h-10 items-center rounded-xl px-3 text-sm font-medium text-navy-700 hover:bg-baby-100">Voltar ao site</Link>
      </div>
    </AuthCard>
  )
}

function usePendingCount() {
  const gw = useGateway()
  return useQuery({
    queryKey: ['admin', 'pending-count'],
    queryFn: async () =>
      (await gw.select('change_requests', { columns: ['id'], filters: [{ col: 'status', op: 'eq', value: 'pendente' }], count: true, limit: 1 })).count ?? 0,
    refetchInterval: 60_000,
  })
}

const NAV: { to: string; label: string; icon: typeof BarChart3; end?: boolean; adminOnly?: boolean }[] = [
  { to: '/admin', label: 'Indicadores', icon: BarChart3, end: true },
  { to: '/admin/solicitacoes', label: 'Solicitações', icon: ClipboardCheck },
  { to: '/admin/profissionais', label: 'Profissionais', icon: Stethoscope },
  { to: '/admin/estabelecimentos', label: 'Estabelecimentos', icon: Building2 },
  { to: '/admin/agendas', label: 'Agendas', icon: CalendarClock },
  { to: '/admin/campanhas', label: 'Campanhas e anúncios', icon: Megaphone },
  { to: '/admin/relatorios', label: 'Relatórios', icon: FileDown },
  { to: '/admin/auditoria', label: 'Histórico', icon: History },
  { to: '/admin/equipe', label: 'Equipe', icon: Users },
  { to: '/admin/sistema', label: 'Sistema', icon: Settings, adminOnly: true },
]

function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth()
  const pending = usePendingCount()
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Painel">
      {NAV.filter((n) => !n.adminOnly || user?.role === 'admin').map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition-colors',
              isActive ? 'bg-baby-300/50 text-navy-900' : 'text-navy-200 hover:bg-white/5 hover:text-white',
            )
          }
        >
          <n.icon className="size-[18px] shrink-0" aria-hidden />
          <span className="flex-1">{n.label}</span>
          {n.to === '/admin/solicitacoes' && pending.data ? (
            <span className="rounded-full bg-baby-400 px-2 py-0.5 text-[11px] font-semibold text-navy-950" aria-label={`${pending.data} pendentes`}>
              {pending.data}
            </span>
          ) : null}
        </NavLink>
      ))}
    </nav>
  )
}

function AdminLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth()
  const { backend } = useData()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => {
    setOpen(false)
    window.scrollTo({ top: 0 })
  }, [loc.pathname])
  const side = (
    <div className="flex h-full flex-col gap-6">
      <Link to="/" className="block px-2" aria-label="Ir para o site público">
        <Logo inverse size="sm" />
      </Link>
      <SideNav onNavigate={() => setOpen(false)} />
      <div className="mt-auto rounded-2xl bg-white/5 p-3 text-[13px] text-baby-200">
        <p className="truncate font-medium text-white">{user?.fullName}</p>
        <p className="truncate text-xs text-baby-200/80">{user?.email} · {user?.role === 'admin' ? 'Administradora' : 'Moderadora'}</p>
        <button
          type="button"
          onClick={() => void signOut()}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-baby-200 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="size-3.5" aria-hidden /> Sair
        </button>
      </div>
    </div>
  )
  return (
    <div className="min-h-dvh bg-baby-50/70">
      <a href="#painel" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[1000] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">
        Pular para o conteúdo
      </a>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-navy-950 p-4 lg:block">{side}</aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg hover:bg-baby-100" aria-label="Abrir menu do painel">
            <Menu className="size-5" />
          </button>
          <Logo size="sm" className="h-11" />
        </header>
        {backend.mode === 'local' ? (
          <div className="flex items-start gap-2 border-b border-line bg-white px-4 py-2 text-xs leading-relaxed text-navy-500 sm:px-8">
            <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Modo local de demonstração: os dados e as contas ficam neste navegador. Não use com dados reais de terceiros sem o Supabase configurado.
          </div>
        ) : null}
        <main id="painel" className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Painel" className="!bg-navy-950 [&_h2]:text-white">
        {side}
      </Sheet>
    </div>
  )
}
