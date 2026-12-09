// Web Worker que hospeda o PostgreSQL local (PGlite). Várias abas compartilham
// a mesma instância por eleição de líder (recurso nativo do PGliteWorker).
import { PGlite } from '@electric-sql/pglite'
import { worker } from '@electric-sql/pglite/worker'
import { FLUSH_CHANNEL } from './flush'

// Na primeira abertura, o sistema de arquivos do PGlite (Emscripten/IndexedDB)
// rejeita internamente uma promessa com ErrnoError ao procurar arquivos que
// ainda não existem; ninguém aguarda essa promessa e o banco é criado normalmente.
// Só essas rejeições órfãs são silenciadas; qualquer outro erro continua visível.
self.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason as { name?: string; errno?: number } | null
  if (reason?.name === 'ErrnoError') {
    event.preventDefault()
    console.debug('[perto-ponto] PGlite: ErrnoError interno ignorado na criação do banco', reason.errno)
  }
})

// Durabilidade: as consultas rodam em modo "relaxado" (o IndexedDB é atualizado
// em segundo plano, sem atrasar cada leitura). Depois de cada ESCRITA, a aba
// pede uma descarga estrita por este canal e só confirma o salvamento quando o
// IndexedDB terminou de gravar — fechar a aba logo depois não perde dados.
let instance: PGlite | null = null
type DurableFs = { fs?: { syncToFs(relaxedDurability?: boolean): Promise<void> } }

const channel = new BroadcastChannel(FLUSH_CHANNEL)
channel.addEventListener('message', async (event: MessageEvent<{ type?: string; id?: string }>) => {
  // Só a aba líder (a que hospeda o banco) responde.
  if (event.data?.type !== 'flush' || !instance) return
  try {
    await (instance as unknown as DurableFs).fs?.syncToFs(false)
    channel.postMessage({ type: 'flushed', id: event.data.id })
  } catch (e) {
    channel.postMessage({ type: 'flushed', id: event.data.id, error: e instanceof Error ? e.message : String(e) })
  }
})

worker({
  async init(options) {
    instance = new PGlite({ dataDir: options.dataDir, relaxedDurability: true })
    return instance
  },
})
