// Corpo humano em vista frontal, com volume suave (azul-claro, branco e cinza) e órgãos em traço fino.
// Desenho próprio, simétrico: a metade direita é espelhada para formar a esquerda.

type Seg = [number, number, number, number, number, number]

/** Metade do contorno (lado direito da figura, x ≥ 120), do pescoço até o centro do quadril. */
const START: [number, number] = [131, 78]
const HALF: Seg[] = [
  [131, 88, 132, 95, 136, 99], // pescoço
  [146, 104, 160, 105, 171, 110], // ombro
  [183, 115, 189, 125, 190, 139], // deltoide
  [192, 160, 193, 180, 195, 200], // braço, lado externo
  [197, 222, 200, 240, 203, 258], // antebraço
  [206, 272, 209, 284, 210, 296], // punho
  [213, 306, 214, 318, 210, 328], // mão
  [207, 336, 200, 338, 197, 330], // dedos
  [195, 320, 194, 310, 193, 300],
  [191, 288, 187, 276, 184, 262], // antebraço, lado interno
  [180, 244, 176, 226, 174, 208], // cotovelo
  [172, 190, 170, 174, 165, 160], // braço até a axila
  [166, 186, 164, 206, 160, 222], // cintura
  [158, 236, 162, 250, 166, 262], // quadril
  [170, 282, 170, 302, 166, 322], // coxa
  [162, 350, 160, 370, 160, 390], // joelho
  [160, 410, 160, 430, 157, 450], // panturrilha
  [154, 470, 152, 486, 154, 498], // tornozelo
  [158, 506, 161, 512, 152, 514], // pé
  [146, 515, 136, 515, 131, 513],
  [128, 504, 130, 496, 130, 488], // tornozelo, lado interno
  [130, 468, 132, 440, 130, 420],
  [128, 404, 128, 392, 128, 382], // joelho, lado interno
  [126, 356, 124, 330, 122, 312], // coxa, lado interna
  [121, 308, 120.5, 305, 120, 304],
]

const mx = (x: number) => 240 - x
const n = (v: number) => Math.round(v * 10) / 10

function bodyPath(): string {
  let d = `M${START[0]} ${START[1]}`
  for (const s of HALF) d += `C${s.map(n).join(' ')}`
  // volta pelo lado esquerdo: segmentos espelhados, em ordem inversa
  const pts: [number, number][] = [START, ...HALF.map((s) => [s[4], s[5]] as [number, number])]
  for (let i = HALF.length - 1; i >= 0; i--) {
    const [c1x, c1y, c2x, c2y] = HALF[i]
    const [px, py] = pts[i]
    d += `C${[mx(c2x), c2y, mx(c1x), c1y, mx(px), py].map(n).join(' ')}`
  }
  return `${d}Z`
}

const BODY = bodyPath()

export function BodyFigure({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 530" className={className} aria-hidden>
      <defs>
        <linearGradient id="pp-body-shade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#c9dcef" />
          <stop offset="0.28" stopColor="#eaf3fc" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="0.72" stopColor="#eaf3fc" />
          <stop offset="1" stopColor="#bcd3ea" />
        </linearGradient>
        <radialGradient id="pp-body-glow" cx="0.5" cy="0.3" r="0.6">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pp-head-shade" cx="0.42" cy="0.36" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.7" stopColor="#e4eff9" />
          <stop offset="1" stopColor="#c4d9ee" />
        </radialGradient>
        <radialGradient id="pp-floor" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#1d4580" stopOpacity="0.16" />
          <stop offset="1" stopColor="#1d4580" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* sombra no chão */}
      <ellipse cx="120" cy="518" rx="62" ry="8" fill="url(#pp-floor)" />

      {/* corpo */}
      <path d={BODY} fill="url(#pp-body-shade)" stroke="#a9c4e0" strokeWidth="1" />
      <path d={BODY} fill="url(#pp-body-glow)" />
      <ellipse cx="120" cy="46" rx="26" ry="32" fill="url(#pp-head-shade)" stroke="#a9c4e0" strokeWidth="1" />

      {/* órgãos e estruturas, em traço fino e discreto */}
      <g fill="none" stroke="#7da3c8" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" opacity="0.55">
        {/* clavículas */}
        <path d="M118 104c-8-2-18-1-28 3M122 104c8-2 18-1 28 3" />
        {/* pulmões */}
        <path d="M115 116c-9-2-17 6-19 18-2 11-1 22 3 28 3 4 9 3 13 0 3-3 4-8 4-14v-30Z" />
        <path d="M125 116c9-2 17 6 19 18 2 11 1 22-3 28-3 4-9 3-13 0-3-3-4-8-4-14v-30Z" />
        <path d="M120 100v18M120 118l-5 5M120 118l5 5" />
        {/* coração */}
        <path d="M124 140c5-3 12 0 13 7 1 6-3 12-10 16-3-3-6-8-6-13 0-4 1-8 3-10Z" fill="#f3d9dc" fillOpacity="0.5" />
        {/* fígado e estômago */}
        <path d="M100 172c8-4 20-5 27-2 2 4-2 8-9 10-7 2-13 4-18 3-2-3-2-8 0-11Z" />
        <path d="M128 172c6-2 13 0 15 6 2 7-2 13-9 14-4 1-7-2-6-5" />
        {/* intestinos */}
        <path d="M104 198c0-4 3-6 7-6h18c4 0 7 2 7 6v26c0 3-2 5-5 5h-20c-4 0-7-2-7-5Z" />
        <path d="M110 204c3-2 6 2 9 0s6 2 9 0M110 212c3-2 6 2 9 0s6 2 9 0M110 220c3-2 6 2 9 0s6 2 9 0" />
        {/* rins */}
        <path d="M150 200c-4 0-6 4-6 9s2 9 6 9c2 0 3-2 3-4-1-2-2-3-2-5s1-3 2-5c0-2-1-4-3-4ZM90 200c4 0 6 4 6 9s-2 9-6 9c-2 0-3-2-3-4 1-2 2-3 2-5s-1-3-2-5c0-2 1-4 3-4Z" />
        {/* bexiga e pelve */}
        <path d="M114 254c0-3 3-5 6-5s6 2 6 5c0 4-3 7-6 7s-6-3-6-7Z" />
        <path d="M98 244c6 6 14 9 22 9s16-3 22-9" />
        {/* joelhos */}
        <path d="M90 386c4-3 8-3 11 0M139 386c4-3 8-3 11 0" />
        {/* rosto */}
        <path d="M110 42c2-1 5-1 7 0M123 42c2-1 5-1 7 0M120 46v8M115 62c3 2 7 2 10 0" />
      </g>
    </svg>
  )
}
