// Utilitários do pipeline de dados (sem dependências externas)
import { createHash } from 'node:crypto'

export const normalize = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’`´\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export const slugify = (s) => normalize(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Literal SQL seguro (aspas simples escapadas). */
export const q = (v) => {
  if (v === null || v === undefined || (typeof v === 'number' && Number.isNaN(v))) return 'null'
  if (typeof v === 'number') return String(v)
  if (typeof v === 'boolean') return v ? 'true' : 'false'
  return `'${String(v).replace(/'/g, "''")}'`
}

export const sqlArray = (values, type = 'text') =>
  values.length ? `array[${values.map(q).join(', ')}]::${type}[]` : `'{}'::${type}[]`

/** UUID determinístico (formato v5) a partir de uma chave. */
export const uuidFrom = (key) => {
  const h = createHash('sha1').update(`perto-ponto:${key}`).digest('hex')
  const variant = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16)
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`
}

/** Gera INSERTs em lotes. */
export function insertRows(table, columns, rows, { batch = 200, suffix = '' } = {}) {
  const out = []
  for (let i = 0; i < rows.length; i += batch) {
    const chunk = rows.slice(i, i + batch)
    out.push(
      `insert into ${table} (${columns.join(', ')}) values\n` +
        chunk.map((r) => `  (${r.join(', ')})`).join(',\n') +
        (suffix ? `\n${suffix}` : '') +
        ';',
    )
  }
  return out.join('\n')
}

// Ponto em polígono (ray casting) para geometrias GeoJSON Polygon/MultiPolygon.
function inRing(lng, lat, ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
export function pointInGeometry(lng, lat, geometry) {
  const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  return polys.some((rings) => inRing(lng, lat, rings[0]) && !rings.slice(1).some((h) => inRing(lng, lat, h)))
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371.0088
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)))
}

// Nomes do CNES vêm em caixa alta e sem acentos. Este ajuste é apenas visual:
// o nome original fica preservado em legal_name/razão social quando existir.
const ACCENTS = {
  saude: 'saúde', clinica: 'clínica', clinicas: 'clínicas', medica: 'médica', medico: 'médico', medicos: 'médicos',
  medicas: 'médicas', odontologica: 'odontológica', odontologico: 'odontológico', laboratorio: 'laboratório',
  laboratorios: 'laboratórios', analises: 'análises', basica: 'básica', municipio: 'município', policlinica: 'policlínica',
  diagnostico: 'diagnóstico', diagnosticos: 'diagnósticos', reabilitacao: 'reabilitação', atencao: 'atenção',
  cirurgico: 'cirúrgico', cirurgica: 'cirúrgica', oftalmologica: 'oftalmológica', oftalmologico: 'oftalmológico',
  cardiologica: 'cardiológica', cardiologico: 'cardiológico', neurologica: 'neurológica', ortopedica: 'ortopédica',
  ortopedico: 'ortopédico', pediatrica: 'pediátrica', ginecologica: 'ginecológica', urologica: 'urológica',
  dermatologica: 'dermatológica', radiologica: 'radiológica', patologica: 'patológica', sao: 'são', joao: 'joão',
  conceicao: 'conceição', espigao: 'espigão', parana: 'paraná', guajara: 'guajará', mamore: 'mamoré',
  guapore: 'guaporé', rondonia: 'rondônia', brasilandia: 'brasilândia', cacaulandia: 'cacaulândia', urupa: 'urupá',
  teixeiropolis: 'teixeirópolis', itapua: 'itapuã', medici: 'médici', nucleo: 'núcleo', espirito: 'espírito',
  familia: 'família', estetica: 'estética', nutricao: 'nutrição', servicos: 'serviços', servico: 'serviço',
  associacao: 'associação', fundacao: 'fundação', urgencia: 'urgência', emergencia: 'emergência', infancia: 'infância',
  crianca: 'criança', mae: 'mãe', vigilancia: 'vigilância', ressonancia: 'ressonância', cancer: 'câncer',
  coracao: 'coração', visao: 'visão', otica: 'ótica', audicao: 'audição', regiao: 'região', agua: 'água',
  odontologia: 'odontologia', psicologica: 'psicológica', psicologico: 'psicológico', clinico: 'clínico',
  hospitalar: 'hospitalar', terapeutica: 'terapêutica', terapeutico: 'terapêutico', fisica: 'física',
  ocupacional: 'ocupacional', comunitaria: 'comunitária', comunitario: 'comunitário', distrito: 'distrito',
  vila: 'vila', area: 'área', unica: 'única', integrada: 'integrada', especializada: 'especializada',
  ambulatorio: 'ambulatório', imunizacao: 'imunização', vacinacao: 'vacinação', hemodialise: 'hemodiálise',
  nefrologica: 'nefrológica', oncologica: 'oncológica', oncologico: 'oncológico', endoscopia: 'endoscopia',
  gastrica: 'gástrica', ultrassonografia: 'ultrassonografia', mamografia: 'mamografia', tomografia: 'tomografia',
  ecografia: 'ecografia', otorrinolaringologica: 'otorrinolaringológica', pneumologica: 'pneumológica',
  psiquiatrica: 'psiquiátrica', psicossocial: 'psicossocial', alcool: 'álcool', ii: 'II', iii: 'III',
  ltda: 'LTDA', eireli: 'EIRELI', me: 'ME', epp: 'EPP', sa: 'S.A.',
  ubs: 'UBS', upa: 'UPA', caps: 'CAPS', samu: 'SAMU', sus: 'SUS', usf: 'USF', esf: 'ESF', psf: 'PSF',
  cer: 'CER', ceo: 'CEO', sadt: 'SADT', uti: 'UTI', apae: 'APAE', cta: 'CTA', sae: 'SAE', lacen: 'LACEN',
  cerest: 'CEREST', ro: 'RO', br: 'BR', hb: 'HB', aps: 'APS', ad: 'AD', ij: 'IJ', av: 'Av.', s: 'S',
}
const SMALL = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'na', 'no', 'nas', 'nos', 'a', 'o', 'as', 'os', 'para', 'por', 'com', 'à'])

export function prettyName(raw) {
  if (!raw) return null
  const words = String(raw).trim().replace(/\s+/g, ' ').toLowerCase().split(' ')
  return words
    .map((w, i) => {
      const bare = w.replace(/[.,;:()]/g, '')
      if (/^(x{0,3})(ix|iv|v?i{0,3})$/.test(bare) && bare.length > 0 && bare.length <= 4 && i > 0) return w.toUpperCase()
      const mapped = ACCENTS[bare]
      if (mapped && mapped === mapped.toUpperCase()) return w.replace(bare, mapped)
      let word = mapped ? w.replace(bare, mapped) : w
      if (i > 0 && SMALL.has(bare)) return word
      // D'OESTE -> D'Oeste ; JI-PARANA -> Ji-Paraná
      word = word.replace(/(^|[-'’/(])([a-zà-ú])/g, (_, p, c) => p + c.toUpperCase())
      return word
    })
    .join(' ')
}

export function sentenceCase(raw) {
  if (!raw) return null
  const s = String(raw).trim().toLowerCase()
    .replace(/\bmanha\b/g, 'manhã').replace(/\ba tarde\b/g, 'à tarde').replace(/\ba noite\b/g, 'à noite')
    .replace(/\bcontinuo\b/g, 'contínuo').replace(/\bplantoes\b/g, 'plantões').replace(/\bsabados\b/g, 'sábados')
    .replace(/\bsabado\b/g, 'sábado').replace(/\bininterrupto\b/g, 'ininterrupto')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Gerador pseudoaleatório determinístico (mulberry32). */
export function prng(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
