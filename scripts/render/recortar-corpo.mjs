// Recorta o corpo 3D da imagem de referência enviada pela direção criativa (09/12/2026), sem
// alterar o corpo. A área do cartão "Heart" da referência (que cobre parte da perna direita) é
// preenchida com a cor do fundo da própria imagem; no site, o cartão selecionado ocupa
// exatamente esse lugar, como no modelo.
// Uso: node scripts/render/recortar-corpo.mjs <referencia.png> src/assets/explorer/corpo-referencia.webp
import { chromium } from 'playwright'
import fs from 'node:fs'
const [src, out] = process.argv.slice(2)
export const CROP = { x: 60, y: 270, w: 385, h: 760 }
const CARD = { x0: 257, y0: 678, x1: 445, y1: 962, bgX: 452 }
const b = await chromium.launch({ channel: 'msedge' })
const p = await b.newPage()
const url = await p.evaluate(async ({ u, CROP, CARD }) => {
  const i = await new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = u })
  const c = document.createElement('canvas'); c.width = i.width; c.height = i.height
  const x = c.getContext('2d'); x.drawImage(i, 0, 0)
  const img = x.getImageData(0, 0, i.width, i.height); const d = img.data, W = i.width
  for (let yy = CARD.y0; yy <= CARD.y1; yy++) {
    const s = (yy * W + CARD.bgX) * 4
    for (let xx = CARD.x0; xx <= CARD.x1; xx++) { const o = (yy * W + xx) * 4; d[o] = d[s]; d[o + 1] = d[s + 1]; d[o + 2] = d[s + 2] }
  }
  x.putImageData(img, 0, 0)
  const oc = document.createElement('canvas'); oc.width = CROP.w; oc.height = CROP.h
  oc.getContext('2d').drawImage(c, CROP.x, CROP.y, CROP.w, CROP.h, 0, 0, CROP.w, CROP.h)
  return oc.toDataURL('image/webp', 0.92)
}, { u: 'data:image/png;base64,' + fs.readFileSync(src).toString('base64'), CROP, CARD })
fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'))
await b.close()
