import type {
  CredentialKind, DataOrigin, EstablishmentCategory, ProfessionalCard, ProfessionalCategory,
  RequestType, ScheduleStatus, SpecialtyKind, VerificationStatus,
} from './types'

export const CATEGORY_LABEL: Record<ProfessionalCategory, string> = {
  medico: 'Médico(a)',
  psicologo: 'Psicólogo(a)',
  fisioterapeuta: 'Fisioterapeuta',
  cirurgiao_dentista: 'Cirurgião(ã)-dentista',
  enfermeiro: 'Enfermeiro(a)',
  nutricionista: 'Nutricionista',
  fonoaudiologo: 'Fonoaudiólogo(a)',
  terapeuta_ocupacional: 'Terapeuta ocupacional',
  farmaceutico: 'Farmacêutico(a)',
  biomedico: 'Biomédico(a)',
  outro: 'Profissional de saúde',
}

export const COUNCIL_BY_CATEGORY: Record<ProfessionalCategory, string> = {
  medico: 'CRM',
  psicologo: 'CRP',
  fisioterapeuta: 'CREFITO',
  cirurgiao_dentista: 'CRO',
  enfermeiro: 'COREN',
  nutricionista: 'CRN',
  fonoaudiologo: 'CRFa',
  terapeuta_ocupacional: 'CREFITO',
  farmaceutico: 'CRF',
  biomedico: 'CRBM',
  outro: '',
}

/** Profissão (specialties.kind = 'profissao') correspondente a cada categoria não médica. */
export const PROFESSION_SLUG_BY_CATEGORY: Partial<Record<ProfessionalCategory, string>> = {
  psicologo: 'psicologia',
  fisioterapeuta: 'fisioterapia',
  cirurgiao_dentista: 'odontologia',
  enfermeiro: 'enfermagem',
  nutricionista: 'nutricao',
  fonoaudiologo: 'fonoaudiologia',
  terapeuta_ocupacional: 'terapia-ocupacional',
  farmaceutico: 'farmacia',
  biomedico: 'biomedicina',
}

export const CREDENTIAL_LABEL: Record<CredentialKind, string> = {
  rqe: 'RQE — Registro de Qualificação de Especialista',
  residencia: 'Residência médica',
  pos_graduacao: 'Pós-graduação (lato sensu)',
  mestrado: 'Mestrado',
  doutorado: 'Doutorado',
  curso: 'Curso ou capacitação',
  outro: 'Outro título',
}

export const CREDENTIAL_HINT: Record<CredentialKind, string> = {
  rqe: 'Único registro que permite ao médico se apresentar como especialista. Emitido pelo CRM.',
  residencia: 'Programa de residência médica (MEC/CNRM). Não substitui o RQE na divulgação.',
  pos_graduacao: 'Especialização lato sensu. Para médicos, não é especialidade reconhecida (Res. CFM 2.336/2023).',
  mestrado: 'Título acadêmico stricto sensu. Não é especialidade.',
  doutorado: 'Título acadêmico stricto sensu. Não é especialidade.',
  curso: 'Cursos livres, capacitações e atualizações.',
  outro: 'Outros títulos e certificações.',
}

export const VERIFICATION_LABEL: Record<VerificationStatus, string> = {
  pendente: 'Pendente',
  em_analise: 'Em análise',
  validado: 'Validado',
  rejeitado: 'Rejeitado',
  suspenso: 'Suspenso',
}

export const ORIGIN_LABEL: Record<DataOrigin, string> = {
  cadastro_proprio: 'Cadastro próprio',
  admin: 'Cadastrado pela equipe',
  importado_cnes: 'Importado do CNES',
  demonstrativo: 'Demonstrativo (fictício)',
}

export const SCHEDULE_STATUS_LABEL: Record<ScheduleStatus, string> = {
  informada: 'Agenda informada',
  confirmada: 'Agenda confirmada',
  desatualizada: 'Pode estar desatualizada',
}

export const SCHEDULE_STATUS_HINT: Record<ScheduleStatus, string> = {
  informada: 'Dias e locais informados pelo profissional. Não indica vaga disponível.',
  confirmada: 'Dias e locais conferidos pela equipe do Perto Ponto. Não indica vaga disponível.',
  desatualizada: 'Sem confirmação há mais de 120 dias. Confirme antes de se deslocar.',
}

export const FREQUENCY_LABEL: Record<string, string> = {
  semanal: 'Semanal',
  quinzenal: 'Quinzenal',
  mensal: 'Mensal',
  eventual: 'Eventual',
}

export const SPECIALTY_KIND_LABEL: Record<SpecialtyKind, string> = {
  especialidade_medica: 'Especialidade médica',
  area_atuacao: 'Área de atuação médica',
  profissao: 'Profissão da saúde',
  servico: 'Serviço',
}

export const ESTABLISHMENT_CATEGORY_LABEL: Record<EstablishmentCategory, string> = {
  hospital: 'Hospital',
  pronto_atendimento: 'Pronto atendimento',
  unidade_basica: 'Unidade básica de saúde',
  policlinica: 'Policlínica',
  clinica: 'Clínica',
  consultorio: 'Consultório',
  laboratorio: 'Laboratório',
  imagem: 'Diagnóstico por imagem',
  apoio_diagnostico: 'Apoio diagnóstico',
  reabilitacao: 'Reabilitação',
  saude_mental: 'Saúde mental',
  hemoterapia: 'Hemoterapia',
  outro: 'Outro',
}

export const MODALITY_LABEL: Record<string, string> = {
  sus: 'SUS',
  particular: 'Particular',
  convenio: 'Convênio',
}

export const REQUEST_TYPE_LABEL: Record<RequestType, string> = {
  novo_profissional: 'Novo profissional',
  novo_estabelecimento: 'Novo estabelecimento',
  atualizacao_profissional: 'Atualização de profissional',
  atualizacao_estabelecimento: 'Atualização de estabelecimento',
  direitos_titular: 'Direitos do titular (LGPD)',
}

export function professionalName(p: Pick<ProfessionalCard, 'display_name' | 'full_name'>): string {
  return p.display_name?.trim() || p.full_name
}

/** Registro no conselho no formato "CRM-RO 12345". */
export function councilLine(p: Pick<ProfessionalCard, 'council' | 'council_number' | 'council_uf'>): string | null {
  if (!p.council || !p.council_number) return null
  return `${p.council}${p.council_uf ? `-${p.council_uf}` : ''} ${p.council_number}`
}

/**
 * Especialidades exibíveis publicamente (Res. CFM 2.336/2023):
 * médico só aparece como especialista com RQE validado; máximo de 2 especialidades.
 */
export function publicSpecialties(p: ProfessionalCard) {
  const list = p.specialties.filter((s) => s.is_public)
  if (p.category !== 'medico') return list
  const medical = list.filter((s) => s.kind === 'especialidade_medica').slice(0, 2)
  const areas = list.filter((s) => s.kind === 'area_atuacao')
  const others = list.filter((s) => s.kind !== 'especialidade_medica' && s.kind !== 'area_atuacao')
  return [...medical, ...areas, ...others]
}

export function isDemo(x: { data_origin: DataOrigin }): boolean {
  return x.data_origin === 'demonstrativo'
}

/**
 * Procedência de um cadastro, nos níveis pedidos pelo briefing (seção 15): cadastro oficial,
 * informação autodeclarada, informação verificada. "Disponibilidade confirmada" não existe no
 * Perto Ponto: nenhuma agenda ou vaga é integrada, e isso é dito por extenso onde há resultados.
 */
export function provenance(origin: DataOrigin, status: VerificationStatus): { label: string; hint: string } {
  if (origin === 'demonstrativo') return { label: 'Demonstrativo (fictício)', hint: 'Cadastro de exemplo da versão de demonstração. Não é real.' }
  if (origin === 'importado_cnes')
    return status === 'validado'
      ? { label: 'Cadastro oficial (CNES), verificado', hint: 'Dado público do CNES, conferido pela equipe do Perto Ponto.' }
      : { label: 'Cadastro oficial (CNES)', hint: 'Dado público do Cadastro Nacional de Estabelecimentos de Saúde, ainda não conferido pela equipe.' }
  if (status === 'validado') return { label: 'Informação verificada', hint: 'Dados conferidos pela equipe do Perto Ponto (não indica vaga disponível).' }
  if (origin === 'admin') return { label: 'Cadastrado pela equipe, em verificação', hint: 'Incluído pela equipe do Perto Ponto, ainda em conferência.' }
  return { label: 'Informação autodeclarada', hint: 'Informada pelo próprio profissional ou estabelecimento, ainda não conferida.' }
}
