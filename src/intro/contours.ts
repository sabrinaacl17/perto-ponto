/**
 * Curvas de nível DECORATIVAS do fundo da introdução.
 * São desenho, não cartografia: não representam relevo real nem localização alguma.
 * Geradas com semente fixa, então o desenho é sempre o mesmo.
 */
export const CONTOUR_VIEWBOX = { w: 1600, h: 1000 }

function prng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function closedSmooth(pts: [number, number][]): string {
  const n = pts.length
  const f = (v: number) => Math.round(v)
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`
  }
  return d + 'Z'
}

function build(): string[] {
  const rand = prng(20261209)
  const out: string[] = []
  // [centro x, centro y, anéis, espaçamento]: morros nos cantos, longe do centro da tela
  const hills: [number, number, number, number][] = [
    [170, 860, 10, 44],
    [1430, 170, 11, 42],
    [1260, 960, 7, 50],
    [470, 90, 6, 46],
  ]
  for (const [cx, cy, rings, step] of hills) {
    const harm = Array.from({ length: 4 }, (_, k) => ({ a: (0.05 + rand() * 0.07) / (k + 1), ph: rand() * Math.PI * 2 }))
    for (let r = 1; r <= rings; r++) {
      const R = step * r
      const pts: [number, number][] = []
      for (let i = 0; i < 32; i++) {
        const t = (i / 32) * Math.PI * 2
        let m = 1
        harm.forEach((h, k) => { m += h.a * Math.sin((k + 2) * t + h.ph + r * 0.13) })
        pts.push([cx + Math.cos(t) * R * m * 1.2, cy + Math.sin(t) * R * m])
      }
      out.push(closedSmooth(pts))
    }
  }
  return out
}

export const CONTOURS = build()
