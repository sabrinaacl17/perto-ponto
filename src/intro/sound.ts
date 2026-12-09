/**
 * Som da abertura, sintetizado na hora com a Web Audio API (sem arquivo de áudio, sem licença de terceiros).
 * Uma assinatura sonora curta: um toque suave quando o ponto aparece, um sopro no mergulho,
 * três notas de sino que sobem enquanto o pino e o símbolo se formam e um acorde final quando
 * "PERTO PONTO" entra.
 *
 * Navegadores só liberam som depois de alguma interação da pessoa com a página. Se o som estiver
 * bloqueado, a abertura toca em silêncio e oferece o botão "Ativar som".
 */
export type SoundState = 'ligado' | 'bloqueado' | 'desligado'

/** Momentos da linha do tempo (ms) em que cada som toca. */
export const SOUND_CUES: { at: number; name: CueName }[] = [
  { at: 1550, name: 'ponto' },
  { at: 2150, name: 'mergulho' },
  { at: 2700, name: 'pino' },
  { at: 3050, name: 'preenche' },
  { at: 3900, name: 'simbolo' },
  { at: 4450, name: 'marca' },
]
export type CueName = 'ponto' | 'mergulho' | 'pino' | 'preenche' | 'simbolo' | 'marca'

const PREF_KEY = 'pp-abertura-som'

export interface IntroSound {
  state(): SoundState
  /** Liga o som (precisa vir de um clique ou toque da pessoa quando o navegador bloqueia). */
  enable(): Promise<SoundState>
  disable(): void
  play(name: CueName): void
  /** Encerra depois que o último som terminar de soar. */
  dispose(afterMs?: number): void
}

const NOTE = { C3: 130.81, G3: 196.0, C4: 261.63, G4: 392.0, E5: 659.25, G5: 783.99, B5: 987.77, C6: 1046.5, D6: 1174.66 }

function impulse(ctx: AudioContext, seconds: number, decay: number) {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) data[i] = rand() * Math.pow(1 - i / len, decay)
  }
  return buf
}

export function createIntroSound(): IntroSound | null {
  const AC: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  let off = false
  try {
    off = localStorage.getItem(PREF_KEY) === 'desligado'
  } catch {
    // armazenamento indisponível: segue com o som ligado
  }

  const ctx = new AC()
  const master = ctx.createGain()
  master.gain.value = 0.34
  const comp = ctx.createDynamicsCompressor()
  master.connect(comp).connect(ctx.destination)
  const verb = ctx.createConvolver()
  verb.buffer = impulse(ctx, 2.8, 2.6)
  const wet = ctx.createGain()
  wet.gain.value = 0.36
  verb.connect(wet).connect(master)
  const dry = ctx.createGain()
  dry.gain.value = 0.8
  dry.connect(master)
  const out = (node: AudioNode) => {
    node.connect(dry)
    node.connect(verb)
  }
  // tenta ligar direto: funciona quando a pessoa já interagiu com o site antes
  if (!off) void ctx.resume().catch(() => undefined)

  /** Sino suave: fundamental + parciais com decaimento exponencial. */
  function bell(freq: number, t: number, gain: number, dur: number) {
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(gain, t + 0.012)
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    for (const [ratio, g] of [[1, 1], [2, 0.26], [3.01, 0.08], [4.16, 0.035]] as const) {
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = freq * ratio
      const og = ctx.createGain()
      og.gain.value = g
      o.connect(og).connect(env)
      o.start(t)
      o.stop(t + dur + 0.05)
    }
    out(env)
  }

  /** Base grave e macia que sustenta o acorde final. */
  function pad(freqs: number[], t: number, gain: number, dur: number) {
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(gain, t + 0.35)
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 900
    for (const f of freqs) {
      const o = ctx.createOscillator()
      o.type = 'triangle'
      o.frequency.value = f
      o.connect(lp)
      o.start(t)
      o.stop(t + dur + 0.05)
    }
    lp.connect(env)
    out(env)
  }

  /** Sopro de ar filtrado que sobe com o mergulho da câmera. */
  function whoosh(t: number, dur: number) {
    const len = Math.floor(ctx.sampleRate * dur)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    let seed = 11
    for (let i = 0; i < len; i++) d[i] = ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buf
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 0.9
    bp.frequency.setValueAtTime(320, t)
    bp.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.85)
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(0.16, t + dur * 0.6)
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(bp).connect(env)
    out(env)
    src.start(t)
    src.stop(t + dur)
  }

  return {
    state: () => (off ? 'desligado' : ctx.state === 'running' ? 'ligado' : 'bloqueado'),
    async enable() {
      off = false
      try {
        localStorage.removeItem(PREF_KEY)
      } catch {
        // sem armazenamento
      }
      try {
        await ctx.resume()
      } catch {
        // continua bloqueado
      }
      return ctx.state === 'running' ? 'ligado' : 'bloqueado'
    },
    disable() {
      off = true
      try {
        localStorage.setItem(PREF_KEY, 'desligado')
      } catch {
        // sem armazenamento
      }
      void ctx.suspend().catch(() => undefined)
    },
    play(name) {
      if (off || ctx.state !== 'running') return
      const t = ctx.currentTime + 0.01
      switch (name) {
        case 'ponto':
          bell(NOTE.G5, t, 0.09, 1.6)
          break
        case 'mergulho':
          whoosh(t, 0.85)
          break
        case 'pino':
          bell(NOTE.E5, t, 0.2, 2.2)
          break
        case 'preenche':
          bell(NOTE.G5, t, 0.16, 2.0)
          break
        case 'simbolo':
          bell(NOTE.B5, t, 0.13, 2.0)
          break
        case 'marca':
          pad([NOTE.C3, NOTE.G3], t, 0.09, 3.4)
          bell(NOTE.C4, t, 0.1, 3.0)
          bell(NOTE.G4, t + 0.05, 0.1, 3.0)
          bell(NOTE.E5, t + 0.1, 0.13, 3.2)
          bell(NOTE.B5, t + 0.16, 0.1, 3.2)
          bell(NOTE.D6, t + 0.22, 0.07, 3.4)
          break
      }
    },
    dispose(afterMs = 0) {
      window.setTimeout(() => void ctx.close().catch(() => undefined), afterMs)
    },
  }
}
