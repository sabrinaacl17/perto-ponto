// Gera src/intro/rondonia.geo.ts: a cartografia usada na animação de introdução (/intro).
//   - Contorno do estado: IBGE, API de Malhas v3 (qualidade intermediária)
//   - Divisas dos 52 municípios: IBGE (a mesma malha do mapa do site, public/geo/ro-municipios.geojson)
//   - Sedes municipais: DATASUS, Base Territorial (tb_municip: NU_LATITUD / NU_LONGIT)
//   - Meridianos e paralelos: graus inteiros reais
//   - Foco das conexões: centro geográfico do estado (centroide do limite do IBGE), não uma cidade
// Simplificação Douglas-Peucker com tolerância abaixo de 1 px na tela (só reduz vértices).
// Uso: npm run data:intro
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()
const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8').replace(/^﻿/, ''))

const state = readJson('data/raw/ibge_malha_estado_intermediaria.geojson')
const munis = readJson('public/geo/ro-municipios.geojson')

// ---------------------------------------------------------------- sedes (DATASUS)
const csv = readFileSync(join(ROOT, 'data/raw/datasus/base/tb_municip.csv'), 'latin1').split(/\r?\n/)
const head = csv[0].split(';')
const col = (name) => head.indexOf(name)
const seatsByCode = new Map()
for (const line of csv.slice(1)) {
  if (!line.trim()) continue
  const f = line.split(';')
  const code = f[col('CO_MUNICDV')]
  if (!code?.startsWith('11')) continue
  const lat = Number(f[col('NU_LATITUD')].replace(',', '.'))
  const lng = Number(f[col('NU_LONGIT')].replace(',', '.'))
  if (Number.isFinite(lat) && Number.isFinite(lng)) seatsByCode.set(code, { lat, lng })
}

// ---------------------------------------------------------------- projeção
const polygonsOf = (geom) => (geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates)
const ring0 = polygonsOf(state.features[0].geometry)[0][0]
let lonMin = Infinity, lonMax = -Infinity, latMin = Infinity, latMax = -Infinity
for (const [lon, lat] of ring0) { lonMin = Math.min(lonMin, lon); lonMax = Math.max(lonMax, lon); latMin = Math.min(latMin, lat); latMax = Math.max(latMax, lat) }
const kx = Math.cos(((latMin + latMax) / 2) * Math.PI / 180)
const W = 1000
const S = W / ((lonMax - lonMin) * kx)
const H = (latMax - latMin) * S
const PAD = 24
const px = (lon) => (lon - lonMin) * kx * S
const py = (lat) => (latMax - lat) * S
const r1 = (v) => Math.round(v * 10) / 10

function simplify(points, tol) {
  if (points.length < 4) return points
  const keep = new Uint8Array(points.length)
  keep[0] = keep[points.length - 1] = 1
  const stack = [[0, points.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()
    if (b - a < 2) continue
    const [ax, ay] = points[a], [bx, by] = points[b]
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy)
    let best = -1, idx = -1
    for (let i = a + 1; i < b; i++) {
      // Anel fechado: início e fim coincidem, então mede a distância ao ponto inicial
      const d = len > 1e-9
        ? Math.abs(dy * (points[i][0] - ax) - dx * (points[i][1] - ay)) / len
        : Math.hypot(points[i][0] - ax, points[i][1] - ay)
      if (d > best) { best = d; idx = i }
    }
    if (best > tol) { keep[idx] = 1; stack.push([a, idx], [idx, b]) }
  }
  return points.filter((_, i) => keep[i])
}
const project = (ring, tol) => simplify(ring.map(([lon, lat]) => [px(lon), py(lat)]), tol)

/** Caminho absoluto com uma casa decimal (contorno do estado). */
const absPath = (pts) => 'M' + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L') + 'Z'

/** Caminho relativo em inteiros (divisas): arredonda a posição absoluta e grava só as diferenças. */
let vertices = 0
function relPath(pts) {
  const q = pts.map(([x, y]) => [Math.round(x), Math.round(y)])
  let d = `M${q[0][0]} ${q[0][1]}`
  for (let i = 1; i < q.length; i++) {
    const dx = q[i][0] - q[i - 1][0], dy = q[i][1] - q[i - 1][1]
    if (dx === 0 && dy === 0) continue
    d += `l${dx}${dy < 0 ? dy : ' ' + dy}`
    vertices++
  }
  return d + 'z'
}

const OUTLINE = polygonsOf(state.features[0].geometry).map((poly) => absPath(project(poly[0], 0.3))).join('')
const BORDERS = munis.features
  .flatMap((f) => polygonsOf(f.geometry).flatMap((poly) => poly.map((ring) => relPath(project(ring, 0.8)))))
  .join('')

// ---------------------------------------------------------------- sedes e foco
const seats = munis.features.map((f) => {
  const id = String(f.properties.id)
  const s = seatsByCode.get(id)
  if (!s) throw new Error(`Sede sem coordenada no DATASUS: ${f.properties.name} (${id})`)
  return { id, name: f.properties.name, lat: s.lat, lng: s.lng, x: r1(px(s.lng)), y: r1(py(s.lat)) }
})
if (seats.length !== 52) throw new Error(`Esperava 52 sedes, encontrei ${seats.length}`)
// Centroide (média ponderada pela área) do anel externo do limite estadual
let area = 0, cLon = 0, cLat = 0
for (let i = 0; i < ring0.length - 1; i++) {
  const [x0, y0] = ring0[i], [x1, y1] = ring0[i + 1]
  const f = x0 * y1 - x1 * y0
  area += f; cLon += (x0 + x1) * f; cLat += (y0 + y1) * f
}
area /= 2; cLon /= 6 * area; cLat /= 6 * area
const focal = { id: 'centro', name: 'Centro geográfico de Rondônia', lat: Math.round(cLat * 1e4) / 1e4, lng: Math.round(cLon * 1e4) / 1e4, x: r1(px(cLon)), y: r1(py(cLat)) }
const dist = (s) => Math.hypot(s.x - focal.x, s.y - focal.y)
const maxD = Math.max(...seats.map(dist))
const SEATS = seats.map((s) => ({ id: s.id, name: s.name, x: s.x, y: s.y, rank: Math.round((dist(s) / maxD) * 1000) / 1000 }))

// Conexões simbólicas: em 12 setores ao redor do foco, a sede de distância mediana em cada setor
const sectors = Array.from({ length: 12 }, () => [])
for (const s of seats) {
  if (dist(s) < 30) continue
  const ang = Math.atan2(s.y - focal.y, s.x - focal.x)
  sectors[Math.floor(((ang + Math.PI) / (2 * Math.PI)) * 12) % 12].push(s)
}
const ARCS = sectors.filter((list) => list.length).map((list) => {
  list.sort((a, b) => dist(a) - dist(b))
  const s = list[Math.floor((list.length - 1) / 2)]
  const mx = (s.x + focal.x) / 2, my = (s.y + focal.y) / 2
  const dx = focal.x - s.x, dy = focal.y - s.y, len = Math.hypot(dx, dy)
  const cx = mx - (dy / len) * len * 0.2, cy = my + (dx / len) * len * 0.2
  return { from: s.id, d: `M${s.x} ${s.y}Q${r1(cx)} ${r1(cy)} ${focal.x} ${focal.y}` }
})

// ---------------------------------------------------------------- meridianos e paralelos (reais)
const GRATICULE = []
for (let lon = Math.ceil(lonMin); lon <= Math.floor(lonMax); lon++) {
  const x = r1(px(lon)), y0 = r1(py(latMax + 0.22)), y1 = r1(py(latMin - 0.22))
  GRATICULE.push({ d: `M${x} ${y0}V${y1}`, label: `${-lon}° O`, x, y: r1(y0 - 8), anchor: 'middle' })
}
for (let lat = Math.ceil(latMin); lat <= Math.floor(latMax); lat++) {
  const y = r1(py(lat)), x0 = r1(px(lonMin - 0.22)), x1 = r1(px(lonMax + 0.22))
  GRATICULE.push({ d: `M${x0} ${y}H${x1}`, label: `${-lat}° S`, x: r1(x0 - 8), y: r1(y + 3.5), anchor: 'end' })
}

// ---------------------------------------------------------------- saída
const out = `// Gerado por scripts/data/build-intro-geo.mjs. Não editar à mão (rode: npm run data:intro).
// Contorno: IBGE, API de Malhas v3 (estado 11, qualidade intermediária).
// Divisas municipais: IBGE (public/geo/ro-municipios.geojson). Sedes: DATASUS, Base Territorial.
// Projeção equirretangular local (fator ${r1(kx * 1000) / 1000} na longitude). Unidades do viewBox.

export const MAP_VIEWBOX = { x: ${-PAD}, y: ${-PAD}, w: ${r1(W + 2 * PAD)}, h: ${r1(H + 2 * PAD)} }

/** Limite estadual de Rondônia. */
export const OUTLINE = ${JSON.stringify(OUTLINE)}

/** Divisas dos 52 municípios (caminho relativo, inteiros). */
export const BORDERS = ${JSON.stringify(BORDERS)}

/** Meridianos e paralelos reais (graus inteiros), com a posição do rótulo. */
export const GRATICULE: { d: string; label: string; x: number; y: number; anchor: 'middle' | 'end' }[] = ${JSON.stringify(GRATICULE)}

/** Sedes dos 52 municípios. rank = distância ao centro do estado (0 a 1). Não são estabelecimentos de saúde. */
export const SEATS: { id: string; name: string; x: number; y: number; rank: number }[] = ${JSON.stringify(SEATS)}

/** Centro geográfico do estado, calculado do limite oficial. Não é uma cidade nem um serviço. */
export const FOCAL = ${JSON.stringify(focal)}

/** Conexões simbólicas das sedes até o centro. Não representam rotas nem tempos de deslocamento. */
export const ARCS: { from: string; d: string }[] = ${JSON.stringify(ARCS)}
`
writeFileSync(join(ROOT, 'src/intro/rondonia.geo.ts'), out)
console.log(`ok: ${(out.length / 1024).toFixed(0)} KB · ${vertices} vértices nas divisas · ${ARCS.length} conexões · viewBox ${W}×${r1(H)}`)
