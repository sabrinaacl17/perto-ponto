// Recorta os 26 ícones da imagem de referência aprovada (09/12/2026), sem redesenho: só converte o fundo em transparência.
// Uso: node scripts/render/recortar-icones.mjs <referencia.webp> public/brand/perto-ponto-logo-original.jpg src/assets/especialidades
import { chromium } from 'playwright'
import fs from 'node:fs'
const [src, logo, outDir] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'msedge' })
const p = await b.newPage()
await p.setContent('<html><body></body></html>')
const toData = (f, mime) => `data:${mime};base64,${fs.readFileSync(f).toString('base64')}`
const keys = ['pele','cerebro','olho','ouvido','nariz','dente','tireoide','coracao','pulmoes','mama','estomago','figado','intestino','rins','bexiga','utero','osso','articulacoes','vasos','coluna-cerebro','face','mente','crianca','estetoscopio','familia','raio-x']
const res = await p.evaluate(async ({ src, logo, keys }) => {
  const load = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u })
  const img = await load(src)
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
  const x = c.getContext('2d'); x.drawImage(img, 0, 0)
  const W = img.width, H = img.height, d = x.getImageData(0, 0, W, H).data
  const lum = (i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
  // colunas e linhas dos cartões (detectadas pelo conteúdo escuro na faixa do ícone)
  const cols = [[30, 175], [410, 560], [790, 935], [1168, 1315]]
  const rows = [[25, 158], [175, 308], [322, 452], [464, 590], [602, 726], [740, 852], [860, 966]]
  const out = []
  let k = 0
  for (const [y0, y1] of rows) for (const [x0, x1] of cols) {
    if (k >= keys.length) break
    let minX = 1e9, minY = 1e9, maxX = -1, maxY = -1
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      const i = (yy * W + xx) * 4
      if (lum(i) < 150) { minX = Math.min(minX, xx); maxX = Math.max(maxX, xx); minY = Math.min(minY, yy); maxY = Math.max(maxY, yy) }
    }
    const pad = 3
    minX -= pad; minY -= pad; maxX += pad; maxY += pad
    const w = maxX - minX + 1, h = maxY - minY + 1, s = Math.max(w, h)
    const ox = minX - Math.floor((s - w) / 2), oy = minY - Math.floor((s - h) / 2)
    // fundo local: mediana dos pixels claros do recorte
    const lights = []
    for (let yy = oy; yy < oy + s; yy++) for (let xx = ox; xx < ox + s; xx++) { const L = lum((yy * W + xx) * 4); if (L > 200) lights.push(L) }
    lights.sort((a, b) => a - b); const bg = lights[Math.floor(lights.length / 2)] ?? 240
    const ink = 45
    const oc = document.createElement('canvas'); oc.width = s; oc.height = s
    const ox2 = oc.getContext('2d'); const od = ox2.createImageData(s, s)
    for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s; xx++) {
      const i = ((oy + yy) * W + (ox + xx)) * 4, o = (yy * s + xx) * 4
      let a = (bg - lum(i)) / (bg - ink); a = Math.max(0, Math.min(1, a))
      a = a < 0.06 ? 0 : a > 0.94 ? 1 : a
      od.data[o] = 3; od.data[o + 1] = 36; od.data[o + 2] = 67; od.data[o + 3] = Math.round(a * 255)
    }
    ox2.putImageData(od, 0, 0)
    out.push({ key: keys[k], box: [ox, oy, s], bg: Math.round(bg), url: oc.toDataURL('image/png') })
    k++
  }
  // cores da logo
  const li = await load(logo)
  const lc = document.createElement('canvas'); lc.width = li.width; lc.height = li.height
  const lx = lc.getContext('2d'); lx.drawImage(li, 0, 0)
  const ld = lx.getImageData(0, 0, li.width, li.height).data
  const hist = {}
  for (let i = 0; i < ld.length; i += 4 * 7) {
    const r = ld[i] >> 3, g = ld[i + 1] >> 3, bb = ld[i + 2] >> 3
    const key = `${r},${g},${bb}`; hist[key] = (hist[key] || 0) + 1
  }
  const top = Object.entries(hist).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => [k.split(',').map((v) => (+v << 3) + 4), n])
  return { out, top }
}, { src: toData(src, 'image/webp'), logo: toData(logo, 'image/jpeg'), keys })
for (const r of res.out) { fs.writeFileSync(`${outDir}/${r.key}.png`, Buffer.from(r.url.split(',')[1], 'base64')); console.log(r.key, r.box.join(' '), 'bg', r.bg) }
console.log(JSON.stringify(res.top))
await b.close()
