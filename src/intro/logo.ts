/**
 * Logo ORIGINAL do Perto Ponto (arquivo enviado pela marca: JPG 6250 × 6250 px, fundo branco).
 * O arquivo é usado byte a byte, sem nenhuma alteração. A animação só revela partes dele
 * (recortes e máscaras) e termina exibindo a imagem inteira, idêntica ao original.
 *
 * Medidas obtidas por análise de pixels, na escala de 2400 unidades (1 unidade = 2,604 px do arquivo).
 * Cores medidas: marinho #032443, dourado #D1A44F, cinza da divisória #8F8F8F.
 */
export const LOGO_SRC = '/brand/perto-ponto-logo-original.jpg'
export const LOGO_SHA256 = '8d1f939a6cc3858d85727fed1549497240ce36387d95492a4708279d858afe4b'
export const LOGO_UNITS = 2400
export const BRAND = { navy: '#032443', gold: '#D1A44F', gray: '#8F8F8F' } as const

export interface Rect { x: number; y: number; w: number; h: number }
export interface Pt { x: number; y: number }

// Recorte exibido: conteúdo da logo (x 486–2129, y 720–1681) com margem, centrado no conteúdo.
const ORIGIN: Pt = { x: 446, y: 690 }
export const CROP = { w: 1723, h: 1021 }
/** Posição da imagem inteira dentro do recorte (coordenadas do viewBox começam em 0,0). */
export const IMAGE_AT: Pt = { x: -ORIGIN.x, y: -ORIGIN.y }

const rect = (x: number, y: number, w: number, h: number): Rect => ({ x: x - ORIGIN.x, y: y - ORIGIN.y, w, h })
const pt = (x: number, y: number): Pt => ({ x: x - ORIGIN.x, y: y - ORIGIN.y })

/** Centro do conteúdo (= centro do recorte). */
export const CONTENT_CENTER = pt(1307.5, 1200.5)

// Regiões, com folga, sem sobreposição entre si
export const SYMBOL_BOX = rect(474, 819, 591, 664) // estetoscópio + pino
export const PIN_BOX = rect(852, 1029, 205, 283) // pino dourado (dentro do símbolo)
export const DIVIDER_BOX = rect(1188, 712, 25, 977)
export const PERTO_BOX = rect(1347, 962, 640, 163)
export const PONTO_BOX = rect(1348, 1131, 793, 170)

export const SYMBOL_CENTER = pt(769.5, 1151)
export const PIN_TIP = pt(954.5, 1308)
export const PIN_HEAD = pt(954.5, 1131) // centro do ponto marinho do pino (raio ≈ 42)
export const PIN_DOT_R = 47
export const DIVIDER_MID_Y = 1200.5 - ORIGIN.y

/** Linha central do tubo do estetoscópio, do pino até cada oliva (medida no arquivo). */
const TUBE_COMMON: [number, number][] = [
  [955, 1306], [953, 1338], [941, 1369], [921, 1399], [895, 1423], [864, 1441], [830, 1451], [795, 1451],
  [757, 1441], [723, 1420], [698, 1394], [681, 1366], [671, 1336], [668, 1302], [667.5, 1262], [667.5, 1222], [667, 1192],
]
const TUBE_LEFT: [number, number][] = [
  [643, 1179], [616, 1164], [591, 1142], [567, 1117], [547, 1091], [531, 1063], [519, 1033], [510, 1001],
  [505, 969], [504, 940], [509, 913], [523, 891], [546, 875], [576, 865], [607, 857],
]
const TUBE_RIGHT: [number, number][] = [
  [690, 1180], [715, 1168], [739, 1153], [760, 1135], [777, 1112], [792, 1086], [804, 1061], [815, 1036],
  [823, 1010], [829, 984], [832, 955], [831, 928], [825, 904], [809, 886], [785, 873], [757, 864], [727, 857],
]

/** Curva suave (Catmull-Rom convertida em Bézier cúbica) passando pelos pontos. */
export function smoothPath(points: [number, number][]): string {
  const p = points.map(([x, y]) => [x - ORIGIN.x, y - ORIGIN.y] as const)
  const f = (v: number) => Math.round(v * 10) / 10
  let d = `M${f(p[0][0])} ${f(p[0][1])}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`
  }
  return d
}

export const TUBE_TO_LEFT = smoothPath([...TUBE_COMMON, ...TUBE_LEFT])
export const TUBE_TO_RIGHT = smoothPath([...TUBE_COMMON, ...TUBE_RIGHT])
/** Largura do traço da máscara: o tubo tem ≈ 34 unidades e as olivas, ≈ 48. */
export const TUBE_MASK_WIDTH = 78
