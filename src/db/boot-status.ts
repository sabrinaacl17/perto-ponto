// Estado de preparação do banco local, observável pela tela de abertura.
export interface BootStatus {
  stage: 'abrindo' | 'criando' | 'carregando' | 'pronto'
  message: string
  persistent: boolean
  /** O banco foi recriado porque a versão do esquema mudou. */
  rebuilt?: boolean
}

type Listener = (s: BootStatus) => void
const listeners = new Set<Listener>()
let last: BootStatus = { stage: 'abrindo', message: 'Abrindo banco de dados local…', persistent: true }

export function emitBoot(s: Partial<BootStatus>) {
  last = { ...last, ...s }
  listeners.forEach((l) => l(last))
}

export function onBootStatus(l: Listener): () => void {
  listeners.add(l)
  l(last)
  return () => {
    listeners.delete(l)
  }
}
