// Plugin Vite: expõe `virtual:seed-hash`, um hash do CONTEÚDO das cargas SQL.
// Entra na impressão digital do banco local, para que uma carga nova recrie o
// banco do navegador também em desenvolvimento (lá o endereço do arquivo não muda).
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'

const ID = 'virtual:seed-hash'
const RESOLVED = `\0${ID}`
const FILES = ['../supabase/seed.sql', '../supabase/seed_demo.sql'].map((f) => fileURLToPath(new URL(f, import.meta.url)))

export function seedHash(): Plugin {
  return {
    name: 'perto-ponto-seed-hash',
    resolveId: (source) => (source === ID ? RESOLVED : undefined),
    load(id) {
      if (id !== RESOLVED) return undefined
      const h = createHash('sha256')
      for (const file of FILES) {
        this.addWatchFile(file)
        h.update(readFileSync(file))
      }
      return `export default ${JSON.stringify(h.digest('hex').slice(0, 16))}`
    },
    // Em desenvolvimento: quando uma carga muda, invalida o módulo e recarrega a página.
    configureServer(server) {
      server.watcher.add(FILES)
      const norm = (p: string) => p.replace(/\\/g, '/').toLowerCase()
      server.watcher.on('change', (file) => {
        if (!FILES.some((f) => norm(f) === norm(file))) return
        const mod = server.moduleGraph.getModuleById(RESOLVED)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}
