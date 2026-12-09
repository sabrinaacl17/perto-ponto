// Renderiza um shader de modelo procedural (SDF) num PNG ou WebP com fundo transparente.
// Uso: node scripts/render/renderizar.mjs <shader.frag> <saida.webp> <largura> <altura> "<x0,y0,x1,y1>" [cena]
// Corpo: node scripts/render/renderizar.mjs scripts/render/corpo.frag src/assets/explorer/corpo.webp 900 1860 "-0.45,-0.03,0.45,1.83"
// Órgãos (cena 0 a 11): ... scripts/render/orgaos.frag src/assets/explorer/<nome>.webp 360 360 "-0.5,-0.5,0.5,0.5" <cena>
import { chromium } from 'playwright'
import fs from 'node:fs'
const [frag, out, W, H, view] = process.argv.slice(2)
const src = fs.readFileSync(frag, 'utf8')
const b = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
const p = await b.newPage()
await p.setContent('<canvas id=c></canvas>')
const url = await p.evaluate(({ src, W, H, view, scene, fmt }) => {
  const c = document.getElementById('c'); c.width = W; c.height = H
  const gl = c.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: true, alpha: true })
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o }
  const pr = gl.createProgram()
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'))
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, src)); gl.linkProgram(pr); gl.useProgram(pr)
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.uniform2f(gl.getUniformLocation(pr, 'uRes'), W, H)
  gl.uniform4f(gl.getUniformLocation(pr, 'uView'), ...view.split(',').map(Number)); const us = gl.getUniformLocation(pr, 'uScene'); if (us) gl.uniform1f(us, scene)
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.finish()
  return c.toDataURL(fmt, 0.9)
}, { src, W: +W, H: +H, view, scene: +(process.argv[7] ?? 0), fmt: out.endsWith('.webp') ? 'image/webp' : 'image/png' })
fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'))
await b.close()
