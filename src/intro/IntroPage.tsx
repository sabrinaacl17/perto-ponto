import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { LOGO_CONTENT } from '@/components/brand/Logo'
import { ARCS, BORDERS, GRATICULE, MAP_VIEWBOX, OUTLINE, SEATS } from './rondonia.geo'
import { CONTOURS, CONTOUR_VIEWBOX } from './contours'
import {
  BRAND,
  CROP,
  DIVIDER_BOX,
  IMAGE_AT,
  LOGO_SRC,
  LOGO_UNITS,
  PERTO_BOX,
  PIN_BOX,
  PIN_DOT_R,
  PIN_HEAD,
  PONTO_BOX,
  SYMBOL_BOX,
  TUBE_MASK_WIDTH,
  TUBE_TO_LEFT,
  TUBE_TO_RIGHT,
  type Rect,
} from './logo'
import { applyLayout, buildTimeline, computeLayout, LOGO_NEEDED_AT, WIPE_FEATHER, type Timeline } from './timeline'
import { introGate } from './introGate'
import { createIntroSound, SOUND_CUES, type IntroSound, type SoundState } from './sound'
import './intro.css'

type LogoState = 'carregando' | 'pronto' | 'erro'

// A logo começa a baixar assim que este módulo carrega, enquanto o mapa é animado.
let logoState: LogoState = 'carregando'
// Também é decodificada fora da linha principal: o arquivo tem 6250 px e decodificá-lo durante a cena
// travaria a animação por alguns décimos de segundo.
const logoLoad: Promise<LogoState> = new Promise((resolve) => {
  const img = new Image()
  img.decoding = 'async'
  img.onload = () => {
    const done = () => resolve((logoState = 'pronto'))
    if (typeof img.decode === 'function') img.decode().then(done, done)
    else done()
  }
  img.onerror = () => resolve((logoState = 'erro'))
  img.src = LOGO_SRC
})

/** Espera máxima, parada no primeiro quadro, pela logo antes de começar a cena. */
const PREROLL_MAX = 1200

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
const canAnimate = () => typeof Element.prototype.animate === 'function'

/** ?quadro=1800 congela a cena nesse instante (ms); ?quadro=fim mostra o quadro final. Para revisão. */
function frameParam(): number | 'fim' | null {
  const v = new URLSearchParams(window.location.search).get('quadro')
  if (v === null) return null
  if (v === 'fim') return 'fim'
  const n = Number(v)
  return Number.isFinite(n) ? Math.max(0, n) : null
}

const rectPath = (r: Rect) => `M${r.x} ${r.y}h${r.w}v${r.h}h${-r.w}Z`
const grow = (r: Rect, m: number): Rect => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m })

/** O arquivo original da logo, inteiro, opcionalmente recortado. */
function LogoImage({ clip }: { clip?: string }) {
  return (
    <image
      href={LOGO_SRC}
      x={IMAGE_AT.x}
      y={IMAGE_AT.y}
      width={LOGO_UNITS}
      height={LOGO_UNITS}
      preserveAspectRatio="none"
      clipPath={clip ? `url(#${clip})` : undefined}
      {...ASYNC_DECODE}
    />
  )
}

// `decoding` existe em SVGImageElement, mas não nos tipos do React para SVG.
// Assíncrono: a decodificação do arquivo grande não segura a produção dos quadros.
const ASYNC_DECODE = { decoding: 'async' } as object

/** Máscara de cortina com borda suave: revela a palavra da esquerda para a direita. */
function WipeMask({ name, box }: { name: 'perto' | 'ponto'; box: Rect }) {
  const area = grow(box, 40)
  return (
    <>
      <linearGradient id={`ppi-g-${name}`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#fff" />
        <stop offset={box.w / (box.w + WIPE_FEATHER)} stopColor="#fff" />
        <stop offset="1" stopColor="#000" />
      </linearGradient>
      <mask id={`ppi-m-${name}`} maskUnits="userSpaceOnUse" x={area.x - 60} y={area.y} width={area.w + 120} height={area.h}>
        <rect data-a={`${name}-wipe`} x={box.x} y={area.y} width={box.w + WIPE_FEATHER} height={area.h} fill={`url(#ppi-g-${name})`} />
      </mask>
    </>
  )
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))
const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))

/** Espera o site terminar de carregar por baixo da abertura (ou falhar). */
function siteSettled() {
  return new Promise<void>((resolve) => {
    if (introGate.status() !== 'carregando') return resolve()
    const off = introGate.subscribe(() => {
      if (introGate.status() === 'carregando') return
      off()
      resolve()
    })
  })
}

/** Curva da subida da logo até o cabeçalho. */
const EASE_FLY = 'cubic-bezier(0.65, 0, 0.25, 1)'
const FLY_MS = 1000
/** Com movimento reduzido, a logo fica um instante parada antes de o site aparecer. */
const STATIC_HOLD_MS = 1400

type Phase = 'tocando' | 'aguardando' | 'fim' | 'preparando' | 'saindo'
type SoundUi = SoundState | 'indisponivel'

/**
 * Abertura do site: toca por cima do site que carrega por baixo. No fim, a logo sobe até o
 * cabeçalho, o fundo se dissolve e o site aparece. `onDone` é chamado quando a abertura sai de cena.
 */
export function IntroPage({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<SVGSVGElement>(null)
  const tlRef = useRef<Timeline | null>(null)
  const soundRef = useRef<IntroSound | null>(null)
  const cueRef = useRef(0)
  const leavingRef = useRef(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone
  const [frame] = useState(frameParam)
  const [mode] = useState<'animado' | 'estatico'>(() => (prefersReducedMotion() || !canAnimate() ? 'estatico' : 'animado'))
  const [phase, setPhase] = useState<Phase>('tocando')
  const [logo, setLogo] = useState<LogoState>(logoState)
  const [sound, setSound] = useState<SoundUi>('indisponivel')

  useEffect(() => {
    let alive = true
    logoLoad.then((s) => alive && setLogo(s))
    return () => {
      alive = false
    }
  }, [])

  /** A logo sobe até o cabeçalho do site e o fundo da abertura se dissolve. */
  const leave = useCallback(async () => {
    if (leavingRef.current || frame !== null) return
    leavingRef.current = true
    const shownAt = performance.now()
    introGate.setHold(false)
    const slow = window.setTimeout(() => setPhase('preparando'), 600)
    await siteSettled()
    window.clearTimeout(slow)
    if (mode === 'estatico') await wait(Math.max(0, STATIC_HOLD_MS - (performance.now() - shownAt)))
    const root = rootRef.current
    const logoEl = logoRef.current
    if (!root || !logoEl) return onDoneRef.current()
    // Prepara as camadas que vão se mover antes do primeiro quadro da subida (evita um engasgo nele),
    // e espera o site recém-desenhado assentar para medir o cabeçalho no lugar certo.
    logoEl.style.willChange = 'transform'
    for (const el of root.querySelectorAll<HTMLElement>('.ppi__bg, .ppi__veil, .ppi__contours')) el.style.willChange = 'opacity'
    for (let i = 0; i < 4; i++) await nextFrame()
    setPhase('saindo')
    const target = document.querySelector<SVGSVGElement>('[data-brand-logo="header"]')
    const from = logoEl.getBoundingClientRect()
    const to = target?.getBoundingClientRect()
    const anims: Animation[] = []

    if (mode === 'animado' && target && to && to.width > 0 && from.width > 0 && introGate.status() === 'pronto') {
      // Leva a área desenhada da logo (sem a margem branca do arquivo) exatamente para cima da logo do cabeçalho.
      const k = from.width / CROP.w
      const s = to.width / (LOGO_CONTENT.w * k)
      const ox = from.left + (LOGO_CONTENT.x + IMAGE_AT.x) * k
      const oy = from.top + (LOGO_CONTENT.y + IMAGE_AT.y) * k
      const tx = to.left - from.left - s * (ox - from.left)
      const ty = to.top - from.top - s * (oy - from.top)
      // Só a área desenhada sobe: a margem branca do arquivo fica de fora (sobre o fundo claro do site ela apareceria).
      const left = (LOGO_CONTENT.x + IMAGE_AT.x) * k
      const top = (LOGO_CONTENT.y + IMAGE_AT.y) * k
      const right = from.width - left - LOGO_CONTENT.w * k
      const bottom = from.height - top - LOGO_CONTENT.h * k
      logoEl.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px)`
      target.style.visibility = 'hidden'
      root.style.background = 'transparent'
      logoEl.style.transformOrigin = '0 0'
      anims.push(
        logoEl.animate([{ transform: 'none' }, { transform: `translate(${tx}px, ${ty}px) scale(${s})` }], {
          duration: FLY_MS,
          easing: EASE_FLY,
          fill: 'forwards',
        }),
      )
      for (const el of root.querySelectorAll('.ppi__bg, .ppi__veil, .ppi__contours')) {
        anims.push(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 560, delay: FLY_MS - 560, easing: 'ease-in-out', fill: 'forwards' }))
      }
      for (const el of root.querySelectorAll('.ppi__slogan, .ppi__status')) {
        anims.push(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' }))
      }
      await Promise.all(anims.map((a) => a.finished.catch(() => undefined)))
      target.style.visibility = ''
    } else {
      // Movimento reduzido (ou o site não abriu): a abertura apenas se dissolve.
      const fade = root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease-out', fill: 'forwards' })
      await fade.finished.catch(() => undefined)
    }
    onDoneRef.current()
  }, [frame, mode])

  /** Pular: vai direto ao quadro final e sobe para o site. */
  const skip = useCallback(() => {
    if (cueRef.current < SOUND_CUES.length) {
      cueRef.current = SOUND_CUES.length
      soundRef.current?.play('marca')
    }
    if (tlRef.current && mode === 'animado') tlRef.current.finish()
    else void leave()
  }, [leave, mode])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [skip])

  // Som: sintetizado na hora; o navegador pode exigir um toque antes de liberar.
  useEffect(() => {
    if (mode !== 'animado' || frame !== null) return
    const s = createIntroSound()
    if (!s) return
    soundRef.current = s
    setSound(s.state())
    const recheck = window.setTimeout(() => setSound(s.state()), 200)
    return () => {
      window.clearTimeout(recheck)
      soundRef.current = null
      s.dispose(3000) // deixa o acorde final terminar de soar
    }
  }, [mode, frame])

  const toggleSound = async () => {
    const s = soundRef.current
    if (!s) return
    if (s.state() === 'ligado') {
      s.disable()
      setSound('desligado')
      return
    }
    const st = await s.enable()
    setSound(st)
    // ligou depois do fim: toca a assinatura final
    if (st === 'ligado' && cueRef.current >= SOUND_CUES.length) s.play('marca')
  }

  // Movimento reduzido: sem animação; a logo aparece e o site abre em seguida.
  useEffect(() => {
    if (mode === 'estatico') void leave()
  }, [mode, leave])

  useLayoutEffect(() => {
    if (mode !== 'animado') return
    const root = rootRef.current
    const logoEl = logoRef.current
    if (!root || !logoEl) return
    applyLayout(root, computeLayout(root, logoEl))
    const tl = buildTimeline(root)
    tlRef.current = tl
    let alive = true
    tl.finished.then(
      () => {
        if (!alive) return
        // Quadro final estático: a logo volta a ser desenhada direto na página, sem camada animada,
        // e fica idêntica ao arquivo original.
        if (frame === null || frame === 'fim') tl.settle()
        setPhase('fim')
        void leave()
      },
      () => undefined,
    )

    let gate = 0
    let gated = false
    let raf = 0
    // Toca cada som quando a cena passa pelo seu momento.
    const tick = () => {
      if (!alive) return
      const t = tl.time()
      while (cueRef.current < SOUND_CUES.length && SOUND_CUES[cueRef.current].at <= t) {
        soundRef.current?.play(SOUND_CUES[cueRef.current].name)
        cueRef.current++
      }
      if (cueRef.current < SOUND_CUES.length) raf = requestAnimationFrame(tick)
    }

    if (frame === 'fim') tl.finish()
    else if (frame !== null) {
      tl.seek(frame)
      tl.pause()
    } else {
      // Pré-rolagem: a cena fica parada no primeiro quadro (fundo claro, sem movimento) até a logo
      // chegar e ser decodificada uma vez, no máximo PREROLL_MAX ms. Assim a decodificação do arquivo
      // grande não engasga nada que esteja em movimento.
      tl.pause()
      const start = () => {
        if (!alive) return
        tl.play()
        raf = requestAnimationFrame(tick)
        // Conexão lenta: se a logo ainda não chegou, a cena espera no fim do mergulho.
        gate = window.setTimeout(() => {
          if (!alive || logoState !== 'carregando') return
          gated = true
          tl.seek(Math.min(tl.time(), LOGO_NEEDED_AT))
          tl.pause()
          setPhase('aguardando')
        }, LOGO_NEEDED_AT)
      }
      Promise.race([logoLoad, new Promise((r) => window.setTimeout(r, PREROLL_MAX))]).then(() =>
        requestAnimationFrame(() => requestAnimationFrame(start)),
      )
      logoLoad.then(() => {
        if (!alive || !gated) return
        gated = false
        setPhase('tocando')
        tl.play()
      })
    }

    // A tela mudou de tamanho no meio da cena: vai direto ao quadro final, que é responsivo.
    const w0 = window.innerWidth
    const h0 = window.innerHeight
    const onResize = () => {
      if (Math.abs(window.innerWidth - w0) < 2 && Math.abs(window.innerHeight - h0) < h0 * 0.15) return
      tl.finish()
    }
    window.addEventListener('resize', onResize)
    return () => {
      alive = false
      tlRef.current = null
      window.clearTimeout(gate)
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      tl.cancel()
    }
  }, [mode, frame, leave])

  const state = phase === 'saindo' || phase === 'preparando' ? phase : mode === 'estatico' ? 'estatico' : phase
  const stethArea = grow(SYMBOL_BOX, 30)
  const pinArea = grow(PIN_BOX, 20)

  return (
    <div ref={rootRef} className="ppi" data-modo={mode} data-estado={state} data-logo={logo}>
      <div className="ppi__bg" aria-hidden="true" />

      <div className="ppi__contours" data-a="contours" aria-hidden="true">
        <svg data-a="contours-drift" viewBox={`0 0 ${CONTOUR_VIEWBOX.w} ${CONTOUR_VIEWBOX.h}`} preserveAspectRatio="xMidYMid slice">
          {CONTOURS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </svg>
      </div>

      {/* Mapa: limites do IBGE e sedes municipais do DATASUS. Não mostra estabelecimentos de saúde. */}
      <div className="ppi__plane" data-a="plane" aria-hidden="true">
        <div className="ppi__plane-fade" data-a="plane-fade">
          <svg viewBox={`${MAP_VIEWBOX.x} ${MAP_VIEWBOX.y} ${MAP_VIEWBOX.w} ${MAP_VIEWBOX.h}`}>
            <g data-a="graticule" className="ppi-grid">
              {GRATICULE.map((g) => (
                <path key={`l${g.label}`} d={g.d} />
              ))}
              {GRATICULE.map((g) => (
                <text key={`t${g.label}`} x={g.x} y={g.y} textAnchor={g.anchor}>
                  {g.label}
                </text>
              ))}
            </g>
            <g data-a="land">
              <path className="ppi-land-depth" d={OUTLINE} transform="translate(0 11)" />
              <path className="ppi-land" d={OUTLINE} />
            </g>
            <path data-a="borders" className="ppi-borders" d={BORDERS} />
            <path data-a="outline" className="ppi-outline" d={OUTLINE} pathLength={1} />
            <g data-a="arcs" className="ppi-arcs">
              {ARCS.map((a) => (
                <path key={a.from} data-a="arc" d={a.d} pathLength={1} />
              ))}
            </g>
            <g className="ppi-seats">
              {SEATS.map((s) => (
                <circle key={s.id} data-a="seat" data-rank={s.rank} cx={s.x} cy={s.y} r={3.6} />
              ))}
            </g>
          </svg>
        </div>
      </div>

      <div className="ppi__veil" data-a="veil" aria-hidden="true" />

      <div className="ppi__point" data-a="point-anchor" aria-hidden="true">
        <span className="ppi__ripple" data-a="ripple" />
        <span className="ppi__ripple" data-a="ripple" />
        <span className="ppi__wait" />
        <span className="ppi__dot" data-a="point" />
      </div>

      <p className="ppi__caption" data-a="caption" aria-hidden="true">
        <span>Rondônia · 52 municípios</span>
        <small>Limites municipais: IBGE</small>
      </p>

      <div className="ppi__stack">
        <h1 className="ppi__sr">Perto Ponto</h1>
        <svg ref={logoRef} className="ppi__logo" viewBox={`0 0 ${CROP.w} ${CROP.h}`} role="img" aria-label="Perto Ponto">
          <defs>
            {/* O símbolo inteiro fica por baixo do pino: as duas camadas têm os mesmos pixels,
                então a borda do recorte do pino não deixa emenda sobre o tubo. */}
            <clipPath id="ppi-c-steth">
              <path d={rectPath(SYMBOL_BOX)} />
            </clipPath>
            <clipPath id="ppi-c-pin">
              <path d={rectPath(PIN_BOX)} />
            </clipPath>
            <clipPath id="ppi-c-div">
              <path d={rectPath(DIVIDER_BOX)} />
            </clipPath>
            <clipPath id="ppi-c-perto">
              <path d={rectPath(PERTO_BOX)} />
            </clipPath>
            <clipPath id="ppi-c-ponto">
              <path d={rectPath(PONTO_BOX)} />
            </clipPath>
            <clipPath id="ppi-c-crop">
              <path d={rectPath({ x: 0, y: 0, w: CROP.w, h: CROP.h })} />
            </clipPath>
            <clipPath id="ppi-c-primer">
              <path d={rectPath({ x: 0, y: 0, w: 12, h: 12 })} />
            </clipPath>
            <mask id="ppi-m-steth" maskUnits="userSpaceOnUse" x={stethArea.x} y={stethArea.y} width={stethArea.w} height={stethArea.h}>
              <rect data-a="tube-all" x={stethArea.x} y={stethArea.y} width={stethArea.w} height={stethArea.h} fill="#fff" />
              {[TUBE_TO_LEFT, TUBE_TO_RIGHT].map((d) => (
                <path
                  key={d}
                  data-a="tube"
                  d={d}
                  pathLength={1}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={TUBE_MASK_WIDTH}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="1 2"
                />
              ))}
            </mask>
            <mask id="ppi-m-pin" maskUnits="userSpaceOnUse" x={pinArea.x} y={pinArea.y} width={pinArea.w} height={pinArea.h}>
              <rect x={pinArea.x} y={pinArea.y} width={pinArea.w} height={pinArea.h} fill="#fff" />
              <circle cx={PIN_HEAD.x} cy={PIN_HEAD.y} r={PIN_DOT_R} fill="#000" />
              {/* um pouco maior que o disco preto, para cobrir a borda suavizada dele */}
              <circle data-a="pin-dot" cx={PIN_HEAD.x} cy={PIN_HEAD.y} r={PIN_DOT_R + 3} fill="#fff" />
            </mask>
            <WipeMask name="perto" box={PERTO_BOX} />
            <WipeMask name="ponto" box={PONTO_BOX} />
            <radialGradient id="ppi-g-halo">
              <stop offset="0" stopColor={BRAND.gold} stopOpacity="0" />
              <stop offset="0.45" stopColor={BRAND.gold} stopOpacity="0" />
              <stop offset="0.66" stopColor={BRAND.gold} stopOpacity="0.3" />
              <stop offset="1" stopColor={BRAND.gold} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Partes do arquivo original, reveladas uma a uma. */}
          <g data-a="parts">
            <g data-a="symbol">
              <g mask="url(#ppi-m-steth)">
                <LogoImage clip="ppi-c-steth" />
              </g>
              <g data-a="pin">
                <g mask="url(#ppi-m-pin)">
                  <LogoImage clip="ppi-c-pin" />
                </g>
              </g>
              <circle data-a="halo" cx={PIN_HEAD.x} cy={PIN_HEAD.y} r={235} fill="url(#ppi-g-halo)" />
              <circle data-a="ring" cx={PIN_HEAD.x} cy={PIN_HEAD.y} r={120} fill="none" stroke={BRAND.gold} strokeWidth={5} />
            </g>
            <g data-a="divider">
              <LogoImage clip="ppi-c-div" />
            </g>
            <g data-a="perto">
              <g mask="url(#ppi-m-perto)">
                <LogoImage clip="ppi-c-perto" />
              </g>
            </g>
            <g data-a="ponto">
              <g mask="url(#ppi-m-ponto)">
                <LogoImage clip="ppi-c-ponto" />
              </g>
            </g>
          </g>

          {/* Quadro final: o arquivo original inteiro, sem recortes nem máscaras. */}
          <g data-a="full">
            <LogoImage clip="ppi-c-crop" />
          </g>

          {/* Primer: desenha só um canto branco do arquivo (invisível sobre o fundo branco) para o
              navegador decodificar a imagem já na pré-rolagem, antes de qualquer movimento. */}
          <LogoImage clip="ppi-c-primer" />
        </svg>

        <p className="ppi__slogan" data-a="slogan">
          A saúde mais perto de você.
        </p>
        <p className="ppi__status" role="status">
          {phase === 'preparando' ? 'Preparando o site…' : ''}
        </p>
      </div>

      <div className="ppi__controls">
        {sound !== 'indisponivel' ? (
          <button
            type="button"
            className="ppi__sound"
            data-som={sound}
            onClick={() => void toggleSound()}
            aria-pressed={sound === 'ligado'}
            aria-label={sound === 'ligado' ? 'Desligar o som da abertura' : 'Ativar o som da abertura'}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" />
              {sound === 'ligado' ? (
                <path className="ppi__sound-wave" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.6a7.6 7.6 0 0 1 0 10.8" />
              ) : (
                <path className="ppi__sound-wave" d="M16 9.5l5 5M21 9.5l-5 5" />
              )}
            </svg>
            <span>{sound === 'ligado' ? 'Som ligado' : 'Ativar som'}</span>
          </button>
        ) : null}
        <button type="button" className="ppi__skip" onClick={skip}>
          Pular introdução
        </button>
      </div>
    </div>
  )
}
