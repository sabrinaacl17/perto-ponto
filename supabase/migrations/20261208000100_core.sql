-- =============================================================================
-- Perto Ponto — esquema relacional principal
-- Compatível com PostgreSQL 15+ (Supabase) e PGlite (PostgreSQL em WebAssembly,
-- usado no modo local). Nenhuma extensão é obrigatória.
-- Convenção: nomes de tabelas/colunas em inglês (snake_case); conteúdo em português.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Tipos enumerados
-- ---------------------------------------------------------------------------
do $$ begin
  create type user_role as enum ('admin', 'moderador', 'profissional', 'estabelecimento', 'anunciante');
exception when duplicate_object then null; end $$;

do $$ begin
  -- De onde veio o dado. Nunca misturar dado demonstrativo com dado real.
  create type data_origin as enum (
    'cadastro_proprio',   -- enviado pelo próprio profissional/estabelecimento
    'admin',              -- cadastrado pela administração
    'importado_cnes',     -- importado do CNES (Ministério da Saúde)
    'demonstrativo'       -- dado fictício, apenas para demonstração
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type verification_status as enum ('pendente', 'em_analise', 'validado', 'rejeitado', 'suspenso');
exception when duplicate_object then null; end $$;

do $$ begin
  create type specialty_kind as enum (
    'especialidade_medica', -- especialidade reconhecida (CFM/CME)
    'area_atuacao',         -- área de atuação médica (CFM/CME)
    'profissao',            -- outra profissão da saúde (CRP, CRO, CREFITO...)
    'servico'               -- serviço (laboratório, imagem, urgência...)
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type professional_category as enum (
    'medico', 'psicologo', 'fisioterapeuta', 'cirurgiao_dentista', 'enfermeiro',
    'nutricionista', 'fonoaudiologo', 'terapeuta_ocupacional', 'farmaceutico',
    'biomedico', 'outro'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  -- RQE, residência, pós-graduação, mestrado e doutorado são coisas diferentes
  -- e nunca devem ser exibidas como equivalentes.
  create type credential_kind as enum (
    'rqe', 'residencia', 'pos_graduacao', 'mestrado', 'doutorado', 'curso', 'outro'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type locality_kind as enum ('distrito', 'subdistrito', 'localidade');
exception when duplicate_object then null; end $$;

do $$ begin
  -- 'desatualizada' também é calculada automaticamente (ver v_schedules).
  create type schedule_status as enum ('informada', 'confirmada', 'desatualizada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type establishment_category as enum (
    'hospital', 'pronto_atendimento', 'unidade_basica', 'policlinica', 'clinica',
    'consultorio', 'laboratorio', 'imagem', 'apoio_diagnostico', 'reabilitacao',
    'saude_mental', 'hemoterapia', 'outro'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type plan_tier as enum ('gratuito', 'ampliado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type campaign_status as enum ('rascunho', 'ativa', 'pausada', 'encerrada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type ad_placement as enum ('home_destaque', 'resultados_topo', 'resultados_lateral', 'perfil');
exception when duplicate_object then null; end $$;

do $$ begin
  create type request_status as enum ('pendente', 'aprovada', 'rejeitada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type check_result as enum ('aprovado', 'reprovado', 'inconclusivo');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Utilitários
-- ---------------------------------------------------------------------------
create or replace function pp_touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- Território (IBGE + DATASUS)
-- ---------------------------------------------------------------------------
create table if not exists health_macro_regions (
  id          integer primary key,           -- código DATASUS (ex.: 1102)
  name        text not null,
  slug        text not null unique,
  source      text not null
);

create table if not exists health_regions (
  id          integer primary key,           -- código CIR/DATASUS (ex.: 11003)
  name        text not null,
  slug        text not null unique,
  source      text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists municipalities (
  id                  integer primary key,   -- código IBGE com 7 dígitos
  ibge_code6          integer not null unique, -- código de 6 dígitos usado pelo SUS/CNES
  name                text not null,
  slug                text not null unique,
  uf                  char(2) not null default 'RO',
  health_region_id    integer not null references health_regions(id),
  macro_region_id     integer references health_macro_regions(id),
  immediate_region    text,                  -- região geográfica imediata (IBGE)
  intermediate_region text,                  -- região geográfica intermediária (IBGE)
  is_capital          boolean not null default false,
  lat                 double precision not null, -- sede municipal
  lng                 double precision not null,
  coord_source        text not null,
  area_km2            numeric(12, 3),
  population          integer,
  population_year     smallint,
  population_source   text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint municipalities_lat_ro check (lat between -14.0 and -7.5),
  constraint municipalities_lng_ro check (lng between -67.0 and -59.5),
  constraint municipalities_ibge_ro check (id between 1100000 and 1199999)
);
create index if not exists municipalities_region_idx on municipalities (health_region_id);

create table if not exists localities (
  id              serial primary key,
  municipality_id integer not null references municipalities(id) on delete cascade,
  name            text not null,
  kind            locality_kind not null,
  ibge_code       bigint unique,             -- código IBGE do distrito/subdistrito
  lat             double precision,
  lng             double precision,
  coord_source    text,                      -- null = sem coordenada verificada
  source          text not null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint localities_coords_pair check ((lat is null) = (lng is null)),
  constraint localities_unique unique (municipality_id, name, kind)
);
create index if not exists localities_municipality_idx on localities (municipality_id);

-- ---------------------------------------------------------------------------
-- Pessoas com acesso (RBAC). No Supabase, profiles.id = auth.users.id.
-- ---------------------------------------------------------------------------
create table if not exists profiles (
  id          uuid primary key default gen_random_uuid(),
  email       text not null unique,
  full_name   text not null,
  role        user_role not null default 'profissional',
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint profiles_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

-- ---------------------------------------------------------------------------
-- Especialidades, profissões e serviços
-- ---------------------------------------------------------------------------
create table if not exists specialties (
  id                       serial primary key,
  slug                     text not null unique,
  name                     text not null,
  kind                     specialty_kind not null,
  council                  text,             -- CRM, CRP, CRO, CREFITO...
  parent_id                integer references specialties(id) on delete set null,
  description              text,
  how_it_works             text,
  synonyms                 text[] not null default '{}',
  establishment_categories establishment_category[] not null default '{}',
  official_reference       text,
  is_active                boolean not null default true,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

-- Ícones da grade anatômica (cada ícone aponta para uma ou mais especialidades)
create table if not exists anatomical_regions (
  id            serial primary key,
  slug          text not null unique,
  label         text not null,
  icon_key      text not null,
  body_area     text,
  description   text not null,
  how_it_works  text not null,
  note          text,
  sort_order    integer not null default 0,
  is_visible    boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists anatomical_specialties (
  anatomical_region_id integer not null references anatomical_regions(id) on delete cascade,
  specialty_id         integer not null references specialties(id) on delete cascade,
  is_primary           boolean not null default false,
  sort_order           smallint not null default 0,
  primary key (anatomical_region_id, specialty_id)
);
create index if not exists anatomical_specialties_specialty_idx on anatomical_specialties (specialty_id);

-- Busca por necessidades em linguagem simples (não é diagnóstico)
create table if not exists health_needs (
  id         serial primary key,
  slug       text not null unique,
  term       text not null,
  synonyms   text[] not null default '{}',
  guidance   text,
  red_flag   text,
  is_active  boolean not null default true
);

create table if not exists health_need_specialties (
  need_id      integer not null references health_needs(id) on delete cascade,
  specialty_id integer not null references specialties(id) on delete cascade,
  rank         smallint not null default 1,
  primary key (need_id, specialty_id)
);

create table if not exists service_modalities (
  id    serial primary key,
  slug  text not null unique,                -- sus, particular, convenio
  name  text not null
);

-- ---------------------------------------------------------------------------
-- Estabelecimentos
-- ---------------------------------------------------------------------------
create table if not exists establishment_types (
  id               serial primary key,
  slug             text not null unique,
  name             text not null,
  category         establishment_category not null,
  cnes_type_codes  smallint[] not null default '{}',
  description      text
);

create table if not exists establishments (
  id                  uuid primary key default gen_random_uuid(),
  name                text not null,
  legal_name          text,
  type_id             integer not null references establishment_types(id),
  cnes_code           integer unique,
  cnes_type_code      smallint,
  cnpj                text,
  municipality_id     integer not null references municipalities(id),
  locality_id         integer references localities(id) on delete set null,
  address_street      text,
  address_number      text,
  address_district    text,
  address_complement  text,
  postal_code         text,
  lat                 double precision,
  lng                 double precision,
  coord_source        text,                  -- cnes | admin | cadastro | null
  phone               text,
  whatsapp            text,
  email               text,
  website             text,
  instagram           text,
  opening_hours       text,
  services            text[] not null default '{}',
  description         text,
  is_public_admin     boolean,               -- administração pública (natureza jurídica CNES)
  sus_ambulatorial    boolean,               -- atendimento ambulatorial SUS declarado ao CNES
  data_origin         data_origin not null,
  verification_status verification_status not null default 'pendente',
  is_published        boolean not null default false,
  source_updated_at   date,
  created_by          uuid references profiles(id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint establishments_coords_pair check ((lat is null) = (lng is null)),
  constraint establishments_cnpj_format check (cnpj is null or cnpj ~ '^[0-9]{14}$'),
  constraint establishments_cep_format check (postal_code is null or postal_code ~ '^[0-9]{8}$')
);
create index if not exists establishments_municipality_idx on establishments (municipality_id);
create index if not exists establishments_type_idx on establishments (type_id);
create index if not exists establishments_visibility_idx on establishments (is_published, verification_status);
create index if not exists establishments_cnpj_idx on establishments (cnpj);

create table if not exists establishment_specialties (
  establishment_id uuid not null references establishments(id) on delete cascade,
  specialty_id     integer not null references specialties(id) on delete cascade,
  primary key (establishment_id, specialty_id)
);
create index if not exists establishment_specialties_specialty_idx on establishment_specialties (specialty_id);

create table if not exists establishment_modalities (
  establishment_id uuid not null references establishments(id) on delete cascade,
  modality_id      integer not null references service_modalities(id) on delete cascade,
  primary key (establishment_id, modality_id)
);

-- ---------------------------------------------------------------------------
-- Profissionais
-- ---------------------------------------------------------------------------
create table if not exists professionals (
  id                      uuid primary key default gen_random_uuid(),
  full_name               text not null,
  display_name            text,
  category                professional_category not null,
  council                 text,              -- CRM, CRP, CRO, CREFITO, COREN, CRN, CRFa, CRF, CRBM
  council_number          text,
  council_uf              char(2),
  bio                     text,
  experience              text,
  photo_url               text,
  phone                   text,
  whatsapp                text,
  email                   text,
  instagram               text,
  website                 text,
  booking_url             text,
  plan                    plan_tier not null default 'gratuito',
  data_origin             data_origin not null default 'cadastro_proprio',
  verification_status     verification_status not null default 'pendente',
  is_published            boolean not null default false,
  consent_publication_at  timestamptz,       -- LGPD: consentimento para publicar os dados
  profile_id              uuid references profiles(id) on delete set null,
  last_reviewed_at        timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  -- Um mesmo registro profissional (ex.: CRM + UF) só pode existir uma vez:
  -- um médico em vários estabelecimentos continua sendo um único médico.
  constraint professionals_council_unique unique (council, council_number, council_uf),
  constraint professionals_doctor_crm check (
    category <> 'medico' or (council = 'CRM' and council_number is not null and council_uf is not null)
  ),
  -- Só publica quem está validado (o pagamento nunca interfere nisso).
  constraint professionals_publish_requires_validation check (
    not is_published or verification_status = 'validado'
  )
);
create index if not exists professionals_visibility_idx on professionals (is_published, verification_status);
create index if not exists professionals_category_idx on professionals (category);

create table if not exists professional_credentials (
  id                  uuid primary key default gen_random_uuid(),
  professional_id     uuid not null references professionals(id) on delete cascade,
  kind                credential_kind not null,
  title               text not null,
  institution         text,
  registry_number     text,                  -- nº do RQE ou de outro registro
  registry_uf         char(2),
  specialty_id        integer references specialties(id) on delete set null,
  year_start          smallint,
  year_end            smallint,
  verification_status verification_status not null default 'pendente',
  verified_at         timestamptz,
  verified_by         uuid references profiles(id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint credentials_rqe_fields check (
    kind <> 'rqe' or (registry_number is not null and specialty_id is not null)
  ),
  constraint credentials_years check (year_end is null or year_start is null or year_end >= year_start)
);
create index if not exists credentials_professional_idx on professional_credentials (professional_id);

-- Documentos comprobatórios ficam separados e só a equipe administrativa os lê.
create table if not exists credential_documents (
  id            uuid primary key default gen_random_uuid(),
  credential_id uuid not null references professional_credentials(id) on delete cascade,
  storage_path  text not null,               -- caminho em armazenamento privado (ex.: bucket Supabase)
  file_name     text,
  uploaded_at   timestamptz not null default now()
);

create table if not exists professional_specialties (
  professional_id   uuid not null references professionals(id) on delete cascade,
  specialty_id      integer not null references specialties(id) on delete cascade,
  rqe_credential_id uuid references professional_credentials(id) on delete set null,
  is_primary        boolean not null default false,
  primary key (professional_id, specialty_id)
);
create index if not exists professional_specialties_specialty_idx on professional_specialties (specialty_id);

create table if not exists professional_establishments (
  professional_id  uuid not null references professionals(id) on delete cascade,
  establishment_id uuid not null references establishments(id) on delete cascade,
  role             text,
  created_at       timestamptz not null default now(),
  primary key (professional_id, establishment_id)
);
create index if not exists professional_establishments_est_idx on professional_establishments (establishment_id);

create table if not exists professional_municipalities (
  professional_id uuid not null references professionals(id) on delete cascade,
  municipality_id integer not null references municipalities(id) on delete cascade,
  primary key (professional_id, municipality_id)
);
create index if not exists professional_municipalities_mun_idx on professional_municipalities (municipality_id);

create table if not exists professional_modalities (
  professional_id uuid not null references professionals(id) on delete cascade,
  modality_id     integer not null references service_modalities(id) on delete cascade,
  primary key (professional_id, modality_id)
);

-- Agenda territorial: onde e quando o profissional costuma atender.
-- NÃO representa vaga disponível; vagas só aparecem quando confirmadas.
create table if not exists schedules (
  id                     uuid primary key default gen_random_uuid(),
  professional_id        uuid not null references professionals(id) on delete cascade,
  municipality_id        integer not null references municipalities(id),
  establishment_id       uuid references establishments(id) on delete set null,
  weekday                smallint not null,  -- 0 = domingo ... 6 = sábado
  start_time             time,
  end_time               time,
  frequency              text not null default 'semanal',
  status                 schedule_status not null default 'informada',
  confirmed_at           timestamptz,
  confirmed_by           uuid references profiles(id) on delete set null,
  slots_confirmed_until  date,               -- vagas confirmadas pela administração até esta data
  notes                  text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  constraint schedules_weekday check (weekday between 0 and 6),
  constraint schedules_frequency check (frequency in ('semanal', 'quinzenal', 'mensal', 'eventual')),
  constraint schedules_times check (end_time is null or start_time is null or end_time > start_time),
  constraint schedules_confirmed check (status <> 'confirmada' or confirmed_at is not null)
);
create index if not exists schedules_professional_idx on schedules (professional_id);
create index if not exists schedules_municipality_idx on schedules (municipality_id);

-- ---------------------------------------------------------------------------
-- Comercial: campanhas, cupons e publicidade (sempre identificados)
-- ---------------------------------------------------------------------------
create table if not exists campaigns (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  description      text not null,
  establishment_id uuid references establishments(id) on delete cascade,
  professional_id  uuid references professionals(id) on delete cascade,
  specialty_id     integer references specialties(id) on delete set null,
  municipality_id  integer references municipalities(id) on delete set null,
  starts_at        date not null,
  ends_at          date not null,
  status           campaign_status not null default 'rascunho',
  is_sponsored     boolean not null default true,
  cta_url          text,
  responsible_note text,                    -- ex.: diretor técnico + CRM/RQE (Res. CFM 2.336/2023)
  data_origin      data_origin not null default 'admin',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint campaigns_period check (ends_at >= starts_at),
  constraint campaigns_owner check (establishment_id is not null or professional_id is not null)
);
create index if not exists campaigns_active_idx on campaigns (status, starts_at, ends_at);

create table if not exists coupons (
  id                  uuid primary key default gen_random_uuid(),
  code                text not null unique,
  campaign_id         uuid references campaigns(id) on delete cascade,
  establishment_id    uuid not null references establishments(id) on delete cascade,
  service_description text not null,
  discount_type       text not null,
  discount_value      numeric(10, 2),
  rules               text not null,
  valid_from          date not null,
  valid_until         date not null,
  max_uses            integer,
  uses_count          integer not null default 0,
  is_active           boolean not null default true,
  data_origin         data_origin not null default 'admin',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint coupons_code_format check (code ~ '^[A-Z0-9-]{4,24}$'),
  constraint coupons_period check (valid_until >= valid_from),
  constraint coupons_discount_type check (discount_type in ('percentual', 'valor_fixo')),
  constraint coupons_discount_value check (
    discount_value is not null and discount_value > 0 and
    (discount_type <> 'percentual' or discount_value <= 100)
  ),
  constraint coupons_uses check (max_uses is null or uses_count <= max_uses)
);

create table if not exists advertisements (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  body             text,
  advertiser_name  text not null,
  placement        ad_placement not null,
  target_url       text,
  image_url        text,
  municipality_id  integer references municipalities(id) on delete set null,
  specialty_id     integer references specialties(id) on delete set null,
  starts_at        date not null,
  ends_at          date not null,
  is_active        boolean not null default true,
  impressions      integer not null default 0,
  clicks           integer not null default 0,
  responsible_note text,
  data_origin      data_origin not null default 'admin',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint advertisements_period check (ends_at >= starts_at)
);

-- ---------------------------------------------------------------------------
-- Validação, solicitações e auditoria
-- ---------------------------------------------------------------------------
create table if not exists verification_records (
  id           uuid primary key default gen_random_uuid(),
  entity_type  text not null,
  entity_id    uuid not null,
  check_type   text not null,
  result       check_result not null,
  method       text not null,
  notes        text,
  evidence_url text,
  checked_by   uuid references profiles(id) on delete set null,
  checked_at   timestamptz not null default now(),
  constraint verification_entity_type check (entity_type in ('professional', 'credential', 'establishment')),
  constraint verification_check_type check (
    check_type in ('registro_conselho', 'rqe', 'documento', 'cnes', 'cnpj', 'endereco', 'contato', 'agenda')
  )
);
create index if not exists verification_entity_idx on verification_records (entity_type, entity_id);

create table if not exists change_requests (
  id              uuid primary key default gen_random_uuid(),
  request_type    text not null,
  entity_id       uuid,
  payload         jsonb not null,
  requester_name  text not null,
  requester_email text not null,
  requester_phone text,
  status          request_status not null default 'pendente',
  review_notes    text,
  reviewed_by     uuid references profiles(id) on delete set null,
  reviewed_at     timestamptz,
  created_at      timestamptz not null default now(),
  constraint change_requests_type check (
    request_type in ('novo_profissional', 'novo_estabelecimento', 'atualizacao_profissional',
                     'atualizacao_estabelecimento', 'direitos_titular')
  )
);
create index if not exists change_requests_status_idx on change_requests (status, created_at);

create table if not exists audit_logs (
  id           bigserial primary key,
  occurred_at  timestamptz not null default now(),
  actor_id     uuid,
  actor_label  text,
  action       text not null,
  entity_type  text not null,
  entity_id    text,
  old_data     jsonb,
  new_data     jsonb,
  context      text
);
create index if not exists audit_logs_entity_idx on audit_logs (entity_type, entity_id);
create index if not exists audit_logs_time_idx on audit_logs (occurred_at desc);

-- ---------------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'health_regions', 'municipalities', 'localities', 'profiles', 'specialties',
    'anatomical_regions', 'establishments', 'professionals', 'professional_credentials',
    'schedules', 'campaigns', 'coupons', 'advertisements'
  ] loop
    execute format('drop trigger if exists %I on %I', t || '_touch', t);
    execute format('create trigger %I before update on %I for each row execute function pp_touch_updated_at()', t || '_touch', t);
  end loop;
end $$;
