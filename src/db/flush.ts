// Descarga estrita do banco local para o IndexedDB (ver pglite.worker.ts).
export const FLUSH_CHANNEL = 'perto-ponto-flush'

let channel: BroadcastChannel | null = null

/**
 * Pede à aba líder que grave no IndexedDB tudo o que foi alterado e espera a
 * confirmação. Sem resposta em `timeoutMs` (ex.: outra aba líder fechando),
 * segue adiante e avisa no console.
 */
export function flushLocalDb(timeoutMs = 8000): Promise<void> {
  if (typeof BroadcastChannel === 'undefined') return Promise.resolve()
  channel ??= new BroadcastChannel(FLUSH_CHANNEL)
  const ch = channel
  const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Math.random())
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer)
      ch.removeEventListener('message', onMessage)
      resolve()
    }
    const onMessage = (e: MessageEvent<{ type?: string; id?: string; error?: string }>) => {
      if (e.data?.type !== 'flushed' || e.data.id !== id) return
      if (e.data.error) console.warn('[perto-ponto] falha ao gravar no IndexedDB:', e.data.error)
      finish()
    }
    const timer = setTimeout(() => {
      console.warn('[perto-ponto] confirmação de gravação no IndexedDB não chegou a tempo')
      finish()
    }, timeoutMs)
    ch.addEventListener('message', onMessage)
    ch.postMessage({ type: 'flush', id })
  })
}
