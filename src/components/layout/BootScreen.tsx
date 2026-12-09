import { LoaderCircle, RefreshCw } from 'lucide-react'
import type { BootStatus } from '@/db/boot-status'
import { LogoMark } from '@/components/brand/Logo'

const STEPS: BootStatus['stage'][] = ['abrindo', 'criando', 'carregando', 'pronto']

export function BootScreen({ status, error, onRetry }: { status: BootStatus; error: string | null; onRetry: () => void }) {
  const idx = STEPS.indexOf(status.stage)
  return (
    <div className="bg-hero bg-grid grid min-h-dvh place-items-center px-6">
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        <LogoMark className="h-14 w-auto" title="Perto Ponto" />
        <p className="mt-5 text-lg font-semibold text-navy-900">A saúde mais perto de você.</p>
        {error ? (
          <div className="mt-6 w-full rounded-2xl border border-danger/20 bg-white p-4 text-left text-sm">
            <p className="font-medium text-navy-900">Não foi possível abrir o banco de dados.</p>
            <p className="mt-1 break-words text-navy-400">{error}</p>
            <button type="button" onClick={onRetry} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-navy-900 px-3 py-2 text-sm font-medium text-white">
              <RefreshCw className="size-4" /> Tentar novamente
            </button>
          </div>
        ) : (
          <>
            <p className="mt-6 flex items-center gap-2 text-sm text-navy-600" role="status">
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
              {status.message}
            </p>
            <div className="mt-4 flex w-48 gap-1.5" aria-hidden>
              {STEPS.slice(0, 3).map((s, i) => (
                <span key={s} className={`h-1 flex-1 rounded-full ${i <= idx ? 'bg-baby-500' : 'bg-baby-200'}`} />
              ))}
            </div>
            {status.stage !== 'abrindo' ? (
              <p className="mt-4 text-xs leading-relaxed text-navy-400">
                Primeira abertura neste navegador: preparando os 52 municípios, as regiões de saúde e os estabelecimentos do CNES. Isso acontece uma única vez.
              </p>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
