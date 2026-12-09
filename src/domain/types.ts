// Tipos de domínio espelhando as tabelas e visões do banco.
export type DataOrigin = 'cadastro_proprio' | 'admin' | 'importado_cnes' | 'demonstrativo'
export type VerificationStatus = 'pendente' | 'em_analise' | 'validado' | 'rejeitado' | 'suspenso'
export type SpecialtyKind = 'especialidade_medica' | 'area_atuacao' | 'profissao' | 'servico'
export type ProfessionalCategory =
  | 'medico' | 'psicologo' | 'fisioterapeuta' | 'cirurgiao_dentista' | 'enfermeiro'
  | 'nutricionista' | 'fonoaudiologo' | 'terapeuta_ocupacional' | 'farmaceutico' | 'biomedico' | 'outro'
export type CredentialKind = 'rqe' | 'residencia' | 'pos_graduacao' | 'mestrado' | 'doutorado' | 'curso' | 'outro'
export type ScheduleStatus = 'informada' | 'confirmada' | 'desatualizada'
export type EstablishmentCategory =
  | 'hospital' | 'pronto_atendimento' | 'unidade_basica' | 'policlinica' | 'clinica' | 'consultorio'
  | 'laboratorio' | 'imagem' | 'apoio_diagnostico' | 'reabilitacao' | 'saude_mental' | 'hemoterapia' | 'outro'
export type PlanTier = 'gratuito' | 'ampliado'
export type RequestType =
  | 'novo_profissional' | 'novo_estabelecimento' | 'atualizacao_profissional'
  | 'atualizacao_estabelecimento' | 'direitos_titular'

export interface HealthRegion {
  id: number
  name: string
  slug: string
  source: string
}

export interface MacroRegion {
  id: number
  name: string
  slug: string
}

export interface Municipality {
  id: number
  ibge_code6: number
  name: string
  slug: string
  health_region_id: number
  macro_region_id: number | null
  immediate_region: string | null
  intermediate_region: string | null
  is_capital: boolean
  lat: number
  lng: number
  coord_source: string
  area_km2: number | null
  population: number | null
  population_year: number | null
  population_source: string | null
}

export interface Locality {
  id: number
  municipality_id: number
  name: string
  kind: 'distrito' | 'subdistrito' | 'localidade'
  ibge_code: number | null
  lat: number | null
  lng: number | null
  coord_source: string | null
  source: string
}

export interface Specialty {
  id: number
  slug: string
  name: string
  kind: SpecialtyKind
  council: string | null
  parent_id: number | null
  description: string | null
  how_it_works: string | null
  synonyms: string[]
  establishment_categories: EstablishmentCategory[]
  official_reference: string | null
  is_active: boolean
}

export interface AnatomicalRegion {
  id: number
  slug: string
  label: string
  icon_key: string
  body_area: string | null
  description: string
  how_it_works: string
  note: string | null
  sort_order: number
  is_visible: boolean
}

export interface AnatomicalLink {
  anatomical_region_id: number
  specialty_id: number
  is_primary: boolean
  sort_order: number
}

export interface HealthNeed {
  id: number
  slug: string
  term: string
  synonyms: string[]
  guidance: string | null
  red_flag: string | null
  is_active: boolean
}

export interface NeedLink {
  need_id: number
  specialty_id: number
  rank: number
}

export interface Modality {
  id: number
  slug: 'sus' | 'particular' | 'convenio' | string
  name: string
}

export interface EstablishmentType {
  id: number
  slug: string
  name: string
  category: EstablishmentCategory
  cnes_type_codes: number[]
  description: string | null
}

export interface CardSpecialty {
  id: number
  slug: string
  name: string
  kind: SpecialtyKind
  is_primary: boolean
  rqe_number: string | null
  rqe_uf: string | null
  rqe_status: VerificationStatus | null
  is_public: boolean
}

export interface CardEstablishment {
  id: string
  name: string
  municipality_id: number
  lat: number | null
  lng: number | null
  coord_source: string | null
  address: string
  phone: string | null
  data_origin: DataOrigin
  role: string | null
}

export interface CardSchedule {
  id: string
  weekday: number
  municipality_id: number
  establishment_id: string | null
  start_time: string | null
  end_time: string | null
  frequency: 'semanal' | 'quinzenal' | 'mensal' | 'eventual'
  status: ScheduleStatus
  confirmed_at: string | null
  has_confirmed_slots: boolean
  slots_confirmed_until: string | null
  notes: string | null
}

export interface CardCredential {
  id: string
  kind: CredentialKind
  title: string
  institution: string | null
  registry_number: string | null
  registry_uf: string | null
  specialty_id: number | null
  year_start: number | null
  year_end: number | null
  verification_status: VerificationStatus
  verified_at: string | null
}

export interface ProfessionalCard {
  id: string
  full_name: string
  display_name: string | null
  category: ProfessionalCategory
  council: string | null
  council_number: string | null
  council_uf: string | null
  bio: string | null
  experience: string | null
  photo_url: string | null
  phone: string | null
  whatsapp: string | null
  email: string | null
  instagram: string | null
  website: string | null
  booking_url: string | null
  plan: PlanTier
  data_origin: DataOrigin
  verification_status: VerificationStatus
  is_published: boolean
  last_reviewed_at: string | null
  created_at: string
  updated_at: string
  specialty_ids: number[]
  public_specialty_ids: number[]
  specialties: CardSpecialty[]
  municipality_ids: number[]
  modalities: string[]
  establishments: CardEstablishment[]
  schedules: CardSchedule[]
  credentials: CardCredential[]
}

export interface EstablishmentCard {
  id: string
  name: string
  legal_name: string | null
  cnes_code: number | null
  cnes_type_code: number | null
  cnpj: string | null
  municipality_id: number
  locality_id: number | null
  address_street: string | null
  address_number: string | null
  address_district: string | null
  address_complement: string | null
  postal_code: string | null
  lat: number | null
  lng: number | null
  coord_source: string | null
  phone: string | null
  whatsapp: string | null
  email: string | null
  website: string | null
  instagram: string | null
  opening_hours: string | null
  services: string[]
  description: string | null
  is_public_admin: boolean | null
  sus_ambulatorial: boolean | null
  data_origin: DataOrigin
  verification_status: VerificationStatus
  is_published: boolean
  source_updated_at: string | null
  created_at: string
  updated_at: string
  type_id: number
  type_slug: string
  type_name: string
  category: EstablishmentCategory
  specialty_ids: number[]
  modalities: string[]
}

export interface Campaign {
  id: string
  title: string
  description: string
  establishment_id: string | null
  professional_id: string | null
  specialty_id: number | null
  municipality_id: number | null
  starts_at: string
  ends_at: string
  status: 'rascunho' | 'ativa' | 'pausada' | 'encerrada'
  is_sponsored: boolean
  cta_url: string | null
  responsible_note: string | null
  data_origin: DataOrigin
}

export interface Coupon {
  id: string
  code: string
  campaign_id: string | null
  establishment_id: string
  service_description: string
  discount_type: 'percentual' | 'valor_fixo'
  discount_value: number
  rules: string
  valid_from: string
  valid_until: string
  max_uses: number | null
  uses_count: number
  is_active: boolean
  data_origin: DataOrigin
}

export interface Advertisement {
  id: string
  title: string
  body: string | null
  advertiser_name: string
  placement: 'home_destaque' | 'resultados_topo' | 'resultados_lateral' | 'perfil'
  target_url: string | null
  image_url: string | null
  municipality_id: number | null
  specialty_id: number | null
  starts_at: string
  ends_at: string
  is_active: boolean
  impressions: number
  clicks: number
  responsible_note: string | null
  data_origin: DataOrigin
}

export interface ChangeRequest {
  id: string
  request_type: RequestType
  entity_id: string | null
  payload: Record<string, unknown>
  requester_name: string
  requester_email: string
  requester_phone: string | null
  status: 'pendente' | 'aprovada' | 'rejeitada'
  review_notes: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
}

export interface AuditLog {
  id: number
  occurred_at: string
  actor_id: string | null
  actor_label: string | null
  action: string
  entity_type: string
  entity_id: string | null
  old_data: Record<string, unknown> | null
  new_data: Record<string, unknown> | null
  context: string | null
}

export interface VerificationRecord {
  id: string
  entity_type: 'professional' | 'credential' | 'establishment'
  entity_id: string
  check_type: string
  result: 'aprovado' | 'reprovado' | 'inconclusivo'
  method: string
  notes: string | null
  evidence_url: string | null
  checked_by: string | null
  checked_at: string
}

export interface PublicStats {
  municipalities: number
  health_regions: number
  establishments: number
  professionals: number
  demo_professionals: number
}

export interface Indicators {
  generated_at: string
  include_demo: boolean
  totals: {
    professionals_published: number
    professionals_all: number
    professionals_pending: number
    professionals_rejected: number
    unique_doctors: number
    rqe_validated_professionals: number
    establishments: number
    hospitals: number
    clinics: number
    laboratories: number
    imaging: number
    primary_care: number
    requests_pending: number
    credentials_pending: number
    population: number
  }
  /** Chaves no formato origem:status (ex.: importado_cnes:pendente) */
  professionals_by_origin: Record<string, number>
  establishments_by_origin: Record<string, number>
  establishments_by_category: Record<string, number>
  by_category: Record<string, number>
  by_specialty: { id: number; name: string; kind: SpecialtyKind; professionals: number; with_rqe: number }[]
  by_municipality: {
    id: number
    name: string
    health_region_id: number
    population: number | null
    is_capital: boolean
    lat: number
    lng: number
    professionals: number
    doctors: number
    establishments: number
    hospitals: number
    clinics: number
    laboratories: number
    imaging: number
    primary_care: number
    per_10k: number | null
  }[]
  by_region: {
    id: number
    name: string
    municipalities: number
    population: number | null
    professionals: number
    establishments: number
    hospitals: number
  }[]
  capital_vs_interior: Record<'capital' | 'interior', { population: number; professionals: number; establishments: number }>
  gaps: {
    specialty_id: number
    name: string
    sort_order: number
    covered_municipalities: number
    uncovered_municipalities: number
    uncovered_population: number
    uncovered: { municipality_id: number; name: string; population: number | null; nearest_id: number | null; nearest_name: string | null; nearest_km: number | null }[]
  }[]
}
