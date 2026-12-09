// Biblioteca de ícones anatômicos do Perto Ponto: traço fino e uniforme, sem preenchimento,
// desenhados à mão numa grade de 48×48 (SVG transparente, cor herdada do texto).
// Cada ícone mostra o órgão ou a estrutura de que a especialidade cuida, sem cruzes,
// estetoscópios ou figuras genéricas.
import type { ReactNode, SVGProps } from 'react'

/** Traços secundários (estruturas internas), um pouco mais leves que o contorno. */
const IN = { strokeOpacity: 0.62 }
/** Linhas-guia tracejadas. */
const DASH = { strokeDasharray: '1.6 2.2', strokeOpacity: 0.7 }

const ICONS: Record<string, ReactNode> = {
  // Dermatologia: corte da pele (epiderme, derme, hipoderme) com folículo e pelo
  pele: (
    <>
      <path d="M6 15.5c1.8-1.5 3.6-1.5 5.4 0s3.6 1.5 5.4 0 3.6-1.5 5.4 0 3.6 1.5 5.4 0 3.6-1.5 5.4 0 3.6 1.5 5.4 0 3.6-1.5 3.6-1.5" />
      <path d="M6 15.5V39h36V15.2" />
      <path d="M6 21h36M6 30.5h36" {...IN} />
      <path d="M27.5 7.5 25.6 24" />
      <path d="M24.4 20.5c-1.2 1.6-1.2 4.4.6 5.6 1.8 1.2 3.6 0 3.8-2.1.2-1.6-.4-3-1.4-3.9" {...IN} />
      <path d="M12 24.5c1 .9 1 2.1 0 3s-1 2.1 0 3M35 23.5c1 .9 1 2.1 0 3" {...IN} />
      <circle cx="11" cy="35" r="2.6" {...IN} />
      <circle cx="18" cy="35" r="2.6" {...IN} />
      <circle cx="25" cy="35" r="2.6" {...IN} />
      <circle cx="32" cy="35" r="2.6" {...IN} />
      <circle cx="38.6" cy="35" r="2" {...IN} />
    </>
  ),
  // Neurologia: encéfalo em vista lateral, com cerebelo e tronco encefálico
  cerebro: (
    <>
      <path d="M13.2 30.4c-4.4-.6-7-4.2-6.4-8.4.5-3.4 3-5.8 6.2-6.4C14.6 11 19.1 8.1 24.4 8.2c4.4.1 8 2.5 9.7 5.9 3.8.6 6.6 4 6.3 8-.3 3.6-2.8 6.4-6.2 7.1" />
      <path d="M13.2 30.4c1.4.1 2.7-.3 4-.4 2-.2 4 1 7 1.4 2.9.4 5.4-.1 7.6-1.4" />
      <path d="M31.5 29.8c.4 3 2.7 5 5.4 4.8 2.5-.2 4-2.3 3.7-4.8-.2-1.6-1.2-2.8-2.4-3.4" />
      <path d="M33 31.6c1.6.9 3.6.9 5.2-.1M33.6 33.6c1.2.5 2.6.5 3.8-.1" {...IN} />
      <path d="M26.5 31.2c.4 3.2.2 6.2-.9 9.4M30 31.6c.1 3-.3 6-1.1 8.6" />
      <path d="M24.1 8.5c-1.6 3.8.4 7-1.2 10.8" {...IN} />
      <path d="M11.8 22.6c4-.6 7.6.4 11 2.5 2.9 1.8 6.1 2 9 .6" {...IN} />
      <path d="M17.2 11.6c1.4 2.4.5 4.6 2.1 6.6M30.4 11.2c-1 2.2.4 4-.6 6.2M34.4 17.6c1.9.6 3.1 2.2 2.9 4.2M15.4 26.4c1.6-.8 3.4-.6 4.8.4M9.8 19.6c1.6.2 2.8 1.2 3.2 2.6M27.6 21.4c1.6-1 3.6-.9 4.8.4" {...IN} />
    </>
  ),
  // Oftalmologia: olho com pálpebras, íris e pupila
  olho: (
    <>
      <path d="M5 24c4.8-6.6 11.4-10 19-10s14.2 3.4 19 10c-4.8 6.6-11.4 10-19 10S9.8 30.6 5 24Z" />
      <circle cx="24" cy="24" r="7.2" />
      <circle cx="24" cy="24" r="3" />
      <circle cx="26.4" cy="21.6" r=".9" {...IN} />
      <path d="M24 16.8v2.2M24 29v2.2M16.8 24H19M29 24h2.2M18.9 18.9l1.5 1.5M27.6 27.6l1.5 1.5M29.1 18.9l-1.5 1.5M20.4 27.6l-1.5 1.5" {...IN} />
      <path d="M9 17.4c4.3-4.4 9.3-6.6 15-6.6s10.7 2.2 15 6.6" {...IN} />
    </>
  ),
  // Otorrinolaringologia (ouvido): orelha externa com hélice, anti-hélice e concha
  ouvido: (
    <>
      <path d="M18.4 31.2c-1.4-2.2-3-5-3-8.8 0-8.6 5.4-14.4 12.4-14.4 6.6 0 11.6 5 11.6 11.4 0 4.6-2.2 7.2-4.6 9.4-2 1.8-2.8 3.4-3.1 6-.4 3.8-3.2 6.4-6.8 6.4-2.6 0-4.4-1.6-4.6-3.8" />
      <path d="M21.6 18.8c.6-4 3.6-6.6 7.2-6.4 3.8.2 6.4 3.4 6.1 7-.2 2.6-1.6 4.2-3.3 5.6" />
      <path d="M24.8 22.6c1.5-1.8 4.2-1.9 5.5-.1 1 1.4.6 3.2-.8 4.2-1.4 1-2.2 2.2-2.4 3.8" {...IN} />
      <path d="M21.6 25.4c.8-.6 1.9-.6 2.6.2" {...IN} />
      <path d="M8.6 18.6c-1.6 3-1.6 6.4 0 9.4M5.2 15.8c-2.6 5-2.6 10 0 15" {...DASH} />
    </>
  ),
  // Otorrinolaringologia (nariz): nariz de frente, com os seios da face tracejados
  nariz: (
    <>
      <path d="M21 9c0 6-.6 11-3 15.6M27 9c0 6 .6 11 3 15.6" />
      <path d="M18 24.6c-2.4 1.2-3.6 3.4-2.8 5.4.8 2 3 2.6 4.8 1.6.9.9 2.4 1.4 4 1.4s3.1-.5 4-1.4c1.8 1 4 .4 4.8-1.6.8-2-.4-4.2-2.8-5.4" />
      <path d="M20.8 30.4c.5-1.1 1.4-1.7 2.4-1.7M27.2 30.4c-.5-1.1-1.4-1.7-2.4-1.7" {...IN} />
      <path d="M19 6.4c1-2 3-2.6 5-1.6 2-1 4-.4 5 1.6" {...DASH} />
      <ellipse cx="10.4" cy="25" rx="3.8" ry="5.4" {...DASH} />
      <ellipse cx="37.6" cy="25" rx="3.8" ry="5.4" {...DASH} />
      <path d="M17.6 39.6c2 1 4.1 1.4 6.4 1.4s4.4-.4 6.4-1.4" {...IN} />
    </>
  ),
  // Odontologia: molar com coroa, raízes e canais
  dente: (
    <>
      <path d="M14 9.6c2.4-1.6 5.4-1.4 7.4 0 1.6 1 3.6 1 5.2 0 2-1.4 5-1.6 7.4 0 3 2 3.8 6 2.8 9.6-.8 3-2.4 5-2.8 8-.6 4.2-.8 9-2.6 11.6-1.4 2-3.4 1.2-3.8-1.6l-.8-6.4c-.3-2-1.6-3-2.8-3s-2.5 1-2.8 3l-.8 6.4c-.4 2.8-2.4 3.6-3.8 1.6-1.8-2.6-2-7.4-2.6-11.6-.4-3-2-5-2.8-8-1-3.6-.2-7.6 2.8-9.6Z" />
      <path d="M12.6 20.4c3.6 1.4 7.4 2 11.4 2s7.8-.6 11.4-2" {...IN} />
      <path d="M21.4 23.6c0 3-.6 5.6-1.8 8M26.6 23.6c0 3 .6 5.6 1.8 8" {...IN} />
      <path d="M19.4 14.4c1.4.8 3 1.2 4.6 1.2s3.2-.4 4.6-1.2" {...IN} />
    </>
  ),
  // Endocrinologia: tireoide sobre a traqueia, com a laringe acima
  tireoide: (
    <>
      <path d="M18.6 4.4 20 10.6h8l1.4-6.2" />
      <path d="M22 6.4 24 8.6l2-2.2" {...IN} />
      <path d="M20 10.6V44M28 10.6V44" {...IN} />
      <path d="M20 13.6h8M20 34.6h8M20 38.2h8M20 41.8h8" {...IN} />
      <path d="M20 17.4c-3.4-3-8.4-2.2-9.6 2.6-1.2 4.8.6 10.6 4.2 12.2 2.4 1 4.4.2 5.4-2" />
      <path d="M28 17.4c3.4-3 8.4-2.2 9.6 2.6 1.2 4.8-.6 10.6-4.2 12.2-2.4 1-4.4.2-5.4-2" />
      <path d="M20 27.6c2.6 1 5.4 1 8 0" />
    </>
  ),
  // Cardiologia: coração anatômico com aorta, artéria pulmonar, veia cava e coronárias
  coracao: (
    <>
      <path d="M17.4 18.8c-4.4 1.8-7 6.2-6.4 11 .6 4.6 4.2 8 9.4 10.2 3.6 1.6 7.2 2.4 10.2 1.8 2.6-.6 4.2-2.8 4.8-5.8.8-4.4.4-9.4-1.6-13.4-1.2-2.4-3-4.2-5.2-5.2" />
      <path d="M21.6 19.2V12c0-3.4 2.6-6 6-6s6 2.6 6 6v10.4" />
      <path d="M24.8 7.2V3.8M27.6 6V3.2M30.4 7V4" />
      <path d="M17.6 18.8V8.6" />
      <path d="M25.6 19.2c-1.6-1.4-4-1.8-6-.8M26.6 20.4c1.2-1.4 3.2-1.8 5-1.2" {...IN} />
      <path d="M26.8 22.2c-1 6-.4 12.4 2.4 18.6M21.6 24.4c-2.6 1.6-4.2 4.4-4.4 7.6M27.4 29.2c2.2.4 4.2 1.6 5.6 3.6" {...IN} />
    </>
  ),
  // Pneumologia: pulmões com traqueia e brônquios
  pulmoes: (
    <>
      <path d="M24 4.6v12.4" />
      <path d="M24 17l-4.6 4M24 17l4.6 4" />
      <path d="M19.4 13c1.4 3 1.8 7 1.6 11-.2 4.4-1 8.2-2.6 10.6-1.6 2.4-4.6 3.4-7.2 2.4-2.4-1-3.4-3.6-3.4-7.2 0-6 1.4-12.4 4.4-15.6 2.2-2.4 5.2-2.8 7.2-1.2Z" />
      <path d="M28.6 13c-1.4 3-1.8 7-1.6 11 .2 4.4 1 8.2 2.6 10.6 1.6 2.4 4.6 3.4 7.2 2.4 2.4-1 3.4-3.6 3.4-7.2 0-6-1.4-12.4-4.4-15.6-2.2-2.4-5.2-2.8-7.2-1.2Z" />
      <path d="M19.4 21c-2 1-3.6 3-4.4 5.4M17 23.6l-3-1M17.8 28.4l-3.2 1.6M28.6 21c2 1 3.6 3 4.4 5.4M31 23.6l3-1M30.2 28.4l3.2 1.6" {...IN} />
      <path d="M8.8 25.4c3-.8 6.6 0 9.4 2.4M39.2 25.4c-3-.8-6.6 0-9.4 2.4" {...DASH} />
    </>
  ),
  // Mastologia: mama em perfil, com ductos e lóbulos mamários
  mama: (
    <>
      <path d="M12.6 5.6c-.6 3.6-2 6.2-4.2 8.2M35.4 5.6c.6 3.6 2 6.2 4.2 8.2" />
      <path d="M8.6 16.2c-1.4 5-.6 10.6 2.6 14 3 3.4 8 3.8 11 .8M39.4 16.2c1.4 5 .6 10.6-2.6 14-3 3.4-8 3.8-11 .8" />
      <path d="M8.4 33.6c.2 3 .4 6 .2 8.8M39.6 33.6c-.2 3-.4 6-.2 8.8" {...IN} />
      <path d="M24 9v14" {...DASH} />
      <circle cx="16.2" cy="25.2" r="2.8" />
      <circle cx="16.2" cy="25.2" r=".9" />
      <circle cx="31.8" cy="25.2" r="2.8" />
      <circle cx="31.8" cy="25.2" r=".9" />
      <path d="M33.8 23.2l2-3.4M34.6 25.4h2.6M33.8 27.4l1.8 2.6" {...IN} />
      <circle cx="36.4" cy="18.6" r="1.3" {...IN} />
      <circle cx="38.4" cy="25.4" r="1.3" {...IN} />
      <circle cx="36.2" cy="31" r="1.3" {...IN} />
    </>
  ),
  // Gastroenterologia: estômago com esôfago e duodeno
  estomago: (
    <>
      <path d="M22.4 4c0 4 .4 7 1.2 9.6" />
      <path d="M26 4c0 3.6.2 6.6.8 8.4" />
      <path d="M23.6 13.6c2.6-1.8 6.4-2.2 9.8-.6 4.6 2.2 6.8 7.4 5.8 12.6-1.2 6.4-6.6 11-13 11.6-3.8.4-7-.8-9-3-1.6-1.8-2-4-1.4-5.8" />
      <path d="M26.8 12.4c-.8 4.4.4 8.6 3.6 10.8" />
      <path d="M15.8 28.4c-.6 1.4-.4 2.6.4 3.4M15.4 28.6c-2.4 1.2-4.8 1-6.2-.4M16.2 31.8c-2.8 1.6-5.8 1.4-7.8-.6" />
      <path d="M29.6 20.6c2 1.4 3.4 3.6 3.6 6M25.6 29.6c2.6.4 5-.2 7-1.8M21 25.4c1.4 1.6 3.4 2.4 5.4 2.2" {...IN} />
    </>
  ),
  // Hepatologia: fígado com vesícula biliar e vias biliares
  figado: (
    <>
      <path d="M6 18.6c4.6-4.6 12-7.4 20.6-7.6 6.2-.2 11.6 1.2 14.4 4 1.8 1.8 1.6 4.2-.6 6.2-4 3.6-9.6 6.4-15.6 8.4-3.4 1.2-6.2 3.4-8.6 6-2 2.2-4.8 1.6-5.8-1.2C3.4 29 3.4 22 6 18.6Z" />
      <path d="M26.4 11.2c-.6 3.6-2.2 7-4.8 10" {...IN} />
      <path d="M27.4 25c.6 2.4 2.6 3.6 4.6 3 1.8-.6 2.4-2.6 1.6-4.4-.4-.8-1-1.4-1.6-1.8" />
      <path d="M27.4 25c-1.6 2-2.4 4.6-2.4 7.4M25 32.4c0 2.4.8 4.6 2.2 6.4" {...IN} />
      <path d="M15.8 23.8l3-3.4M18.8 20.4h4.4M18.8 20.4l-.4-4" {...IN} />
    </>
  ),
  // Coloproctologia: intestino grosso (cólon) emoldurando o intestino delgado, até o reto
  intestino: (
    <>
      <path d="M12.4 39.4V17c0-4.8 3.6-8.6 8.4-8.6h6.4c4.8 0 8.4 3.8 8.4 8.6v16c0 3-1.4 5.2-3.6 6.6" />
      <path d="M16.6 39.4V17.6c0-2.4 1.8-4.4 4.2-4.4h6.4c2.4 0 4.2 2 4.2 4.4V32c0 1.6-.6 2.8-1.8 3.8" />
      <path d="M12.4 39.4c0 2 1.8 3.2 4.2 3.2v-3.2" />
      <path d="M30 36.6l-1.8 6.6M32.4 39.6l-.8 3.6" />
      <path d="M12.4 21.4h4.2M12.4 27.4h4.2M12.4 33.4h4.2M31.4 21.4h4.2M31.4 27.4h4.2M21 8.4v4.8M27 8.4v4.8" {...IN} />
      <path d="M20.6 19.8c2-1.6 4.2 1.6 6.4 0M20.6 24.6c2-1.6 4.2 1.6 6.4 0M20.6 29.4c2-1.6 4.2 1.6 6.4 0" {...IN} />
    </>
  ),
  // Nefrologia: rins com glândulas suprarrenais, ureteres e bexiga
  rins: (
    <>
      <path d="M17.4 10.2c-4.4 0-7.4 4.4-7.4 10s3 10.4 7.4 10.4c2.6 0 4-1.8 3.6-4-.3-1.8-1.6-2.8-1.6-4.6 0-1.8 1.4-3 1.6-4.8.4-2.2-.8-7-3.6-7Z" />
      <path d="M30.6 10.2c4.4 0 7.4 4.4 7.4 10s-3 10.4-7.4 10.4c-2.6 0-4-1.8-3.6-4 .3-1.8 1.6-2.8 1.6-4.6 0-1.8-1.4-3-1.6-4.8-.4-2.2.8-7 3.6-7Z" />
      <path d="M13.6 10.6c1-2 3-3 5-2.6M34.4 10.6c-1-2-3-3-5-2.6" {...IN} />
      <path d="M18.6 17.6c-2 .6-3 2.2-3 4M29.4 17.6c2 .6 3 2.2 3 4" {...IN} />
      <path d="M19.8 23c1.2 5 2 9.8 2.4 15.2M28.2 23c-1.2 5-2 9.8-2.4 15.2" />
      <path d="M19.8 40c0 2.4 1.8 3.8 4.2 3.8s4.2-1.4 4.2-3.8c0-1.4-1.8-2.2-4.2-2.2s-4.2.8-4.2 2.2Z" />
    </>
  ),
  // Urologia: bexiga com ureteres, uretra e trígono
  bexiga: (
    <>
      <path d="M13 22c0-5 4.8-8 11-8s11 3 11 8c0 7.6-5 13-11 13s-11-5.4-11-13Z" />
      <path d="M16.4 15.4C14.8 11 13.2 7.6 10.8 5M31.6 15.4C33.2 11 34.8 7.6 37.2 5" />
      <path d="M22.6 34.8V43M25.4 34.8V43" />
      <path d="M17.6 23.4c2-1.2 4 1.2 6.4 0s4.4 1.2 6.4 0" {...IN} />
      <path d="M19.6 28.2 24 32l4.4-3.8" {...IN} />
    </>
  ),
  // Ginecologia e obstetrícia: útero com tubas uterinas e ovários
  utero: (
    <>
      <path d="M17 15.4c0-1.6 1.4-2.8 3-2.8h8c1.6 0 3 1.2 3 2.8 0 8-2.6 13.4-5.4 15.4v3.8h-3.2v-3.8C19.6 28.8 17 23.4 17 15.4Z" />
      <path d="M21 17.6h6l-2.2 7.4h-1.6Z" {...IN} />
      <path d="M22.4 34.6V43M25.6 34.6V43" {...IN} />
      <path d="M17.2 16.4c-3-1.6-6-1.4-8.4.4-1.4 1-2.2 2.6-2 4.2M30.8 16.4c3-1.6 6-1.4 8.4.4 1.4 1 2.2 2.6 2 4.2" />
      <path d="M6.8 21l-1.6 1.4M8 22l-.4 2.2M41.2 21l1.6 1.4M40 22l.4 2.2" {...IN} />
      <ellipse cx="11.8" cy="24.4" rx="2.8" ry="2" />
      <ellipse cx="36.2" cy="24.4" rx="2.8" ry="2" />
    </>
  ),
  // Ortopedia e traumatologia: joelho (fêmur, patela, tíbia e fíbula)
  osso: (
    <>
      <path d="M19 4v15.6M28.6 4v15.6" />
      <path d="M19 19.6c-2 1-3 3-2.4 5 .6 2 2.6 2.8 4.6 2.2 1.2-.4 1.8-1 2.8-1s1.6.6 2.8 1c2 .6 4-.2 4.6-2.2.6-2-.4-4-2.4-5" />
      <path d="M16.8 31c2.4-.8 5-.6 7.2.2 2.2-.8 4.8-1 7.2-.2" />
      <path d="M19 31.2V44M28.6 31.2V44" />
      <path d="M32.6 32.4V44" />
      <ellipse cx="23.8" cy="18.6" rx="3" ry="3.8" {...IN} />
      <path d="M16.8 28.6h14.4" {...DASH} />
    </>
  ),
  // Reumatologia: esqueleto da mão, com as articulações dos dedos
  articulacoes: (
    <>
      <rect x="15" y="30" width="18" height="7" rx="3.5" />
      <path d="M18.4 37v7M29.6 37v7" />
      <path d="M17 30l-.8-7.6M21.6 30l-.4-9M26.6 30l.2-9M31 30l1-7.4" />
      <path d="M16 19.8l-.4-4.4M21 17.4v-4.8M26.8 17.4v-4.8M32.4 19.8l.6-3.6" />
      <path d="M15.4 12.6l-.4-3M21 9.8V6.6M26.8 9.8V6.6M33.2 13.4l.4-2.6" />
      <circle cx="16" cy="21.2" r="1.3" {...IN} />
      <circle cx="21.2" cy="19" r="1.3" {...IN} />
      <circle cx="26.8" cy="19" r="1.3" {...IN} />
      <circle cx="32.2" cy="21.2" r="1.3" {...IN} />
      <circle cx="15.5" cy="14.1" r="1.2" {...IN} />
      <circle cx="21" cy="11.2" r="1.2" {...IN} />
      <circle cx="26.8" cy="11.2" r="1.2" {...IN} />
      <circle cx="33" cy="14.8" r="1.2" {...IN} />
      <path d="M15.4 31.4 11 27.4M9.6 26l-2.4-3.4M6.4 21.4 5 19" />
      <circle cx="10.2" cy="26.6" r="1.3" {...IN} />
      <circle cx="6.8" cy="22" r="1.2" {...IN} />
    </>
  ),
  // Angiologia e cirurgia vascular: bifurcação de uma artéria, com o fluxo indicado
  vasos: (
    <>
      <path d="M19 4v13.6c0 2.6-1 4.8-2.8 6.6L8.6 32" />
      <path d="M29 4v13.6c0 2.6 1 4.8 2.8 6.6l7.6 7.8" />
      <path d="M11.6 35l7.6-7.8c2-2.2 3.4-4.6 4.6-7.6h.4c1.2 3 2.6 5.4 4.6 7.6l7.6 7.8" />
      <path d="M8.6 32l3 3M39.4 32l-3 3" />
      <path d="M13.8 27.2 9 25.4M34.2 27.2l4.8-1.8" />
      <path d="M22 8.4l2 1.6 2-1.6M22 12.6l2 1.6 2-1.6" {...IN} />
      <path d="M14.4 39.6c-1 1.6-1.4 3-1.2 4.4M33.6 39.6c1 1.6 1.4 3 1.2 4.4" {...DASH} />
    </>
  ),
  // Neurocirurgia: encéfalo e coluna vertebral, com a medula
  'coluna-cerebro': (
    <>
      <path d="M15.4 15.6c-3 0-5.4-2.2-5.4-5 0-2.4 1.6-4.4 3.8-4.8C14.6 3.6 17.4 2.4 20.6 2.4c2.4 0 4.6.8 6 2.2 3 .2 5.4 2.6 5.4 5.6 0 2.8-2.2 5.2-5 5.4Z" />
      <path d="M18 7.6c1 1.4.6 3 1.6 4.4M24 6.6c-.8 1.4-.2 3.2-1.2 4.6M13.4 10.6c1.4-.2 2.6.4 3.2 1.4" {...IN} />
      <path d="M24 15.6V44" {...DASH} />
      <rect x="18" y="19" width="8.4" height="4.6" rx="1.6" />
      <rect x="18" y="26" width="8.4" height="4.6" rx="1.6" />
      <rect x="18" y="33" width="8.4" height="4.6" rx="1.6" />
      <rect x="18" y="40" width="8.4" height="4" rx="1.6" />
      <path d="M26.4 21.4h3.8l1.4 1.6M26.4 28.4h3.8l1.4 1.6M26.4 35.4h3.8l1.4 1.6" {...IN} />
    </>
  ),
  // Cirurgia plástica facial: perfil do rosto com linhas-guia de contorno
  face: (
    <>
      <path d="M29 6.2c-6.4 0-10.8 4.2-11.8 9.6-.3 1.8-.8 3.2-2 4.6l-2 2.4c-.5.6-.2 1.4.6 1.6l2 .4c-.4 1.4-.2 2.6.6 3.2-.6.8-.6 1.8.2 2.4.6.6.4 1.6.2 2.4-.6 2 .8 3.6 3 3.8 2 .2 4-.2 5.8-1 .8 2.6 1 5.4.6 8.4" />
      <path d="M29 6.2c6.6 0 11 5 11 11.4 0 4.4-1.6 7.4-3.6 10-1.8 2.2-2.4 4.8-2 8.4" />
      <path d="M31.6 18.6c1.4-1 3.4-.4 3.8 1.4.4 1.6-.4 2.6-1.4 3.4-.8.6-1 1.6-.8 2.6" {...IN} />
      <path d="M19.4 18.6c1-.4 2.2-.4 3.2.2" {...IN} />
      <path d="M17.4 15.2c2.4 1.2 5 1.4 7.6.6M19.8 27.4c2.4.8 4.8.8 7.2-.2M18.6 22.4c2 .2 3.6 1 4.6 2.4" {...DASH} />
    </>
  ),
  // Psiquiatria: perfil da cabeça com uma rede de conexões neurais
  mente: (
    <>
      <path d="M27 42v-4.6c0-1.4-.6-2.4-1.8-2.8l-2.4-.6c-1.8-.4-2.8-2-2.6-3.8l.2-1.6-2.6-.6c-.8-.2-1-1-.6-1.6l2.4-4c.4-.6.4-1.4.4-2.2C20 12 24.8 7 31 7c5.8 0 10 4.6 10 10.4 0 4.2-2 7-4 9.4-1 1.2-1.4 2.6-1.4 4.2V42" />
      <circle cx="27.4" cy="14.6" r="1.5" />
      <circle cx="33.6" cy="13.2" r="1.5" />
      <circle cx="30.6" cy="19.6" r="1.5" />
      <circle cx="36" cy="19.6" r="1.5" />
      <circle cx="26.2" cy="21.4" r="1.5" />
      <path d="M28.8 14.2l3.3-.7M28.2 15.9l1.6 2.4M32.9 14.6l-1.6 3.6M34.4 14.5l1 3.7M32.1 19.6h2.4M29.1 20l-1.4.9" {...IN} />
    </>
  ),
  // Pediatria: criança (proporções infantis), com a mão de um adulto
  crianca: (
    <>
      <circle cx="24" cy="12" r="6.2" />
      <path d="M21.6 12.6c.3.4.7.6 1.2.6M25.2 12.6c.3.4.7.6 1.2.6M22.6 15.4c.9.6 2 .6 2.8 0" {...IN} />
      <path d="M17.6 33.6v-7c0-3.6 2.8-6.4 6.4-6.4s6.4 2.8 6.4 6.4v7" />
      <path d="M20.6 33.6v9.6M27.4 33.6v9.6M24 33.6v4" />
      <path d="M17.6 25.4l-4.2 5.4M30.4 25.4l4.2 5.4" />
      <path d="M18.2 7.6c1.6-1.6 4-2.2 6.2-1.6" {...IN} />
    </>
  ),
  // Clínica médica: o adulto como um todo (tronco com pulmões e coração)
  estetoscopio: (
    <>
      <circle cx="24" cy="7.4" r="4" />
      <path d="M21.4 11.4v2.4c0 1.4-1 2.4-2.4 2.8l-6 1.6c-2.4.6-3.8 2.6-3.8 5L8.4 38M26.6 11.4v2.4c0 1.4 1 2.4 2.4 2.8l6 1.6c2.4.6 3.8 2.6 3.8 5l.8 14.6" />
      <path d="M14.6 23.4c.6 6 .4 12.4-.6 20M33.4 23.4c-.6 6-.4 12.4.6 20" />
      <path d="M21 19.6c-2.2 1.4-3.4 4.6-3.4 8 0 1.6 1 2.4 2.4 2 1.4-.4 2.2-1.8 2.2-3.4v-6.4M27 19.6c2.2 1.4 3.4 4.6 3.4 8 0 1.6-1 2.4-2.4 2-1.4-.4-2.2-1.8-2.2-3.4v-6.4" {...IN} />
      <path d="M24.6 34c-1.6-.8-3-2-3-3.6 0-1 .8-1.8 1.8-1.8.6 0 1 .3 1.2.8.2-.5.6-.8 1.2-.8 1 0 1.8.8 1.8 1.8 0 1.6-1.4 2.8-3 3.6Z" {...IN} />
    </>
  ),
  // Medicina de família e comunidade: dois adultos e uma criança
  familia: (
    <>
      <circle cx="13.6" cy="11.4" r="4" />
      <circle cx="34.4" cy="11.4" r="4" />
      <circle cx="24" cy="21" r="3" />
      <path d="M6.6 41V27.4c0-4.2 3.2-7.4 7-7.4 2.2 0 4.2 1 5.4 2.6M41.4 41V27.4c0-4.2-3.2-7.4-7-7.4-2.2 0-4.2 1-5.4 2.6" />
      <path d="M18.6 41v-7.2c0-3 2.4-5.4 5.4-5.4s5.4 2.4 5.4 5.4V41" />
      <path d="M12 41V31M36 41V31" {...IN} />
    </>
  ),
  // Radiologia: radiografia de tórax (costelas, clavículas e coluna)
  'raio-x': (
    <>
      <rect x="7" y="4.6" width="34" height="38.8" rx="3.4" />
      <path d="M24 9v30.4" />
      <path d="M22.6 10.8c-3.4-.6-6.6 0-9.4 1.6M25.4 10.8c3.4-.6 6.6 0 9.4 1.6" />
      <path d="M22.6 15c-4-1-8 .6-10 3.6M22.6 20c-4.4-1-8.6.6-10.6 4M22.6 25c-4.4-.8-8.4.8-10.4 4M22.6 30c-4-.6-7.6.8-9.4 3.6" {...IN} />
      <path d="M25.4 15c4-1 8 .6 10 3.6M25.4 20c4.4-1 8.6.6 10.6 4M25.4 25c4.4-.8 8.4.8 10.4 4M25.4 30c4-.6 7.6.8 9.4 3.6" {...IN} />
      <path d="M22.8 12.6h2.4M22.8 17.4h2.4M22.8 22.2h2.4M22.8 27h2.4M22.8 31.8h2.4M22.8 36.6h2.4" {...IN} />
    </>
  ),
}

/** Sem ícone próprio: o adulto como um todo (nunca uma cruz). */
const FALLBACK = ICONS.estetoscopio

export const ANATOMY_ICON_KEYS = Object.keys(ICONS)

export function AnatomyIcon({ name, title, ...props }: { name: string; title?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {ICONS[name] ?? FALLBACK}
    </svg>
  )
}
