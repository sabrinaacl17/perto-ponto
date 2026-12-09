/**
 * Linha do tempo da introdução (Web Animations API, sem dependências).
 * Todas as animações começam juntas e usam atraso próprio, então um único relógio comanda a cena:
 * dá para pausar, avançar até um quadro (?quadro=ms) ou pular para o fim.
 *
 * Roteiro (ms):
 *   0–1700     Território: curvas de nível, plano inclinado do mapa, contorno do estado (IBGE)
 *   1000–2260  As 52 sedes municipais surgem a partir do centro do estado; conexões simbólicas convergem
 *   1550       O ponto dourado aparece no centro geográfico, onde as conexões se encontram
 *   2150–2950  Mergulho da câmera no ponto; o fundo fica branco
 *   2650–3220  O ponto vira o pino da logo (corte por correspondência)
 *   3000–4000  O ponto marinho preenche o pino, pulso dourado, o tubo do estetoscópio se desenha
 *   3900–5230  O símbolo assume a posição da logo; divisória cresce; PERTO e PONTO entram
 *   5240       A imagem inteira do arquivo original substitui as partes (quadro final idêntico)
 *   5100–5800  Slogan e botões
 */
import { FOCAL, MAP_VIEWBOX } from './rondonia.geo'
import { CONTENT_CENTER, CROP, DIVIDER_MID_Y, PERTO_BOX, PIN_HEAD, PIN_TIP, PONTO_BOX, SYMBOL_CENTER } from './logo'

export const INTRO_DURATION = 5800
/**
 * Instante em que a logo precisa estar carregada. Se não estiver (conexão lenta), a cena espera aqui,
 * com o mapa inteiro na tela e o ponto pulsando, e só mergulha quando a imagem chegar.
 */
export const LOGO_NEEDED_AT = 2150
/** Escala do símbolo enquanto é desenhado no centro da tela. */
export const SYMBOL_START_SCALE = 1.3
export const WIPE_FEATHER = 180

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)'
const EASE_DRAW = 'cubic-bezier(0.45, 0, 0.25, 1)'
const EASE_DIVE = 'cubic-bezier(0.55, 0, 0.8, 0.25)'

export interface IntroLayout {
  /** Ponta do pino na tela, no início do desenho do símbolo (px, relativo à cena). */
  tip: { x: number; y: number }
  plane: { left: number; top: number; width: number; height: number; originX: number; originY: number }
}

/** Mede a logo já posicionada e calcula onde o mapa e o ponto precisam ficar. */
export function computeLayout(root: HTMLElement, logo: SVGSVGElement): IntroLayout {
  const box = root.getBoundingClientRect()
  const r = logo.getBoundingClientRect()
  const k = r.width / CROP.w
  const s0 = SYMBOL_START_SCALE
  const tipX = CONTENT_CENTER.x + s0 * (PIN_TIP.x - SYMBOL_CENTER.x)
  const tipY = CONTENT_CENTER.y + s0 * (PIN_TIP.y - SYMBOL_CENTER.y)
  const tip = { x: r.left - box.left + tipX * k, y: r.top - box.top + tipY * k }

  const vw = box.width, vh = box.height
  // Na tela em pé, limita a largura para a silhueta inteira do estado caber dos dois lados do ponto.
  const fx = (FOCAL.x - MAP_VIEWBOX.x) / MAP_VIEWBOX.w
  const width =
    vw >= vh
      ? Math.min(vw * 0.9, vh * 1.3, 1120)
      : Math.min(vw * 1.3, vh * 0.8, (tip.x - 6) / fx, (vw - tip.x - 6) / (1 - fx))
  const height = (width * MAP_VIEWBOX.h) / MAP_VIEWBOX.w
  const originX = fx * width
  const originY = ((FOCAL.y - MAP_VIEWBOX.y) / MAP_VIEWBOX.h) * height
  return { tip, plane: { left: tip.x - originX, top: tip.y - originY, width, height, originX, originY } }
}

export function applyLayout(root: HTMLElement, L: IntroLayout) {
  const plane = root.querySelector<HTMLElement>('[data-a="plane"]')
  const point = root.querySelector<HTMLElement>('[data-a="point-anchor"]')
  if (plane) {
    Object.assign(plane.style, {
      left: `${L.plane.left}px`,
      top: `${L.plane.top}px`,
      width: `${L.plane.width}px`,
      height: `${L.plane.height}px`,
      transformOrigin: `${L.plane.originX}px ${L.plane.originY}px`,
    })
    // px de tela por unidade do mapa: mantém as espessuras de linha constantes em qualquer tela
    plane.style.setProperty('--k', String(L.plane.width / MAP_VIEWBOX.w))
  }
  if (point) Object.assign(point.style, { left: `${L.tip.x}px`, top: `${L.tip.y}px` })
}

type Frame = [t: number, value: Keyframe, easing?: string]

/** Uma animação por elemento e propriedade, com quadros-chave em tempo absoluto. */
function track(el: Element | null, frames: Frame[]): Animation | null {
  if (!el) return null
  const t0 = frames[0][0]
  const span = Math.max(1, frames[frames.length - 1][0] - t0)
  const keyframes = frames.map(([t, value, easing]) => ({ ...value, offset: (t - t0) / span, easing: easing ?? 'linear' }))
  return el.animate(keyframes, { delay: t0, duration: span, fill: 'both' })
}

const about = (p: { x: number; y: number }, sx: number, sy = sx) =>
  `translate(${p.x}px, ${p.y}px) scale(${sx}, ${sy}) translate(${-p.x}px, ${-p.y}px)`

export interface Timeline {
  seek(ms: number): void
  pause(): void
  play(): void
  finish(): void
  cancel(): void
  /** Encerra as animações deixando o quadro final estático (libera as camadas de composição). */
  settle(): void
  time(): number
  finished: Promise<void>
}

export function buildTimeline(root: HTMLElement): Timeline {
  const q = (name: string) => root.querySelector(`[data-a="${name}"]`)
  const qa = (name: string) => Array.from(root.querySelectorAll(`[data-a="${name}"]`))
  const list: (Animation | null)[] = []
  const add = (el: Element | null, frames: Frame[]) => list.push(track(el, frames))

  // ---------------------------------------------------------------- território
  // opacidade inicial mínima (não zero): as camadas já são rasterizadas na pré-rolagem, paradas
  add(q('contours'), [[0, { opacity: 0.001 }], [900, { opacity: 1 }], [2200, { opacity: 1 }], [3100, { opacity: 0.55 }]])
  add(q('contours-drift'), [
    [0, { transform: 'translate3d(1.2%, 1.6%, 0) scale(1.08)' }, 'cubic-bezier(0.3, 0, 0.25, 1)'],
    [INTRO_DURATION, { transform: 'translate3d(0, 0, 0) scale(1)' }],
  ])

  const tilt = (rx: number, rz: number, s: number, ty = 0) =>
    `translateY(${ty}px) perspective(1400px) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${s})`
  add(q('plane'), [
    [0, { transform: tilt(64, -16, 0.86, 44) }, EASE_OUT],
    [1700, { transform: tilt(52, -9, 1) }],
    [2150, { transform: tilt(52, -9, 1) }, EASE_DIVE],
    [2950, { transform: tilt(30, -3, 3.4) }],
  ])
  add(q('plane-fade'), [[0, { opacity: 0.001 }], [600, { opacity: 1 }], [2300, { opacity: 1 }], [2850, { opacity: 0 }]])
  add(q('outline'), [[150, { strokeDashoffset: '1px' }, EASE_IN_OUT], [1350, { strokeDashoffset: '0px' }]])
  add(q('graticule'), [[450, { opacity: 0 }], [1300, { opacity: 1 }]])
  add(q('borders'), [[700, { opacity: 0 }], [1500, { opacity: 1 }]])
  add(q('land'), [[850, { opacity: 0 }], [1600, { opacity: 1 }]])
  for (const seat of qa('seat')) {
    const t = 1000 + Number((seat as SVGElement).dataset.rank) * 650
    add(seat, [
      [t, { transform: 'scale(0)', opacity: 0 }, EASE_OUT],
      [t + 260, { transform: 'scale(1.4)', opacity: 1 }, 'ease-in-out'],
      [t + 440, { transform: 'scale(1)', opacity: 1 }],
    ])
  }
  qa('arc').forEach((arc, i) => {
    add(arc, [[1350 + i * 35, { strokeDashoffset: '1px' }, EASE_IN_OUT], [1910 + i * 35, { strokeDashoffset: '0px' }]])
  })
  add(q('arcs'), [[2150, { opacity: 1 }], [2500, { opacity: 0 }]])
  add(q('caption'), [
    [700, { opacity: 0, transform: 'translateY(6px)' }, EASE_OUT],
    [1200, { opacity: 1, transform: 'translateY(0px)' }],
    [2000, { opacity: 1, transform: 'translateY(0px)' }],
    [2350, { opacity: 0, transform: 'translateY(0px)' }],
  ])

  // ---------------------------------------------------------------- o ponto e o mergulho
  add(q('point'), [
    [1550, { transform: 'scale(0)', opacity: 0 }, EASE_OUT],
    [1800, { transform: 'scale(1.3)', opacity: 1 }, 'ease-in-out'],
    [1960, { transform: 'scale(1)', opacity: 1 }],
    [2650, { transform: 'scale(1)', opacity: 1 }, 'ease-in'],
    [2850, { transform: 'scale(0)', opacity: 0 }],
  ])
  qa('ripple').forEach((ripple, i) => {
    const t = 1700 + i * 320
    add(ripple, [
      [t, { transform: 'scale(1)', opacity: 0 }],
      [t + 60, { transform: 'scale(1.5)', opacity: 0.6 }, EASE_OUT],
      [t + 1050, { transform: 'scale(7)', opacity: 0 }],
    ])
  })
  add(q('veil'), [[2150, { opacity: 0 }], [3000, { opacity: 1 }]])

  // ---------------------------------------------------------------- a marca (arquivo original)
  const s0 = SYMBOL_START_SCALE
  const from = `translate(${CONTENT_CENTER.x - s0 * SYMBOL_CENTER.x}px, ${CONTENT_CENTER.y - s0 * SYMBOL_CENTER.y}px) scale(${s0})`
  add(q('symbol'), [
    [0, { transform: from }],
    [3900, { transform: from }, EASE_IN_OUT],
    [4600, { transform: 'translate(0px, 0px) scale(1)' }],
  ])
  add(q('pin'), [
    [2650, { transform: about(PIN_TIP, 0.05), opacity: 0 }, 'cubic-bezier(0.3, 0, 0.2, 1)'],
    [2790, { transform: about(PIN_TIP, 0.72), opacity: 1 }, 'cubic-bezier(0.2, 0, 0.2, 1)'],
    [2960, { transform: about(PIN_TIP, 1.12), opacity: 1 }, 'ease-in-out'],
    [3100, { transform: about(PIN_TIP, 0.97), opacity: 1 }, 'ease-in-out'],
    [3220, { transform: about(PIN_TIP, 1), opacity: 1 }],
  ])
  add(q('pin-dot'), [[3000, { transform: about(PIN_HEAD, 0) }, EASE_OUT], [3360, { transform: about(PIN_HEAD, 1) }]])
  add(q('halo'), [
    [3050, { transform: about(PIN_HEAD, 0.6), opacity: 0 }, EASE_OUT],
    [3380, { transform: about(PIN_HEAD, 1), opacity: 1 }, 'ease-in'],
    [3950, { transform: about(PIN_HEAD, 1.3), opacity: 0 }],
  ])
  add(q('ring'), [
    [3100, { transform: about(PIN_HEAD, 0.5), opacity: 0 }],
    [3160, { transform: about(PIN_HEAD, 0.62), opacity: 0.7 }, EASE_OUT],
    [4050, { transform: about(PIN_HEAD, 2.1), opacity: 0 }],
  ])
  for (const tube of qa('tube')) {
    add(tube, [[3100, { strokeDashoffset: '1px' }, EASE_DRAW], [3950, { strokeDashoffset: '0px' }]])
  }
  add(q('tube-all'), [[3900, { opacity: 0 }], [4050, { opacity: 1 }]])
  add(q('divider'), [
    // começa só depois que o símbolo passou pela posição da divisória
    [4350, { transform: about({ x: 0, y: DIVIDER_MID_Y }, 1, 0), opacity: 0 }, EASE_OUT],
    [4900, { transform: about({ x: 0, y: DIVIDER_MID_Y }, 1, 1), opacity: 1 }],
  ])
  const word = (name: string, wipe: string, width: number, t: number) => {
    add(q(name), [[t, { transform: 'translate(-30px, 0px)' }, EASE_OUT], [t + 650, { transform: 'translate(0px, 0px)' }]])
    add(q(wipe), [[t, { transform: `translateX(${-(width + WIPE_FEATHER)}px)` }, EASE_OUT], [t + 600, { transform: 'translateX(0px)' }]])
  }
  word('perto', 'perto-wipe', PERTO_BOX.w, 4450)
  word('ponto', 'ponto-wipe', PONTO_BOX.w, 4580)

  // Troca instantânea pela imagem inteira: o quadro final é o arquivo original, sem recortes.
  add(q('parts'), [[5240, { opacity: 1 }], [5241, { opacity: 0 }]])
  add(q('full'), [[5240, { opacity: 0 }], [5241, { opacity: 1 }]])

  add(q('slogan'), [[5100, { opacity: 0, transform: 'translateY(10px)' }, EASE_OUT], [5600, { opacity: 1, transform: 'translateY(0px)' }]])
  add(q('actions'), [
    [5300, { opacity: 0, transform: 'translateY(10px)', visibility: 'hidden' }, EASE_OUT],
    [INTRO_DURATION, { opacity: 1, transform: 'translateY(0px)', visibility: 'visible' }],
  ])

  const anims = list.filter((a): a is Animation => a !== null)
  const finished = Promise.all(anims.map((a) => a.finished)).then(() => undefined)
  finished.catch(() => undefined) // cancelamento (repetir, sair) não é erro

  return {
    seek: (ms) => anims.forEach((a) => { a.currentTime = ms }),
    pause: () => anims.forEach((a) => a.pause()),
    play: () => anims.forEach((a) => a.play()),
    finish: () => anims.forEach((a) => a.finish()),
    cancel: () => anims.forEach((a) => a.cancel()),
    // Os estilos-base (intro.css) já são o quadro final: basta encerrar as animações.
    // (commitStyles não é usado: no Chrome ele grava o valor errado em animações curtas.)
    settle: () => anims.forEach((a) => a.cancel()),
    time: () => Number(anims[0]?.currentTime ?? 0),
    finished,
  }
}
