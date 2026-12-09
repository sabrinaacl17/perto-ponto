// Base estruturada de orientações do explorador do corpo ("Não sabe qual especialidade procurar?").
//
// Regras (briefing, seções 9 a 13):
// - Nada aqui é diagnóstico, prescrição ou protocolo clínico. O fluxo só ajuda a pessoa a achar
//   a especialidade e o lugar de atendimento, e a reconhecer quando deve ligar 192.
// - Nenhuma recomendação é gerada por IA: todo texto exibido está escrito nesta base.
// - Cada critério de alerta e cada orientação indicam a fonte. Os critérios de alerta vêm da página
//   oficial do SAMU 192 (Ministério da Saúde) ou das regras de segurança do briefing do Perto Ponto.
// - Cada orientação tem situação, perguntas, critérios de alerta, orientação aprovada, fonte,
//   data de revisão e profissional validador. Sem validação profissional, a orientação fica como
//   rascunho: aparece só no modo de demonstração, identificada como tal (ver `isPublishable`).
// - Falta de ar, dor no peito com sinais de alerta, sangramento intenso, trauma grave e perda de
//   consciência interrompem o fluxo e priorizam o 192. Nunca levam a atendimento eletivo.

export type SourceId = 'samu192' | 'briefing'

export interface Source {
  id: SourceId
  title: string
  url: string | null
  /** Data em que a fonte foi consultada (AAAA-MM-DD). */
  consultedAt: string
  note?: string
}

export const SOURCES: Record<SourceId, Source> = {
  samu192: {
    id: 'samu192',
    title: 'SAMU 192 — Ministério da Saúde',
    url: 'https://www.gov.br/saude/pt-br/composicao/saes/samu-192',
    consultedAt: '2026-12-09',
  },
  briefing: {
    id: 'briefing',
    title: 'Regras de segurança do Perto Ponto (briefing do projeto)',
    url: null,
    consultedAt: '2026-12-09',
    note: 'Regra definida pela equipe do Perto Ponto: a situação interrompe a busca e prioriza o SAMU 192.',
  },
}

/**
 * Fonte pedida no briefing que ainda não pôde ser consultada. Nada desta linha de cuidado foi usado;
 * os critérios de dor no peito vêm, por enquanto, só da página do SAMU 192.
 */
export const PENDING_SOURCES = [
  {
    title: 'Linhas de Cuidado — Dor torácica (Ministério da Saúde)',
    url: 'https://linhasdecuidado.saude.gov.br/portal/dor-toracica/',
    note: 'O site não respondeu em 09/12/2026. Deve ser consultado e revisado por profissional antes da publicação.',
  },
] as const

// ---------------------------------------------------------------------------
// Critérios de alerta: uma resposta "sim" interrompe o fluxo e prioriza o 192
// ---------------------------------------------------------------------------
export type AlertId =
  | 'falta-de-ar'
  | 'dor-peito-subita'
  | 'dor-peito-sinais'
  | 'sinais-avc'
  | 'perda-consciencia'
  | 'sangramento-intenso'
  | 'trauma'
  | 'convulsao'
  | 'intoxicacao'
  | 'queimadura-grave'
  | 'risco-suicidio'
  | 'gestacao-risco'

export interface AlertCriterion {
  id: AlertId
  /** Pergunta em linguagem simples, respondida com sim ou não. */
  question: string
  /** Como a situação aparece na tela de emergência. */
  summary: string
  sources: SourceId[]
  /** Trecho da fonte oficial, quando houver. */
  quote?: string
  /** Contato adicional exibido junto do 192. */
  extra?: { label: string; tel: string }
}

export const ALERTS: Record<AlertId, AlertCriterion> = {
  'falta-de-ar': {
    id: 'falta-de-ar',
    question: 'Você está com falta de ar agora?',
    summary: 'Falta de ar',
    sources: ['briefing', 'samu192'],
    quote: 'Na ocorrência de problemas cardio-respiratórios',
  },
  'dor-peito-subita': {
    id: 'dor-peito-subita',
    question: 'A dor no peito começou de repente?',
    summary: 'Dor no peito de aparecimento súbito',
    sources: ['samu192', 'briefing'],
    quote: 'Crises hipertensivas e dores no peito de aparecimento súbito',
  },
  'dor-peito-sinais': {
    id: 'dor-peito-sinais',
    question: 'A dor no peito é muito forte ou vem com suor intenso, náuseas ou vômitos?',
    summary: 'Dor no peito intensa ou com suor intenso, náuseas ou vômitos',
    sources: ['briefing'],
  },
  'sinais-avc': {
    id: 'sinais-avc',
    question: 'Apareceu de repente fala enrolada, perda de força de um lado do corpo ou a boca torta?',
    summary: 'Possíveis sinais de AVC',
    sources: ['samu192'],
    quote: 'Suspeita de Infarto ou AVC (alteração súbita na fala, perda de força em um lado do corpo e desvio da comissura labial são os sintomas mais comuns)',
  },
  'perda-consciencia': {
    id: 'perda-consciencia',
    question: 'Houve desmaio ou perda de consciência?',
    summary: 'Desmaio ou perda de consciência',
    sources: ['briefing'],
  },
  'sangramento-intenso': {
    id: 'sangramento-intenso',
    question: 'Há sangramento intenso, que não para?',
    summary: 'Sangramento intenso',
    sources: ['briefing'],
  },
  trauma: {
    id: 'trauma',
    question: 'Isso aconteceu depois de um acidente, uma queda forte ou uma agressão?',
    summary: 'Trauma (acidente, queda forte ou agressão)',
    sources: ['samu192', 'briefing'],
    quote: 'Quando houver acidentes/traumas com vítimas',
  },
  convulsao: {
    id: 'convulsao',
    question: 'Está acontecendo, ou acabou de acontecer, uma crise convulsiva?',
    summary: 'Crise convulsiva',
    sources: ['samu192'],
    quote: 'Crises convulsivas',
  },
  intoxicacao: {
    id: 'intoxicacao',
    question: 'Pode ter havido ingestão de veneno, produto químico ou remédio em excesso?',
    summary: 'Possível intoxicação ou envenenamento',
    sources: ['samu192'],
    quote: 'Intoxicação exógena e envenenamento',
  },
  'queimadura-grave': {
    id: 'queimadura-grave',
    question: 'A queimadura é grande, profunda ou atinge rosto, mãos ou genitais?',
    summary: 'Queimadura grave',
    sources: ['samu192'],
    quote: 'Queimaduras graves',
  },
  'risco-suicidio': {
    id: 'risco-suicidio',
    question: 'Você está com pensamentos de tirar a própria vida?',
    summary: 'Pensamentos de tirar a própria vida',
    sources: ['samu192'],
    quote: 'Em tentativas de suicídio',
    extra: { label: 'CVV 188 (apoio emocional, gratuito, 24 horas)', tel: '188' },
  },
  'gestacao-risco': {
    id: 'gestacao-risco',
    question: 'Na gravidez: há sangramento, perda de líquido ou dor forte?',
    summary: 'Gestação com sangramento, perda de líquido ou dor forte',
    sources: ['samu192', 'briefing'],
    quote: 'Trabalhos de parto em que haja risco de morte da mãe ou do feto',
  },
}

// ---------------------------------------------------------------------------
// Regiões do corpo (seção 8)
// ---------------------------------------------------------------------------
export type RegionId =
  | 'cabeca' | 'olhos' | 'ouvidos' | 'nariz' | 'boca' | 'garganta' | 'pescoco' | 'torax' | 'coracao' | 'pulmoes'
  | 'abdome' | 'digestivo' | 'lombar' | 'rins' | 'pelve' | 'urinario' | 'articulacoes' | 'joelhos' | 'pele'

export const REGION_LABEL: Record<RegionId, string> = {
  cabeca: 'Cabeça',
  olhos: 'Olhos',
  ouvidos: 'Ouvidos',
  nariz: 'Nariz',
  boca: 'Boca',
  garganta: 'Garganta',
  pescoco: 'Pescoço',
  torax: 'Tórax',
  coracao: 'Coração',
  pulmoes: 'Pulmões',
  abdome: 'Abdômen',
  digestivo: 'Sistema digestivo',
  lombar: 'Região lombar',
  rins: 'Rins',
  pelve: 'Pelve',
  urinario: 'Sistema urinário',
  articulacoes: 'Articulações',
  joelhos: 'Joelhos',
  pele: 'Pele',
}

/** Pontos do corpo. Regiões muito próximas (rosto, pescoço, abdômen…) ficam agrupadas num ponto só. */
export interface BodyPoint {
  id: string
  label: string
  regions: RegionId[]
  /**
   * Ponto vermelho da imagem do corpo (a da referência aprovada), em % da largura (x) e da altura (y)
   * do recorte. As regiões sem ponto na imagem são escolhidas pelos cartões.
   */
  spot?: { x: number; y: number }
  /** Ilustração 3D do cartão (src/assets/explorer). */
  organ: string
}

export const BODY_POINTS: BodyPoint[] = [
  { id: 'coracao', label: 'Coração', regions: ['coracao'], spot: { x: 59, y: 30.9 }, organ: 'coracao' },
  { id: 'pulmoes', label: 'Pulmões', regions: ['pulmoes'], organ: 'pulmoes' },
  { id: 'cabeca-rosto', label: 'Cabeça e rosto', regions: ['cabeca', 'olhos', 'ouvidos', 'nariz', 'boca'], spot: { x: 55.3, y: 7.8 }, organ: 'cerebro' },
  { id: 'abdome', label: 'Abdômen e digestão', regions: ['abdome', 'digestivo'], spot: { x: 40, y: 42.8 }, organ: 'estomago' },
  { id: 'articulacoes', label: 'Articulações', regions: ['articulacoes'], spot: { x: 19, y: 40.1 }, organ: 'mao' },
  { id: 'pele', label: 'Pele', regions: ['pele'], spot: { x: 81, y: 50.7 }, organ: 'pele' },
  { id: 'joelhos', label: 'Joelhos', regions: ['joelhos'], spot: { x: 35.1, y: 70.7 }, organ: 'joelho' },
  { id: 'pescoco-garganta', label: 'Pescoço e garganta', regions: ['garganta', 'pescoco'], organ: 'tireoide' },
  { id: 'torax', label: 'Tórax', regions: ['torax'], organ: 'torax' },
  { id: 'rins-lombar', label: 'Rins e região lombar', regions: ['rins', 'lombar'], organ: 'rins' },
  { id: 'pelve', label: 'Pelve e sistema urinário', regions: ['pelve', 'urinario'], organ: 'bexiga' },
]

// ---------------------------------------------------------------------------
// Orientações (situações por região)
// ---------------------------------------------------------------------------
export type GuidanceStatus = 'rascunho' | 'validado'

export interface Guidance {
  /** Identificador estável, para revisão e auditoria. */
  id: string
  region: RegionId
  /** Opção mostrada em "O que você está sentindo nessa região?". */
  situation: string
  /**
   * Perguntas de contexto, uma de cada vez. Todas são critérios de alerta: "sim" leva ao 192.
   * Se `immediate`, a própria situação já é um critério de alerta e não há perguntas.
   */
  questions: AlertId[]
  immediate?: AlertId
  /** Especialidades que podem avaliar: pela necessidade do catálogo (n:) ou por especialidades (s:). */
  what: { need?: string; specialties?: string[] }
  /** Orientação aprovada: o próximo passo seguro, sem diagnóstico. */
  guidance: string
  /**
   * Onde procurar atendimento (seção 12 do briefing). Sem este campo, a busca é pelas especialidades
   * indicadas. Com ele, a busca é pelos tipos de serviço (por exemplo, UBS e pronto atendimento).
   */
  services?: ('unidade_basica' | 'pronto_atendimento')[]
  sources: SourceId[]
  status: GuidanceStatus
  reviewedAt: string | null
  validatedBy: string | null
}

/** Próximo passo padrão: navegação no sistema de saúde, sem conteúdo clínico. */
const NEXT_STEP =
  'O próximo passo mais seguro é procurar avaliação com um profissional de saúde. Você pode começar pela Unidade Básica de Saúde (UBS) mais próxima ou buscar uma das especialidades indicadas. Se surgir algum sinal de alerta, ligue 192.'

/** Situações que o SAMU 192 lista como "quando não chamar", com o encaminhamento que a própria página indica. */
const SAMU_NOT_192 =
  'Sem sinais de alerta, esta situação não costuma exigir o SAMU. O próximo passo mais seguro, segundo a página do SAMU 192, é procurar o posto de saúde ou a Unidade de Pronto Atendimento (UPA) mais próxima.'

// Textos dos exemplos do briefing (seção 10), em validação profissional como todo o restante.
const PELE_MANCHAS =
  'O próximo passo mais seguro é evitar manipular a lesão e procurar avaliação com um dermatologista, especialmente se a alteração estiver crescendo, mudando ou apresentando sangramento.'
const CORTE =
  'O próximo passo mais seguro é proteger o ferimento e procurar avaliação. Dependendo da profundidade e da gravidade, pode ser necessária avaliação em um serviço de urgência. Se houver sangramento importante, trauma grave ou outra situação de emergência, ligue 192.'
const URGENCIA: Guidance['services'] = ['unidade_basica', 'pronto_atendimento']

const draft = { status: 'rascunho' as const, reviewedAt: null, validatedBy: null }
const g = (
  id: string,
  region: RegionId,
  situation: string,
  questions: AlertId[],
  what: Guidance['what'],
  extra: Partial<Pick<Guidance, 'guidance' | 'immediate' | 'sources' | 'services'>> = {},
): Guidance => ({
  id, region, situation, questions, what, guidance: extra.guidance ?? NEXT_STEP, immediate: extra.immediate, services: extra.services,
  sources: extra.sources ?? ['briefing'], ...draft,
})

export const GUIDANCE: Guidance[] = [
  // Cabeça
  g('OR-001', 'cabeca', 'Dor de cabeça', ['sinais-avc', 'perda-consciencia', 'trauma'], { need: 'dor-de-cabeca' }, { sources: ['samu192', 'briefing'] }),
  g('OR-002', 'cabeca', 'Tontura', ['sinais-avc', 'perda-consciencia'], { specialties: ['clinica-medica', 'neurologia', 'otorrinolaringologia'] }, { sources: ['samu192', 'briefing'] }),
  g('OR-003', 'cabeca', 'Esquecimento ou confusão', ['sinais-avc'], { need: 'memoria-e-envelhecimento' }, { sources: ['samu192'] }),
  g('OR-004', 'cabeca', 'Convulsão', [], { specialties: ['neurologia'] }, { immediate: 'convulsao', sources: ['samu192'] }),
  // Olhos
  g('OR-010', 'olhos', 'Visão embaçada ou alterada', ['sinais-avc', 'trauma'], { need: 'alteracoes-de-visao' }, { sources: ['samu192'] }),
  g('OR-011', 'olhos', 'Olho vermelho, coceira ou ardência', ['trauma'], { specialties: ['oftalmologia'] }),
  // Ouvidos
  g('OR-020', 'ouvidos', 'Dor de ouvido', ['trauma'], { need: 'ouvido-e-audicao' }),
  g('OR-021', 'ouvidos', 'Perda de audição ou zumbido', ['sinais-avc'], { need: 'ouvido-e-audicao' }, { sources: ['samu192'] }),
  // Nariz
  g('OR-030', 'nariz', 'Nariz entupido, coriza ou sinusite', ['falta-de-ar'], { need: 'nariz-e-sinusite' }),
  g('OR-031', 'nariz', 'Sangramento pelo nariz', ['sangramento-intenso', 'trauma'], { specialties: ['otorrinolaringologia', 'clinica-medica'] }),
  // Boca
  g('OR-040', 'boca', 'Dor de dente', ['trauma'], { need: 'dentes-e-boca' }, { guidance: SAMU_NOT_192, services: URGENCIA, sources: ['samu192'] }),
  g('OR-041', 'boca', 'Feridas na boca ou gengiva sangrando', ['sangramento-intenso'], { need: 'dentes-e-boca' }),
  // Garganta
  g('OR-050', 'garganta', 'Dor de garganta', ['falta-de-ar'], { specialties: ['clinica-medica', 'otorrinolaringologia'] }),
  g('OR-051', 'garganta', 'Rouquidão ou dificuldade para engolir', ['falta-de-ar'], { need: 'fala-e-linguagem' }),
  // Pescoço
  g('OR-060', 'pescoco', 'Caroço ou inchaço no pescoço', ['falta-de-ar'], { specialties: ['clinica-medica', 'endocrinologia-e-metabologia', 'cirurgia-de-cabeca-e-pescoco'] }),
  g('OR-061', 'pescoco', 'Dor ou rigidez no pescoço', ['trauma'], { specialties: ['clinica-medica', 'ortopedia-e-traumatologia'] }),
  // Tórax
  g('OR-070', 'torax', 'Dor ou aperto no peito', ['dor-peito-subita', 'dor-peito-sinais', 'falta-de-ar', 'perda-consciencia', 'trauma'], { need: 'problemas-cardiacos' }, { sources: ['samu192', 'briefing'] }),
  g('OR-071', 'torax', 'Caroço ou alteração na mama', [], { need: 'mamas' }),
  // Coração
  g('OR-080', 'coracao', 'Palpitação ou coração acelerado', ['falta-de-ar', 'perda-consciencia', 'dor-peito-subita', 'dor-peito-sinais'], { need: 'problemas-cardiacos' }, { sources: ['samu192', 'briefing'] }),
  g('OR-081', 'coracao', 'Pressão alta', ['dor-peito-subita', 'sinais-avc'], { specialties: ['cardiologia', 'clinica-medica'] }, { sources: ['samu192'] }),
  // Pulmões
  g('OR-090', 'pulmoes', 'Falta de ar', [], { need: 'dificuldades-respiratorias' }, { immediate: 'falta-de-ar', sources: ['briefing', 'samu192'] }),
  g('OR-091', 'pulmoes', 'Tosse ou chiado no peito', ['falta-de-ar'], { need: 'dificuldades-respiratorias' }, { sources: ['briefing'] }),
  // Abdômen e sistema digestivo
  g('OR-100', 'abdome', 'Dor na barriga', ['sangramento-intenso', 'trauma', 'intoxicacao'], { need: 'estomago-e-digestao' }, { sources: ['samu192', 'briefing'] }),
  g('OR-101', 'abdome', 'Inchaço ou gases', [], { need: 'estomago-e-digestao' }),
  g('OR-110', 'digestivo', 'Azia, má digestão ou refluxo', ['dor-peito-subita'], { need: 'estomago-e-digestao' }, { sources: ['samu192'] }),
  g('OR-111', 'digestivo', 'Mudança no intestino ou sangue nas fezes', ['sangramento-intenso'], { specialties: ['gastroenterologia', 'coloproctologia'] }),
  g('OR-112', 'digestivo', 'Vômito ou diarreia', ['sangramento-intenso', 'intoxicacao'], { need: 'estomago-e-digestao' }, { guidance: SAMU_NOT_192, services: URGENCIA, sources: ['samu192'] }),
  // Região lombar e rins
  g('OR-120', 'lombar', 'Dor nas costas', ['trauma'], { need: 'dor-na-coluna' }),
  g('OR-130', 'rins', 'Dor forte de um lado das costas, que vai para a barriga', ['trauma'], { need: 'problemas-urinarios' }, { guidance: SAMU_NOT_192, services: URGENCIA, sources: ['samu192'] }),
  // Pelve e sistema urinário
  g('OR-140', 'pelve', 'Dor na parte baixa da barriga', ['sangramento-intenso'], { specialties: ['ginecologia-e-obstetricia', 'urologia', 'clinica-medica'] }),
  g('OR-141', 'pelve', 'Gravidez e pré-natal', ['gestacao-risco'], { need: 'gestacao' }, { sources: ['samu192', 'briefing'] }),
  g('OR-150', 'urinario', 'Ardência ou dor ao urinar', [], { need: 'problemas-urinarios' }),
  g('OR-151', 'urinario', 'Sangue na urina', ['trauma'], { need: 'problemas-urinarios' }),
  // Articulações e joelhos
  g('OR-160', 'articulacoes', 'Dor ou inchaço nas articulações', [], { need: 'dores-articulares' }),
  g('OR-161', 'articulacoes', 'Torção ou entorse', ['trauma'], { specialties: ['ortopedia-e-traumatologia'] }, { guidance: SAMU_NOT_192, services: URGENCIA, sources: ['samu192'] }),
  g('OR-170', 'joelhos', 'Dor no joelho', ['trauma'], { specialties: ['ortopedia-e-traumatologia', 'reumatologia'] }),
  // Pele
  g('OR-180', 'pele', 'Manchas, coceira ou alergia', ['falta-de-ar'], { need: 'pele-e-cabelo' }, { guidance: PELE_MANCHAS, sources: ['briefing'] }),
  g('OR-181', 'pele', 'Queimadura', ['queimadura-grave'], { specialties: ['dermatologia', 'cirurgia-plastica'] }, { sources: ['samu192'] }),
  g('OR-182', 'pele', 'Corte ou ferida', ['sangramento-intenso', 'trauma'], { specialties: ['clinica-medica', 'dermatologia'] }, { guidance: CORTE, services: URGENCIA, sources: ['samu192', 'briefing'] }),
]

/** Saúde mental: em qualquer região, a pessoa pode pedir ajuda direto (risco de suicídio → 192 e CVV 188). */
export const MENTAL_HEALTH: Guidance = g('OR-900', 'cabeca', 'Ansiedade, tristeza ou sofrimento emocional', ['risco-suicidio'], { need: 'saude-mental' }, { sources: ['samu192'] })

/**
 * Uma orientação só é publicada depois de validada por profissional de saúde. No modo de
 * demonstração (banco local), os rascunhos aparecem identificados como "em validação".
 */
export function isPublishable(item: Guidance, demo: boolean): boolean {
  return item.status === 'validado' || demo
}

export function guidanceFor(region: RegionId, demo: boolean): Guidance[] {
  return GUIDANCE.filter((x) => x.region === region && isPublishable(x, demo))
}
