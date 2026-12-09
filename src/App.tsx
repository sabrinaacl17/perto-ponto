import { lazy, Suspense, useState, type ReactNode } from 'react'
import { createBrowserRouter, RouterProvider, useRouteError, isRouteErrorResponse, Link } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { DataProvider } from '@/data/context'
import { AuthProvider } from '@/auth/AuthContext'
import { ToastProvider } from '@/components/ui/Toast'
import { SiteLayout } from '@/components/layout/SiteLayout'
import { Spinner } from '@/components/ui/Feedback'
import { HomePage } from '@/pages/HomePage'
import { INTRO_SEEN_KEY, introGate, useIntroHold } from '@/intro/introGate'

const SearchPage = lazy(() => import('@/pages/SearchPage').then((m) => ({ default: m.SearchPage })))
const MapPage = lazy(() => import('@/pages/MapPage').then((m) => ({ default: m.MapPage })))
const ProfessionalPage = lazy(() => import('@/pages/ProfessionalPage').then((m) => ({ default: m.ProfessionalPage })))
const EstablishmentPage = lazy(() => import('@/pages/EstablishmentPage').then((m) => ({ default: m.EstablishmentPage })))
const SpecialtiesPage = lazy(() => import('@/pages/SpecialtiesPage').then((m) => ({ default: m.SpecialtiesPage })))
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })))
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })))
const RegisterHub = lazy(() => import('@/pages/register/RegisterHub').then((m) => ({ default: m.RegisterHub })))
const RegisterProfessional = lazy(() => import('@/pages/register/RegisterProfessional').then((m) => ({ default: m.RegisterProfessional })))
const RegisterEstablishment = lazy(() => import('@/pages/register/RegisterEstablishment').then((m) => ({ default: m.RegisterEstablishment })))
const UpdateRequestPage = lazy(() => import('@/pages/register/UpdateRequestPage').then((m) => ({ default: m.UpdateRequestPage })))
const AdminApp = lazy(() => import('@/admin/AdminApp').then((m) => ({ default: m.AdminApp })))
const IntroPage = lazy(() => import('@/intro/IntroPage').then((m) => ({ default: m.IntroPage })))

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: 1 } },
})

function Page({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="grid flex-1 place-items-center py-24">
          <Spinner />
        </div>
      }
    >
      {children}
    </Suspense>
  )
}

function RouteError() {
  const err = useRouteError()
  const notFound = isRouteErrorResponse(err) && err.status === 404
  return (
    <div className="bg-hero grid min-h-dvh place-items-center px-6 text-center">
      <div className="max-w-md">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-navy-400">{notFound ? 'Página não encontrada' : 'Algo deu errado'}</p>
        <h1 className="mt-3 text-2xl font-semibold">{notFound ? 'Este endereço não existe no Perto Ponto.' : 'Não foi possível exibir esta página.'}</h1>
        {!notFound && err instanceof Error ? <p className="mt-2 break-words text-sm text-navy-400">{err.message}</p> : null}
        <Link to="/" className="mt-6 inline-flex rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-medium text-white">
          Voltar ao início
        </Link>
      </div>
    </div>
  )
}

/**
 * Abertura animada: toca quando o site é aberto pelo endereço principal, uma vez por aba.
 * /intro força a abertura (para revisão) e depois segue para a página inicial.
 */
const FORCE_INTRO = /^\/intro\/?$/.test(window.location.pathname)
if (FORCE_INTRO) window.history.replaceState(window.history.state, '', '/' + window.location.search + window.location.hash)
const PLAY_INTRO = (() => {
  if (FORCE_INTRO) return true
  if (window.location.pathname !== '/') return false
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) !== '1'
  } catch {
    return true
  }
})()

const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/buscar', element: <Page><SearchPage /></Page> },
      { path: '/mapa', element: <Page><MapPage /></Page> },
      { path: '/profissional/:id', element: <Page><ProfessionalPage /></Page> },
      { path: '/estabelecimento/:id', element: <Page><EstablishmentPage /></Page> },
      { path: '/especialidades', element: <Page><SpecialtiesPage /></Page> },
      { path: '/sobre', element: <Page><AboutPage /></Page> },
      { path: '/privacidade', element: <Page><PrivacyPage /></Page> },
      { path: '/cadastro', element: <Page><RegisterHub /></Page> },
      { path: '/cadastro/profissional', element: <Page><RegisterProfessional /></Page> },
      { path: '/cadastro/estabelecimento', element: <Page><RegisterEstablishment /></Page> },
      { path: '/atualizacao/:tipo/:id', element: <Page><UpdateRequestPage /></Page> },
      { path: '*', element: <RouteError /> },
    ],
  },
  { path: '/admin/*', element: <Page><AdminApp /></Page>, errorElement: <RouteError /> },
])

/** O site por baixo da abertura só é desenhado quando ela termina (o banco de dados já vai abrindo). */
function SiteRouter() {
  const hold = useIntroHold()
  return hold ? null : <RouterProvider router={router} />
}

export function App() {
  const [intro, setIntro] = useState(() => {
    if (!PLAY_INTRO) return false
    introGate.setHold(true)
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1')
    } catch {
      // sem armazenamento: a abertura toca a cada visita
    }
    return true
  })
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <DataProvider>
            <AuthProvider>
              <SiteRouter />
            </AuthProvider>
          </DataProvider>
        </ToastProvider>
      </QueryClientProvider>
      {intro ? (
        <Suspense fallback={<div className="fixed inset-0 z-[3000] bg-white" />}>
          <IntroPage
            onDone={() => {
              introGate.setHold(false)
              setIntro(false)
            }}
          />
        </Suspense>
      ) : null}
    </>
  )
}
