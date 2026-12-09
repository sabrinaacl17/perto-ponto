// Importa estabelecimentos de saúde de Rondônia da API de Dados Abertos do
// Ministério da Saúde (CNES): https://apidadosabertos.saude.gov.br/
// Uso: npm run data:cnes
// - API pública, gratuita e sem chave. Respeitamos um intervalo entre chamadas.
// - O resultado bruto fica em data/raw/cnes_estabelecimentos_ro.json.
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const BASE = 'https://apidadosabertos.saude.gov.br/cnes/estabelecimentos'
const UF = 11 // Rondônia
const PAGE = 20 // limite máximo aceito pela API
const DELAY_MS = 300

// Tipos de unidade (código CNES) considerados no MVP
export const CNES_TYPES = {
  1: 'Posto de saúde',
  2: 'Centro de saúde / Unidade básica',
  4: 'Policlínica',
  5: 'Hospital geral',
  7: 'Hospital especializado',
  15: 'Unidade mista',
  20: 'Pronto-socorro geral',
  21: 'Pronto-socorro especializado',
  22: 'Consultório isolado',
  36: 'Clínica / Centro de especialidade',
  39: 'Unidade de apoio diagnose e terapia (SADT isolado)',
  62: 'Hospital-dia isolado',
  69: 'Centro de atenção hemoterápica e/ou hematológica',
  70: 'Centro de Atenção Psicossocial (CAPS)',
  71: 'Centro de apoio à saúde da família',
  73: 'Pronto atendimento',
  80: 'Laboratório de saúde pública',
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getJson(url, attempt = 1) {
  try {
    const res = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'PertoPonto-DataPipeline/0.1' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (err) {
    if (attempt >= 4) throw err
    await sleep(1500 * attempt)
    return getJson(url, attempt + 1)
  }
}

const all = []
for (const [code, label] of Object.entries(CNES_TYPES)) {
  let offset = 0
  let count = 0
  for (;;) {
    const url = `${BASE}?codigo_uf=${UF}&codigo_tipo_unidade=${code}&limit=${PAGE}&offset=${offset}`
    const json = await getJson(url)
    const rows = json.estabelecimentos ?? []
    all.push(...rows)
    count += rows.length
    if (rows.length < PAGE) break
    offset += PAGE
    await sleep(DELAY_MS)
  }
  console.log(`tipo ${code} (${label}): ${count}`)
  await sleep(DELAY_MS)
}

const outDir = join(process.cwd(), 'data', 'raw')
mkdirSync(outDir, { recursive: true })
writeFileSync(
  join(outDir, 'cnes_estabelecimentos_ro.json'),
  JSON.stringify({ source: BASE, uf: UF, fetched_at: new Date().toISOString(), types: CNES_TYPES, rows: all }),
)
console.log(`total: ${all.length}`)
