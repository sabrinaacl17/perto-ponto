// Baixa as fontes oficiais de território usadas pelo pipeline (data/raw).
// Uso: npm run data:fetch   (depois: npm run data:cnes e npm run data:build)
//
// - IBGE (API de serviços de dados, pública e sem chave): municípios, distritos,
//   subdistritos, população do Censo 2022 (tabela 4709) e malha municipal.
// - OpenStreetMap (Overpass, uso moderado): nós de lugar (city/town/village/hamlet)
//   usados SOMENTE para obter coordenadas de distritos do IBGE pelo mesmo nome.
// - DATASUS (base territorial, regiões de saúde): distribuído por FTP. O Node não
//   baixa FTP sem dependências; o script confere se os arquivos já estão no lugar
//   e, se não estiverem, mostra o endereço e onde descompactar.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const RAW = join(process.cwd(), 'data', 'raw')
const UA = 'PertoPonto-DataPipeline/0.1'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const IBGE = [
  ['ibge_municipios.json', 'https://servicodados.ibge.gov.br/api/v1/localidades/estados/11/municipios'],
  ['ibge_distritos.json', 'https://servicodados.ibge.gov.br/api/v1/localidades/estados/11/distritos'],
  ['ibge_subdistritos.json', 'https://servicodados.ibge.gov.br/api/v1/localidades/estados/11/subdistritos'],
  ['ibge_populacao_censo2022.json', 'https://servicodados.ibge.gov.br/api/v3/agregados/4709/periodos/2022/variaveis/93?localidades=N6[N3[11]]'],
  ['ibge_malha_municipios_minima.geojson', 'https://servicodados.ibge.gov.br/api/v3/malhas/estados/11?formato=application/vnd.geo%2Bjson&intrarregiao=municipio&qualidade=minima'],
  ['ibge_malha_municipios_intermediaria.geojson', 'https://servicodados.ibge.gov.br/api/v3/malhas/estados/11?formato=application/vnd.geo%2Bjson&intrarregiao=municipio&qualidade=intermediaria'],
  // Contorno do estado (usado na animação de introdução, /intro)
  ['ibge_malha_estado_intermediaria.geojson', 'https://servicodados.ibge.gov.br/api/v3/malhas/estados/11?formato=application/vnd.geo%2Bjson&qualidade=intermediaria'],
]

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'
const OVERPASS_QUERY = `[out:json][timeout:120];
area["ISO3166-2"="BR-RO"][admin_level=4]->.ro;
(
  node["place"~"^(city|town|village|hamlet)$"](area.ro);
);
out body;`

const DATASUS_ZIP = 'ftp://ftp.datasus.gov.br/territorio/tabelas/2026/06-base_territorial_jun26.zip'
const DATASUS_DIR = join(RAW, 'datasus', 'base')
const DATASUS_NEEDED = ['tb_regsaud.csv', 'rl_municip_regsaud.csv', 'tb_municip.csv']

async function download(name, url, init = {}) {
  const res = await fetch(url, { ...init, headers: { 'User-Agent': UA, ...(init.headers ?? {}) } })
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`)
  const text = await res.text()
  JSON.parse(text) // garante que veio JSON válido antes de sobrescrever
  writeFileSync(join(RAW, name), text, 'utf8')
  console.log(`OK   ${name}  (${(text.length / 1024).toFixed(0)} KB)`)
}

mkdirSync(RAW, { recursive: true })

for (const [name, url] of IBGE) {
  await download(name, url)
  await sleep(300)
}

await download('osm_places_ro.json', OVERPASS_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ data: OVERPASS_QUERY }),
})

const missing = DATASUS_NEEDED.filter((f) => !existsSync(join(DATASUS_DIR, f)))
if (missing.length) {
  console.log(`
ATENÇÃO  Base territorial do DATASUS ausente (${missing.join(', ')}).
  1. Baixe: ${DATASUS_ZIP}
     (página oficial: https://datasus.saude.gov.br/territorio/)
  2. Descompacte o conteúdo em: data/raw/datasus/base
  3. Rode: npm run data:build`)
  process.exitCode = 1
} else {
  console.log('OK   base territorial do DATASUS já presente em data/raw/datasus/base')
}
