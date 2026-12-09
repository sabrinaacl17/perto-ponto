-- =============================================================================
-- Perto Ponto — funções, auditoria, visões e RPCs
-- As regras de negócio sensíveis (validação, publicação, auditoria) ficam no
-- banco, para valerem igualmente no modo local (PGlite) e no Supabase.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Utilitários puros
-- ---------------------------------------------------------------------------
create or replace function pp_normalize(input text) returns text
language sql immutable parallel safe as $$
  select lower(translate(coalesce(input, ''),
    'ÁÀÂÃÄáàâãäÉÈÊËéèêëÍÌÎÏíìîïÓÒÔÕÖóòôõöÚÙÛÜúùûüÇçÑñ''’-',
    'AAAAAaaaaaEEEEeeeeIIIIiiiiOOOOOoooooUUUUuuuuCcNn   '))
$$;

-- Distância em linha reta (fórmula de haversine), em km.
create or replace function pp_haversine_km(lat1 double precision, lng1 double precision,
                                           lat2 double precision, lng2 double precision)
returns double precision language sql immutable parallel safe as $$
  select case when lat1 is null or lng1 is null or lat2 is null or lng2 is null then null else
    2 * 6371.0088 * asin(least(1.0, sqrt(
      power(sin(radians(lat2 - lat1) / 2), 2) +
      cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
    ))) end
$$;

-- Aceita apenas URLs http(s) — impede links "javascript:" e similares.
create or replace function pp_safe_url(input text) returns text
language sql immutable as $$
  select case when input is null or btrim(input) = '' then null
              when btrim(input) ~* '^https?://[^\s<>"]+$' and length(btrim(input)) <= 500 then btrim(input)
              else null end
$$;

create or replace function pp_digits(input text) returns text
language sql immutable as $$
  select nullif(regexp_replace(coalesce(input, ''), '[^0-9]', '', 'g'), '')
$$;

create or replace function pp_clean(input text, max_len integer default 200) returns text
language sql immutable as $$
  select nullif(left(btrim(regexp_replace(coalesce(input, ''), '[\u0000-\u0008\u000B\u000C\u000E-\u001F]', '', 'g')), max_len), '')
$$;

create or replace function pp_instagram(input text) returns text
language sql immutable as $$
  select case when x ~ '^[A-Za-z0-9._]{1,30}$' then x else null end
  from (select regexp_replace(btrim(coalesce(input, '')), '^(https?://(www\.)?instagram\.com/|@)', '') as x) s
$$;

create or replace function pp_schedule_stale_days() returns integer
language sql immutable as $$ select 120 $$;

-- Regra de exibição de especialidade (Res. CFM 2.336/2023): médico só é apresentado
-- como especialista/área de atuação com RQE validado.
create or replace function pp_specialty_is_public(p_category professional_category,
                                                  p_kind specialty_kind,
                                                  p_rqe_status verification_status)
returns boolean language sql immutable as $$
  select case
    when p_category = 'medico' and p_kind in ('especialidade_medica', 'area_atuacao')
      then coalesce(p_rqe_status = 'validado', false)
    else true
  end
$$;

-- Valida as especialidades informadas para um profissional (usada nos cadastros).
create or replace function pp_check_professional_specialties(p_category professional_category,
                                                             p_specialty_ids integer[],
                                                             p_credentials jsonb)
returns void language plpgsql stable as $$
declare
  v_medical integer;
  v_missing text;
begin
  if p_category = 'medico' then
    select count(*) into v_medical from specialties
    where id = any (p_specialty_ids) and kind = 'especialidade_medica';
    if v_medical > 2 then
      raise exception 'Médicos podem divulgar até 2 especialidades (Res. CFM 2.336/2023, art. 9º, §1º, f).'
        using errcode = '22023';
    end if;
    select string_agg(s.name, ', ') into v_missing
    from specialties s
    where s.id = any (p_specialty_ids)
      and s.kind in ('especialidade_medica', 'area_atuacao')
      and not exists (
        select 1 from jsonb_array_elements(coalesce(p_credentials, '[]'::jsonb)) c
        where c ->> 'kind' = 'rqe' and (c ->> 'specialty_id')::int = s.id
          and coalesce(btrim(c ->> 'registry_number'), '') <> '');
    if v_missing is not null then
      raise exception 'Informe o número do RQE para: %. Sem RQE, use "Atendimento médico geral" e registre pós-graduações como títulos (NÃO ESPECIALISTA).', v_missing
        using errcode = '22023';
    end if;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Identidade e papéis (RBAC)
-- No Supabase, o usuário vem do JWT (sessão "authenticator").
-- No modo local, o app define pp.user_id dentro de cada transação.
-- ---------------------------------------------------------------------------
create or replace function pp_current_user_id() returns uuid
language sql stable as $$
  select case
    when session_user = 'authenticator' then
      nullif(coalesce(
        nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub',
        current_setting('request.jwt.claim.sub', true)
      ), '')::uuid
    else nullif(current_setting('pp.user_id', true), '')::uuid
  end
$$;

create or replace function pp_current_role() returns text
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select role::text from profiles where id = pp_current_user_id() and is_active),
    'anon')
$$;

create or replace function pp_is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select pp_current_role() in ('admin', 'moderador')
$$;

create or replace function pp_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select pp_current_role() = 'admin'
$$;

create or replace function pp_require_staff() returns void
language plpgsql stable as $$
begin
  if not pp_is_staff() then
    raise exception 'Acesso negado: requer perfil administrativo.' using errcode = '42501';
  end if;
end $$;

create or replace function pp_require_admin() returns void
language plpgsql stable as $$
begin
  if not pp_is_admin() then
    raise exception 'Acesso negado: requer perfil de administradora.' using errcode = '42501';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Auditoria automática
-- ---------------------------------------------------------------------------
create or replace function pp_audit() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_old jsonb;
  v_new jsonb;
  v_actor uuid;
begin
  if coalesce(current_setting('pp.skip_audit', true), '') = 'on' then
    return null;
  end if;
  if tg_op in ('UPDATE', 'DELETE') then v_old := to_jsonb(old); end if;
  if tg_op in ('INSERT', 'UPDATE') then v_new := to_jsonb(new); end if;
  if tg_op = 'UPDATE' and (v_old - 'updated_at') = (v_new - 'updated_at') then
    return null;
  end if;
  v_actor := pp_current_user_id();
  insert into audit_logs (actor_id, actor_label, action, entity_type, entity_id, old_data, new_data, context)
  values (
    v_actor,
    (select email from profiles where id = v_actor),
    tg_op,
    tg_table_name,
    coalesce(v_new ->> 'id', v_old ->> 'id', v_new ->> 'professional_id', v_old ->> 'professional_id'),
    v_old,
    v_new,
    nullif(current_setting('pp.audit_context', true), '')
  );
  return null;
end $$;

create or replace function pp_log(p_action text, p_entity_type text, p_entity_id text, p_data jsonb default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_actor uuid := pp_current_user_id();
begin
  insert into audit_logs (actor_id, actor_label, action, entity_type, entity_id, new_data, context)
  values (v_actor, (select email from profiles where id = v_actor), p_action, p_entity_type, p_entity_id, p_data,
          nullif(current_setting('pp.audit_context', true), ''));
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'health_regions', 'municipalities', 'localities', 'profiles', 'specialties',
    'anatomical_regions', 'establishments', 'professionals', 'professional_credentials',
    'schedules', 'campaigns', 'coupons', 'advertisements', 'change_requests', 'health_needs'
  ] loop
    execute format('drop trigger if exists %I on %I', t || '_audit', t);
    execute format('create trigger %I after insert or update or delete on %I for each row execute function pp_audit()', t || '_audit', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Visões de leitura (security_invoker: respeitam as políticas RLS de quem consulta)
-- ---------------------------------------------------------------------------
create or replace view v_schedules with (security_invoker = true) as
select
  s.*,
  case
    when s.status = 'desatualizada' then 'desatualizada'
    when coalesce(s.confirmed_at, s.updated_at) < now() - make_interval(days => pp_schedule_stale_days())
      then 'desatualizada'
    else s.status::text
  end as effective_status,
  (s.slots_confirmed_until is not null and s.slots_confirmed_until >= current_date) as has_confirmed_slots
from schedules s;

-- Presença territorial de cada profissional (municípios declarados, agenda e vínculos)
create or replace view v_professional_presence with (security_invoker = true) as
select professional_id, municipality_id from professional_municipalities
union
select professional_id, municipality_id from schedules
union
select pe.professional_id, e.municipality_id
from professional_establishments pe join establishments e on e.id = pe.establishment_id;

create or replace view v_professional_cards with (security_invoker = true) as
select
  p.id, p.full_name, p.display_name, p.category, p.council, p.council_number, p.council_uf,
  p.bio, p.experience, p.photo_url, p.phone, p.whatsapp, p.email, p.instagram, p.website,
  p.booking_url, p.plan, p.data_origin, p.verification_status, p.is_published,
  p.last_reviewed_at, p.created_at, p.updated_at,
  coalesce((select array_agg(ps.specialty_id order by ps.is_primary desc, ps.specialty_id)
            from professional_specialties ps where ps.professional_id = p.id), '{}') as specialty_ids,
  -- Especialidades que podem ser exibidas/buscadas publicamente. Para médicos,
  -- especialidade ou área de atuação só conta com RQE validado (Res. CFM 2.336/2023,
  -- arts. 4º e 11, I). Demais profissões e serviços não dependem de RQE.
  coalesce((select array_agg(ps.specialty_id order by ps.is_primary desc, ps.specialty_id)
            from professional_specialties ps
            join specialties sp on sp.id = ps.specialty_id
            left join professional_credentials c on c.id = ps.rqe_credential_id
            where ps.professional_id = p.id
              and pp_specialty_is_public(p.category, sp.kind, c.verification_status)), '{}') as public_specialty_ids,
  coalesce((select jsonb_agg(jsonb_build_object(
              'id', sp.id, 'slug', sp.slug, 'name', sp.name, 'kind', sp.kind,
              'is_primary', ps.is_primary, 'rqe_number', c.registry_number,
              'rqe_uf', c.registry_uf, 'rqe_status', c.verification_status,
              'is_public', pp_specialty_is_public(p.category, sp.kind, c.verification_status))
            order by ps.is_primary desc, sp.name)
            from professional_specialties ps
            join specialties sp on sp.id = ps.specialty_id
            left join professional_credentials c on c.id = ps.rqe_credential_id
            where ps.professional_id = p.id), '[]'::jsonb) as specialties,
  coalesce((select array_agg(distinct pr.municipality_id)
            from v_professional_presence pr where pr.professional_id = p.id), '{}') as municipality_ids,
  coalesce((select array_agg(m.slug order by m.slug)
            from professional_modalities x join service_modalities m on m.id = x.modality_id
            where x.professional_id = p.id), '{}') as modalities,
  coalesce((select jsonb_agg(jsonb_build_object(
              'id', e.id, 'name', e.name, 'municipality_id', e.municipality_id,
              'lat', e.lat, 'lng', e.lng, 'coord_source', e.coord_source,
              'address', concat_ws(', ', nullif(concat_ws(' ', e.address_street, e.address_number), ''), e.address_district),
              'phone', e.phone, 'data_origin', e.data_origin, 'role', pe.role)
            order by e.name)
            from professional_establishments pe join establishments e on e.id = pe.establishment_id
            where pe.professional_id = p.id), '[]'::jsonb) as establishments,
  coalesce((select jsonb_agg(jsonb_build_object(
              'id', s.id, 'weekday', s.weekday, 'municipality_id', s.municipality_id,
              'establishment_id', s.establishment_id, 'start_time', s.start_time, 'end_time', s.end_time,
              'frequency', s.frequency, 'status', s.effective_status, 'confirmed_at', s.confirmed_at,
              'has_confirmed_slots', s.has_confirmed_slots, 'slots_confirmed_until', s.slots_confirmed_until,
              'notes', s.notes)
            order by s.weekday, s.start_time)
            from v_schedules s where s.professional_id = p.id), '[]'::jsonb) as schedules,
  coalesce((select jsonb_agg(jsonb_build_object(
              'id', c.id, 'kind', c.kind, 'title', c.title, 'institution', c.institution,
              'registry_number', c.registry_number, 'registry_uf', c.registry_uf,
              'specialty_id', c.specialty_id, 'year_start', c.year_start, 'year_end', c.year_end,
              'verification_status', c.verification_status, 'verified_at', c.verified_at)
            order by c.kind, c.year_end desc nulls last)
            from professional_credentials c where c.professional_id = p.id), '[]'::jsonb) as credentials
from professionals p;

create or replace view v_establishment_cards with (security_invoker = true) as
select
  e.id, e.name, e.legal_name, e.cnes_code, e.cnes_type_code, e.cnpj, e.municipality_id, e.locality_id,
  e.address_street, e.address_number, e.address_district, e.address_complement, e.postal_code,
  e.lat, e.lng, e.coord_source, e.phone, e.whatsapp, e.email, e.website, e.instagram,
  e.opening_hours, e.services, e.description, e.is_public_admin, e.sus_ambulatorial,
  e.data_origin, e.verification_status, e.is_published, e.source_updated_at,
  e.created_at, e.updated_at,
  t.id as type_id, t.slug as type_slug, t.name as type_name, t.category,
  coalesce((select array_agg(es.specialty_id) from establishment_specialties es
            where es.establishment_id = e.id), '{}') as specialty_ids,
  coalesce((select array_agg(m.slug order by m.slug)
            from establishment_modalities x join service_modalities m on m.id = x.modality_id
            where x.establishment_id = e.id), '{}') as modalities
from establishments e
join establishment_types t on t.id = e.type_id;

-- ---------------------------------------------------------------------------
-- RPCs públicas
-- ---------------------------------------------------------------------------
create or replace function pp_public_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'municipalities', (select count(*) from municipalities),
    'health_regions', (select count(*) from health_regions),
    'establishments', (select count(*) from establishments where is_published),
    'professionals', (select count(*) from professionals where is_published and verification_status = 'validado'),
    'demo_professionals', (select count(*) from professionals where is_published and data_origin = 'demonstrativo')
  )
$$;

create or replace function pp_track_ad(p_ad_id uuid, p_kind text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform set_config('pp.skip_audit', 'on', true);
  if p_kind = 'impression' then
    update advertisements set impressions = impressions + 1 where id = p_ad_id and is_active;
  elsif p_kind = 'click' then
    update advertisements set clicks = clicks + 1 where id = p_ad_id and is_active;
  end if;
end $$;

-- Cadastro público de profissional: entra como PENDENTE e NÃO publicado.
create or replace function pp_submit_professional(payload jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
  v_category professional_category;
  v_council text;
  v_cred jsonb;
  v_cred_id uuid;
  v_sched jsonb;
  v_requester jsonb := coalesce(payload -> 'requester', '{}'::jsonb);
begin
  if coalesce((payload ->> 'consent')::boolean, false) is not true then
    raise exception 'É necessário autorizar a publicação dos dados profissionais (LGPD).' using errcode = '22023';
  end if;
  if pp_clean(payload ->> 'full_name', 160) is null or length(pp_clean(payload ->> 'full_name', 160)) < 5 then
    raise exception 'Informe o nome completo.' using errcode = '22023';
  end if;
  v_category := (payload ->> 'category')::professional_category;
  v_council := upper(pp_clean(payload ->> 'council', 12));
  if v_category = 'medico' then v_council := 'CRM'; end if;
  if v_council is null or pp_clean(payload ->> 'council_number', 20) is null then
    raise exception 'Informe o número de registro no conselho profissional.' using errcode = '22023';
  end if;
  if coalesce(jsonb_array_length(payload -> 'specialty_ids'), 0) = 0 then
    raise exception 'Selecione ao menos uma especialidade ou área.' using errcode = '22023';
  end if;
  if pp_clean(v_requester ->> 'email', 160) is null
     or (v_requester ->> 'email') !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Informe um e-mail de contato válido para a análise do cadastro.' using errcode = '22023';
  end if;
  perform pp_check_professional_specialties(
    v_category,
    array(select jsonb_array_elements_text(payload -> 'specialty_ids')::int),
    payload -> 'credentials');
  if exists (select 1 from professionals
             where council = v_council
               and council_number = pp_clean(payload ->> 'council_number', 20)
               and council_uf = upper(pp_clean(payload ->> 'council_uf', 2))) then
    raise exception 'Já existe um cadastro com este registro profissional. Use "Solicitar atualização".' using errcode = '23505';
  end if;

  perform set_config('pp.audit_context', 'cadastro_publico', true);

  insert into professionals (
    full_name, display_name, category, council, council_number, council_uf, bio, experience,
    photo_url, phone, whatsapp, email, instagram, website, booking_url, plan, data_origin,
    verification_status, is_published, consent_publication_at
  ) values (
    pp_clean(payload ->> 'full_name', 160),
    pp_clean(payload ->> 'display_name', 160),
    v_category,
    v_council,
    pp_clean(payload ->> 'council_number', 20),
    upper(pp_clean(payload ->> 'council_uf', 2)),
    pp_clean(payload ->> 'bio', 1500),
    pp_clean(payload ->> 'experience', 2000),
    pp_safe_url(payload ->> 'photo_url'),
    pp_digits(payload ->> 'phone'),
    pp_digits(payload ->> 'whatsapp'),
    lower(pp_clean(payload ->> 'email', 160)),
    pp_instagram(payload ->> 'instagram'),
    pp_safe_url(payload ->> 'website'),
    pp_safe_url(payload ->> 'booking_url'),
    case when payload ->> 'plan' = 'ampliado' then 'ampliado'::plan_tier else 'gratuito'::plan_tier end,
    'cadastro_proprio', 'pendente', false, now()
  ) returning id into v_id;

  insert into professional_specialties (professional_id, specialty_id, is_primary)
  select v_id, s.id, coalesce(s.id = coalesce((payload ->> 'primary_specialty_id')::int, (payload -> 'specialty_ids' ->> 0)::int), false)
  from specialties s
  where s.id in (select jsonb_array_elements_text(payload -> 'specialty_ids')::int)
  on conflict do nothing;

  for v_cred in select * from jsonb_array_elements(coalesce(payload -> 'credentials', '[]'::jsonb)) loop
    insert into professional_credentials (professional_id, kind, title, institution, registry_number,
                                          registry_uf, specialty_id, year_start, year_end)
    values (v_id, (v_cred ->> 'kind')::credential_kind, pp_clean(v_cred ->> 'title', 200),
            pp_clean(v_cred ->> 'institution', 200), pp_clean(v_cred ->> 'registry_number', 30),
            upper(pp_clean(v_cred ->> 'registry_uf', 2)), (v_cred ->> 'specialty_id')::int,
            (v_cred ->> 'year_start')::smallint, (v_cred ->> 'year_end')::smallint)
    returning id into v_cred_id;
    if v_cred ->> 'kind' = 'rqe' then
      update professional_specialties set rqe_credential_id = v_cred_id
      where professional_id = v_id and specialty_id = (v_cred ->> 'specialty_id')::int;
    end if;
  end loop;

  insert into professional_municipalities (professional_id, municipality_id)
  select v_id, m.id from municipalities m
  where m.id in (select jsonb_array_elements_text(coalesce(payload -> 'municipality_ids', '[]'::jsonb))::int)
  on conflict do nothing;

  insert into professional_modalities (professional_id, modality_id)
  select v_id, sm.id from service_modalities sm
  where sm.slug in (select jsonb_array_elements_text(coalesce(payload -> 'modality_slugs', '[]'::jsonb)))
  on conflict do nothing;

  insert into professional_establishments (professional_id, establishment_id)
  select v_id, e.id from establishments e
  where e.id in (select jsonb_array_elements_text(coalesce(payload -> 'establishment_ids', '[]'::jsonb))::uuid)
  on conflict do nothing;

  for v_sched in select * from jsonb_array_elements(coalesce(payload -> 'schedules', '[]'::jsonb)) loop
    insert into schedules (professional_id, municipality_id, establishment_id, weekday, start_time,
                           end_time, frequency, status, notes)
    values (v_id, (v_sched ->> 'municipality_id')::int, nullif(v_sched ->> 'establishment_id', '')::uuid,
            (v_sched ->> 'weekday')::smallint, nullif(v_sched ->> 'start_time', '')::time,
            nullif(v_sched ->> 'end_time', '')::time, coalesce(nullif(v_sched ->> 'frequency', ''), 'semanal'),
            'informada', pp_clean(v_sched ->> 'notes', 300));
  end loop;

  insert into change_requests (request_type, entity_id, payload, requester_name, requester_email, requester_phone)
  values ('novo_profissional', v_id, payload - 'requester',
          coalesce(pp_clean(v_requester ->> 'name', 160), pp_clean(payload ->> 'full_name', 160)),
          lower(pp_clean(v_requester ->> 'email', 160)), pp_digits(v_requester ->> 'phone'));

  return v_id;
end $$;

-- Cadastro público de estabelecimento: entra como PENDENTE e NÃO publicado.
create or replace function pp_submit_establishment(payload jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
  v_requester jsonb := coalesce(payload -> 'requester', '{}'::jsonb);
  v_lat double precision := (payload ->> 'lat')::double precision;
  v_lng double precision := (payload ->> 'lng')::double precision;
begin
  if coalesce((payload ->> 'consent')::boolean, false) is not true then
    raise exception 'É necessário autorizar a publicação dos dados do estabelecimento.' using errcode = '22023';
  end if;
  if pp_clean(payload ->> 'name', 200) is null then
    raise exception 'Informe o nome do estabelecimento.' using errcode = '22023';
  end if;
  if not exists (select 1 from municipalities where id = (payload ->> 'municipality_id')::int) then
    raise exception 'Selecione um município de Rondônia.' using errcode = '22023';
  end if;
  if (v_lat is null) <> (v_lng is null)
     or (v_lat is not null and (v_lat not between -14.0 and -7.5 or v_lng not between -67.0 and -59.5)) then
    raise exception 'Coordenadas fora de Rondônia.' using errcode = '22023';
  end if;
  if pp_clean(v_requester ->> 'email', 160) is null
     or (v_requester ->> 'email') !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Informe um e-mail de contato válido para a análise do cadastro.' using errcode = '22023';
  end if;
  if (payload ->> 'cnes_code') is not null
     and exists (select 1 from establishments where cnes_code = (payload ->> 'cnes_code')::int) then
    raise exception 'Este CNES já está cadastrado. Use "Solicitar atualização".' using errcode = '23505';
  end if;

  perform set_config('pp.audit_context', 'cadastro_publico', true);

  insert into establishments (
    name, legal_name, type_id, cnes_code, cnpj, municipality_id, address_street, address_number,
    address_district, address_complement, postal_code, lat, lng, coord_source, phone, whatsapp,
    email, website, instagram, opening_hours, services, description, data_origin,
    verification_status, is_published
  ) values (
    pp_clean(payload ->> 'name', 200), pp_clean(payload ->> 'legal_name', 200),
    (payload ->> 'type_id')::int, (payload ->> 'cnes_code')::int, pp_digits(payload ->> 'cnpj'),
    (payload ->> 'municipality_id')::int, pp_clean(payload ->> 'address_street', 200),
    pp_clean(payload ->> 'address_number', 20), pp_clean(payload ->> 'address_district', 120),
    pp_clean(payload ->> 'address_complement', 120), pp_digits(payload ->> 'postal_code'),
    v_lat, v_lng, case when v_lat is not null then 'cadastro' end,
    pp_digits(payload ->> 'phone'), pp_digits(payload ->> 'whatsapp'), lower(pp_clean(payload ->> 'email', 160)),
    pp_safe_url(payload ->> 'website'), pp_instagram(payload ->> 'instagram'),
    pp_clean(payload ->> 'opening_hours', 300),
    coalesce((select array_agg(pp_clean(x, 120)) from jsonb_array_elements_text(coalesce(payload -> 'services', '[]'::jsonb)) x
              where pp_clean(x, 120) is not null), '{}'),
    pp_clean(payload ->> 'description', 1500), 'cadastro_proprio', 'pendente', false
  ) returning id into v_id;

  insert into establishment_specialties (establishment_id, specialty_id)
  select v_id, s.id from specialties s
  where s.id in (select jsonb_array_elements_text(coalesce(payload -> 'specialty_ids', '[]'::jsonb))::int)
  on conflict do nothing;

  insert into establishment_modalities (establishment_id, modality_id)
  select v_id, sm.id from service_modalities sm
  where sm.slug in (select jsonb_array_elements_text(coalesce(payload -> 'modality_slugs', '[]'::jsonb)))
  on conflict do nothing;

  insert into change_requests (request_type, entity_id, payload, requester_name, requester_email, requester_phone)
  values ('novo_estabelecimento', v_id, payload - 'requester',
          coalesce(pp_clean(v_requester ->> 'name', 160), pp_clean(payload ->> 'name', 200)),
          lower(pp_clean(v_requester ->> 'email', 160)), pp_digits(v_requester ->> 'phone'));
  return v_id;
end $$;

-- Pedido de atualização de dados ou de direitos do titular (LGPD)
create or replace function pp_submit_change_request(p_type text, p_entity_id uuid, p_payload jsonb,
                                                    p_name text, p_email text, p_phone text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if p_type not in ('atualizacao_profissional', 'atualizacao_estabelecimento', 'direitos_titular') then
    raise exception 'Tipo de solicitação inválido.' using errcode = '22023';
  end if;
  if pp_clean(p_name, 160) is null then
    raise exception 'Informe seu nome.' using errcode = '22023';
  end if;
  if p_email is null or p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Informe um e-mail válido.' using errcode = '22023';
  end if;
  if p_type = 'atualizacao_profissional' and not exists (select 1 from professionals where id = p_entity_id) then
    raise exception 'Profissional não encontrado.' using errcode = '22023';
  end if;
  if p_type = 'atualizacao_estabelecimento' and not exists (select 1 from establishments where id = p_entity_id) then
    raise exception 'Estabelecimento não encontrado.' using errcode = '22023';
  end if;
  insert into change_requests (request_type, entity_id, payload, requester_name, requester_email, requester_phone)
  values (p_type, p_entity_id, coalesce(p_payload, '{}'::jsonb), pp_clean(p_name, 160),
          lower(pp_clean(p_email, 160)), pp_digits(p_phone))
  returning id into v_id;
  return v_id;
end $$;

-- ---------------------------------------------------------------------------
-- RPCs administrativas (exigem perfil admin/moderador)
-- ---------------------------------------------------------------------------
create or replace function pp_review_request(p_request_id uuid, p_decision text, p_notes text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  r change_requests;
  v_changes jsonb;
  v_actor uuid := pp_current_user_id();
begin
  perform pp_require_staff();
  if p_decision not in ('aprovada', 'rejeitada') then
    raise exception 'Decisão inválida.' using errcode = '22023';
  end if;
  select * into r from change_requests where id = p_request_id for update;
  if not found then raise exception 'Solicitação não encontrada.'; end if;
  if r.status <> 'pendente' then raise exception 'Esta solicitação já foi analisada.'; end if;

  perform set_config('pp.audit_context', 'revisao_solicitacao:' || p_request_id::text, true);

  if r.request_type = 'novo_profissional' then
    if p_decision = 'aprovada' then
      update professionals set verification_status = 'validado', is_published = true, last_reviewed_at = now()
      where id = r.entity_id;
    else
      update professionals set verification_status = 'rejeitado', is_published = false, last_reviewed_at = now()
      where id = r.entity_id;
    end if;
    insert into verification_records (entity_type, entity_id, check_type, result, method, notes, checked_by)
    values ('professional', r.entity_id, 'registro_conselho',
            case when p_decision = 'aprovada' then 'aprovado'::check_result else 'reprovado'::check_result end,
            'revisao_administrativa', p_notes, v_actor);
  elsif r.request_type = 'novo_estabelecimento' then
    update establishments
       set verification_status = case when p_decision = 'aprovada' then 'validado'::verification_status else 'rejeitado'::verification_status end,
           is_published = (p_decision = 'aprovada')
     where id = r.entity_id;
    insert into verification_records (entity_type, entity_id, check_type, result, method, notes, checked_by)
    values ('establishment', r.entity_id, 'cnes',
            case when p_decision = 'aprovada' then 'aprovado'::check_result else 'reprovado'::check_result end,
            'revisao_administrativa', p_notes, v_actor);
  elsif r.request_type = 'atualizacao_profissional' and p_decision = 'aprovada' then
    -- Aplica somente campos simples e seguros; mudanças estruturais (especialidades,
    -- agenda, vínculos) são feitas pela administração no editor.
    v_changes := coalesce(r.payload -> 'changes', '{}'::jsonb);
    update professionals set
      phone       = case when v_changes ? 'phone' then pp_digits(v_changes ->> 'phone') else phone end,
      whatsapp    = case when v_changes ? 'whatsapp' then pp_digits(v_changes ->> 'whatsapp') else whatsapp end,
      email       = case when v_changes ? 'email' then lower(pp_clean(v_changes ->> 'email', 160)) else email end,
      instagram   = case when v_changes ? 'instagram' then pp_instagram(v_changes ->> 'instagram') else instagram end,
      website     = case when v_changes ? 'website' then pp_safe_url(v_changes ->> 'website') else website end,
      booking_url = case when v_changes ? 'booking_url' then pp_safe_url(v_changes ->> 'booking_url') else booking_url end,
      bio         = case when v_changes ? 'bio' then pp_clean(v_changes ->> 'bio', 1500) else bio end,
      experience  = case when v_changes ? 'experience' then pp_clean(v_changes ->> 'experience', 2000) else experience end,
      last_reviewed_at = now()
    where id = r.entity_id;
  elsif r.request_type = 'atualizacao_estabelecimento' and p_decision = 'aprovada' then
    v_changes := coalesce(r.payload -> 'changes', '{}'::jsonb);
    update establishments set
      phone         = case when v_changes ? 'phone' then pp_digits(v_changes ->> 'phone') else phone end,
      whatsapp      = case when v_changes ? 'whatsapp' then pp_digits(v_changes ->> 'whatsapp') else whatsapp end,
      email         = case when v_changes ? 'email' then lower(pp_clean(v_changes ->> 'email', 160)) else email end,
      instagram     = case when v_changes ? 'instagram' then pp_instagram(v_changes ->> 'instagram') else instagram end,
      website       = case when v_changes ? 'website' then pp_safe_url(v_changes ->> 'website') else website end,
      opening_hours = case when v_changes ? 'opening_hours' then pp_clean(v_changes ->> 'opening_hours', 300) else opening_hours end,
      description   = case when v_changes ? 'description' then pp_clean(v_changes ->> 'description', 1500) else description end
    where id = r.entity_id;
  end if;

  update change_requests
     set status = p_decision::request_status, review_notes = pp_clean(p_notes, 1000),
         reviewed_by = v_actor, reviewed_at = now()
   where id = p_request_id;
end $$;

-- Validação de credencial (RQE, residência, títulos). A consulta ao portal do
-- CFM/CRM é manual: a função registra o resultado e o método usado.
create or replace function pp_verify_credential(p_credential_id uuid, p_result check_result,
                                                p_method text, p_notes text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  c professional_credentials;
  v_actor uuid := pp_current_user_id();
begin
  perform pp_require_staff();
  select * into c from professional_credentials where id = p_credential_id for update;
  if not found then raise exception 'Credencial não encontrada.'; end if;

  update professional_credentials
     set verification_status = case p_result when 'aprovado' then 'validado'::verification_status
                                             when 'reprovado' then 'rejeitado'::verification_status
                                             else 'em_analise'::verification_status end,
         verified_at = now(), verified_by = v_actor
   where id = p_credential_id;

  if c.kind = 'rqe' and p_result = 'aprovado' and c.specialty_id is not null then
    insert into professional_specialties (professional_id, specialty_id, rqe_credential_id)
    values (c.professional_id, c.specialty_id, c.id)
    on conflict (professional_id, specialty_id) do update set rqe_credential_id = excluded.rqe_credential_id;
  end if;

  insert into verification_records (entity_type, entity_id, check_type, result, method, notes, checked_by)
  values ('credential', p_credential_id, case when c.kind = 'rqe' then 'rqe' else 'documento' end,
          p_result, coalesce(pp_clean(p_method, 80), 'revisao_administrativa'), pp_clean(p_notes, 1000), v_actor);
end $$;

-- Registro de conferência do conselho profissional (CRM, CRP...)
create or replace function pp_verify_registry(p_professional_id uuid, p_result check_result,
                                              p_method text, p_notes text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform pp_require_staff();
  insert into verification_records (entity_type, entity_id, check_type, result, method, notes, checked_by)
  values ('professional', p_professional_id, 'registro_conselho', p_result,
          coalesce(pp_clean(p_method, 80), 'consulta_manual'), pp_clean(p_notes, 1000), pp_current_user_id());
  if p_result = 'reprovado' then
    update professionals set verification_status = 'rejeitado', is_published = false, last_reviewed_at = now()
    where id = p_professional_id;
  end if;
end $$;

create or replace function pp_set_professional_status(p_id uuid, p_status verification_status,
                                                      p_publish boolean, p_notes text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform pp_require_staff();
  perform set_config('pp.audit_context', coalesce(pp_clean(p_notes, 300), 'alteracao_status'), true);
  update professionals
     set verification_status = p_status,
         is_published = (p_publish and p_status = 'validado'),
         last_reviewed_at = now()
   where id = p_id;
end $$;

create or replace function pp_set_schedule_status(p_schedule_id uuid, p_status schedule_status,
                                                  p_slots_until date default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform pp_require_staff();
  update schedules
     set status = p_status,
         confirmed_at = case when p_status = 'confirmada' then now() else confirmed_at end,
         confirmed_by = case when p_status = 'confirmada' then pp_current_user_id() else confirmed_by end,
         slots_confirmed_until = p_slots_until
   where id = p_schedule_id;
end $$;

-- Salva (cria ou atualiza) um profissional completo a partir do painel.
create or replace function pp_admin_save_professional(payload jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid := nullif(payload ->> 'id', '')::uuid;
  v_status verification_status := coalesce(nullif(payload ->> 'verification_status', ''), 'pendente')::verification_status;
  v_cred jsonb;
  v_cred_id uuid;
  v_cred_changed boolean;
  v_keep_creds uuid[] := '{}';
  v_sched jsonb;
  v_keep_scheds uuid[] := '{}';
  v_sched_id uuid;
begin
  perform pp_require_staff();
  perform set_config('pp.audit_context', 'editor_profissional', true);
  perform pp_check_professional_specialties(
    (payload ->> 'category')::professional_category,
    array(select jsonb_array_elements_text(coalesce(payload -> 'specialty_ids', '[]'::jsonb))::int),
    payload -> 'credentials');

  if v_id is null then
    insert into professionals (full_name, category, data_origin, verification_status, is_published)
    values (pp_clean(payload ->> 'full_name', 160), (payload ->> 'category')::professional_category,
            coalesce(nullif(payload ->> 'data_origin', ''), 'admin')::data_origin, 'pendente', false)
    returning id into v_id;
  end if;

  update professionals set
    full_name      = pp_clean(payload ->> 'full_name', 160),
    display_name   = pp_clean(payload ->> 'display_name', 160),
    category       = (payload ->> 'category')::professional_category,
    council        = case when payload ->> 'category' = 'medico' then 'CRM' else upper(pp_clean(payload ->> 'council', 12)) end,
    council_number = pp_clean(payload ->> 'council_number', 20),
    council_uf     = upper(pp_clean(payload ->> 'council_uf', 2)),
    bio            = pp_clean(payload ->> 'bio', 1500),
    experience     = pp_clean(payload ->> 'experience', 2000),
    photo_url      = pp_safe_url(payload ->> 'photo_url'),
    phone          = pp_digits(payload ->> 'phone'),
    whatsapp       = pp_digits(payload ->> 'whatsapp'),
    email          = lower(pp_clean(payload ->> 'email', 160)),
    instagram      = pp_instagram(payload ->> 'instagram'),
    website        = pp_safe_url(payload ->> 'website'),
    booking_url    = pp_safe_url(payload ->> 'booking_url'),
    plan           = coalesce(nullif(payload ->> 'plan', ''), 'gratuito')::plan_tier,
    verification_status = v_status,
    is_published   = coalesce((payload ->> 'is_published')::boolean, false) and v_status = 'validado',
    last_reviewed_at = now()
  where id = v_id;

  -- Credenciais (upsert por id; as ausentes no payload são removidas)
  for v_cred in select * from jsonb_array_elements(coalesce(payload -> 'credentials', '[]'::jsonb)) loop
    v_cred_id := nullif(v_cred ->> 'id', '')::uuid;
    if v_cred_id is not null and exists (select 1 from professional_credentials where id = v_cred_id and professional_id = v_id) then
      -- Mudou o que foi conferido (tipo, título, número, UF ou especialidade)? Volta para pendente.
      select (c.kind is distinct from (v_cred ->> 'kind')::credential_kind
              or c.title is distinct from pp_clean(v_cred ->> 'title', 200)
              or c.registry_number is distinct from pp_clean(v_cred ->> 'registry_number', 30)
              or c.registry_uf is distinct from upper(pp_clean(v_cred ->> 'registry_uf', 2))
              or c.specialty_id is distinct from (v_cred ->> 'specialty_id')::int)
        into v_cred_changed
        from professional_credentials c where c.id = v_cred_id;
      update professional_credentials set
        kind = (v_cred ->> 'kind')::credential_kind, title = pp_clean(v_cred ->> 'title', 200),
        institution = pp_clean(v_cred ->> 'institution', 200), registry_number = pp_clean(v_cred ->> 'registry_number', 30),
        registry_uf = upper(pp_clean(v_cred ->> 'registry_uf', 2)), specialty_id = (v_cred ->> 'specialty_id')::int,
        year_start = (v_cred ->> 'year_start')::smallint, year_end = (v_cred ->> 'year_end')::smallint,
        verification_status = case when v_cred_changed then 'pendente'::verification_status else verification_status end,
        verified_at = case when v_cred_changed then null else verified_at end,
        verified_by = case when v_cred_changed then null else verified_by end
      where id = v_cred_id;
    else
      insert into professional_credentials (professional_id, kind, title, institution, registry_number,
                                            registry_uf, specialty_id, year_start, year_end)
      values (v_id, (v_cred ->> 'kind')::credential_kind, pp_clean(v_cred ->> 'title', 200),
              pp_clean(v_cred ->> 'institution', 200), pp_clean(v_cred ->> 'registry_number', 30),
              upper(pp_clean(v_cred ->> 'registry_uf', 2)), (v_cred ->> 'specialty_id')::int,
              (v_cred ->> 'year_start')::smallint, (v_cred ->> 'year_end')::smallint)
      returning id into v_cred_id;
    end if;
    v_keep_creds := v_keep_creds || v_cred_id;
  end loop;
  delete from professional_credentials where professional_id = v_id and not (id = any (v_keep_creds));

  -- Especialidades (RQE vinculado automaticamente quando houver credencial RQE)
  delete from professional_specialties where professional_id = v_id;
  insert into professional_specialties (professional_id, specialty_id, is_primary, rqe_credential_id)
  select v_id, s.id, coalesce(s.id = coalesce((payload ->> 'primary_specialty_id')::int, (payload -> 'specialty_ids' ->> 0)::int), false),
         (select c.id from professional_credentials c
           where c.professional_id = v_id and c.kind = 'rqe' and c.specialty_id = s.id
           order by (c.verification_status = 'validado') desc limit 1)
  from specialties s
  where s.id in (select jsonb_array_elements_text(coalesce(payload -> 'specialty_ids', '[]'::jsonb))::int);

  delete from professional_municipalities where professional_id = v_id;
  insert into professional_municipalities (professional_id, municipality_id)
  select v_id, m.id from municipalities m
  where m.id in (select jsonb_array_elements_text(coalesce(payload -> 'municipality_ids', '[]'::jsonb))::int);

  delete from professional_modalities where professional_id = v_id;
  insert into professional_modalities (professional_id, modality_id)
  select v_id, sm.id from service_modalities sm
  where sm.slug in (select jsonb_array_elements_text(coalesce(payload -> 'modality_slugs', '[]'::jsonb)));

  delete from professional_establishments where professional_id = v_id;
  insert into professional_establishments (professional_id, establishment_id)
  select v_id, e.id from establishments e
  where e.id in (select jsonb_array_elements_text(coalesce(payload -> 'establishment_ids', '[]'::jsonb))::uuid);

  -- Agenda territorial (upsert por id)
  for v_sched in select * from jsonb_array_elements(coalesce(payload -> 'schedules', '[]'::jsonb)) loop
    v_sched_id := nullif(v_sched ->> 'id', '')::uuid;
    if v_sched_id is not null and exists (select 1 from schedules where id = v_sched_id and professional_id = v_id) then
      -- Local, dia ou horário alterados: a confirmação anterior deixa de valer.
      select (s.municipality_id is distinct from (v_sched ->> 'municipality_id')::int
              or s.establishment_id is distinct from nullif(v_sched ->> 'establishment_id', '')::uuid
              or s.weekday is distinct from (v_sched ->> 'weekday')::smallint
              or s.start_time is distinct from nullif(v_sched ->> 'start_time', '')::time
              or s.end_time is distinct from nullif(v_sched ->> 'end_time', '')::time
              or s.frequency is distinct from coalesce(nullif(v_sched ->> 'frequency', ''), 'semanal'))
        into v_cred_changed
        from schedules s where s.id = v_sched_id;
      update schedules set
        status = case when v_cred_changed then 'informada'::schedule_status else status end,
        confirmed_at = case when v_cred_changed then null else confirmed_at end,
        confirmed_by = case when v_cred_changed then null else confirmed_by end,
        slots_confirmed_until = case when v_cred_changed then null else slots_confirmed_until end,
        municipality_id = (v_sched ->> 'municipality_id')::int,
        establishment_id = nullif(v_sched ->> 'establishment_id', '')::uuid,
        weekday = (v_sched ->> 'weekday')::smallint,
        start_time = nullif(v_sched ->> 'start_time', '')::time,
        end_time = nullif(v_sched ->> 'end_time', '')::time,
        frequency = coalesce(nullif(v_sched ->> 'frequency', ''), 'semanal'),
        notes = pp_clean(v_sched ->> 'notes', 300)
      where id = v_sched_id;
    else
      insert into schedules (professional_id, municipality_id, establishment_id, weekday, start_time,
                             end_time, frequency, status, notes)
      values (v_id, (v_sched ->> 'municipality_id')::int, nullif(v_sched ->> 'establishment_id', '')::uuid,
              (v_sched ->> 'weekday')::smallint, nullif(v_sched ->> 'start_time', '')::time,
              nullif(v_sched ->> 'end_time', '')::time, coalesce(nullif(v_sched ->> 'frequency', ''), 'semanal'),
              'informada', pp_clean(v_sched ->> 'notes', 300))
      returning id into v_sched_id;
    end if;
    v_keep_scheds := v_keep_scheds || v_sched_id;
  end loop;
  delete from schedules where professional_id = v_id and not (id = any (v_keep_scheds));

  perform pp_log('SAVE', 'professionals', v_id::text, payload);
  return v_id;
end $$;

create or replace function pp_admin_save_establishment(payload jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid := nullif(payload ->> 'id', '')::uuid;
  v_status verification_status := coalesce(nullif(payload ->> 'verification_status', ''), 'pendente')::verification_status;
  v_lat double precision := (payload ->> 'lat')::double precision;
  v_lng double precision := (payload ->> 'lng')::double precision;
begin
  perform pp_require_staff();
  perform set_config('pp.audit_context', 'editor_estabelecimento', true);
  if (v_lat is null) <> (v_lng is null)
     or (v_lat is not null and (v_lat not between -14.0 and -7.5 or v_lng not between -67.0 and -59.5)) then
    raise exception 'Coordenadas fora de Rondônia.' using errcode = '22023';
  end if;

  if v_id is null then
    insert into establishments (name, type_id, municipality_id, data_origin)
    values (pp_clean(payload ->> 'name', 200), (payload ->> 'type_id')::int, (payload ->> 'municipality_id')::int,
            coalesce(nullif(payload ->> 'data_origin', ''), 'admin')::data_origin)
    returning id into v_id;
  end if;

  update establishments set
    name = pp_clean(payload ->> 'name', 200),
    legal_name = pp_clean(payload ->> 'legal_name', 200),
    type_id = (payload ->> 'type_id')::int,
    cnes_code = (payload ->> 'cnes_code')::int,
    cnpj = pp_digits(payload ->> 'cnpj'),
    municipality_id = (payload ->> 'municipality_id')::int,
    address_street = pp_clean(payload ->> 'address_street', 200),
    address_number = pp_clean(payload ->> 'address_number', 20),
    address_district = pp_clean(payload ->> 'address_district', 120),
    address_complement = pp_clean(payload ->> 'address_complement', 120),
    postal_code = pp_digits(payload ->> 'postal_code'),
    lat = v_lat, lng = v_lng,
    coord_source = case when v_lat is null then null
                        when lat is distinct from v_lat or lng is distinct from v_lng then 'admin'
                        else coord_source end,
    phone = pp_digits(payload ->> 'phone'),
    whatsapp = pp_digits(payload ->> 'whatsapp'),
    email = lower(pp_clean(payload ->> 'email', 160)),
    website = pp_safe_url(payload ->> 'website'),
    instagram = pp_instagram(payload ->> 'instagram'),
    opening_hours = pp_clean(payload ->> 'opening_hours', 300),
    services = coalesce((select array_agg(pp_clean(x, 120)) from jsonb_array_elements_text(coalesce(payload -> 'services', '[]'::jsonb)) x
                         where pp_clean(x, 120) is not null), '{}'),
    description = pp_clean(payload ->> 'description', 1500),
    verification_status = v_status,
    is_published = coalesce((payload ->> 'is_published')::boolean, false)
  where id = v_id;

  delete from establishment_specialties where establishment_id = v_id;
  insert into establishment_specialties (establishment_id, specialty_id)
  select v_id, s.id from specialties s
  where s.id in (select jsonb_array_elements_text(coalesce(payload -> 'specialty_ids', '[]'::jsonb))::int);

  delete from establishment_modalities where establishment_id = v_id;
  insert into establishment_modalities (establishment_id, modality_id)
  select v_id, sm.id from service_modalities sm
  where sm.slug in (select jsonb_array_elements_text(coalesce(payload -> 'modality_slugs', '[]'::jsonb)));

  perform pp_log('SAVE', 'establishments', v_id::text, payload);
  return v_id;
end $$;

create or replace function pp_purge_demo_data() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  perform pp_require_admin();
  perform set_config('pp.audit_context', 'remocao_dados_demonstrativos', true);
  v := jsonb_build_object(
    'professionals', (select count(*) from professionals where data_origin = 'demonstrativo'),
    'establishments', (select count(*) from establishments where data_origin = 'demonstrativo'),
    'campaigns', (select count(*) from campaigns where data_origin = 'demonstrativo'),
    'coupons', (select count(*) from coupons where data_origin = 'demonstrativo'),
    'advertisements', (select count(*) from advertisements where data_origin = 'demonstrativo'));
  delete from change_requests
   where entity_id in (select id from professionals where data_origin = 'demonstrativo'
                       union all
                       select id from establishments where data_origin = 'demonstrativo');
  delete from coupons where data_origin = 'demonstrativo';
  delete from campaigns where data_origin = 'demonstrativo';
  delete from advertisements where data_origin = 'demonstrativo';
  delete from professionals where data_origin = 'demonstrativo';
  delete from establishments where data_origin = 'demonstrativo';
  perform pp_log('PURGE_DEMO', 'system', null, v);
  return v;
end $$;

-- ---------------------------------------------------------------------------
-- Indicadores de inteligência territorial
-- Contagens de profissionais usam DISTINCT: um profissional em vários
-- estabelecimentos/municípios conta uma única vez no total estadual.
-- ---------------------------------------------------------------------------
create or replace function pp_indicators(p_include_demo boolean default false) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  perform pp_require_staff();

  with
  prof as (
    select p.* from professionals p
    where p.verification_status = 'validado' and p.is_published
      and (p_include_demo or p.data_origin <> 'demonstrativo')
  ),
  prof_all as (
    select p.* from professionals p where (p_include_demo or p.data_origin <> 'demonstrativo')
  ),
  est as (
    select e.*, t.category from establishments e join establishment_types t on t.id = e.type_id
    where e.is_published and (p_include_demo or e.data_origin <> 'demonstrativo')
  ),
  presence as (
    select distinct pr.professional_id, pr.municipality_id
    from v_professional_presence pr join prof on prof.id = pr.professional_id
  ),
  mun as (
    select m.id, m.name, m.health_region_id, m.population, m.is_capital, m.lat, m.lng,
      (select count(distinct pr.professional_id) from presence pr where pr.municipality_id = m.id) as professionals,
      (select count(distinct pr.professional_id) from presence pr join prof p on p.id = pr.professional_id
        where pr.municipality_id = m.id and p.category = 'medico') as doctors,
      (select count(*) from est e where e.municipality_id = m.id) as establishments,
      (select count(*) from est e where e.municipality_id = m.id and e.category = 'hospital') as hospitals,
      (select count(*) from est e where e.municipality_id = m.id and e.category in ('clinica', 'policlinica')) as clinics,
      (select count(*) from est e where e.municipality_id = m.id and e.category = 'laboratorio') as laboratories,
      (select count(*) from est e where e.municipality_id = m.id and e.category = 'imagem') as imaging,
      (select count(*) from est e where e.municipality_id = m.id and e.category = 'unidade_basica') as primary_care
    from municipalities m
  ),
  grid_specialties as (
    select distinct on (s.id) s.id, s.name, ar.sort_order
    from anatomical_specialties a
    join anatomical_regions ar on ar.id = a.anatomical_region_id
    join specialties s on s.id = a.specialty_id
    where a.is_primary or a.sort_order = 0
    order by s.id, ar.sort_order
  ),
  coverage as (
    select gs.id as specialty_id, gs.name, gs.sort_order, m.id as municipality_id, m.name as municipality_name,
           m.population, m.lat, m.lng,
           exists (select 1 from presence pr
                   join professional_specialties ps on ps.professional_id = pr.professional_id
                   join prof p2 on p2.id = pr.professional_id
                   join specialties s2 on s2.id = ps.specialty_id
                   left join professional_credentials c2 on c2.id = ps.rqe_credential_id
                   where pr.municipality_id = m.id and ps.specialty_id = gs.id
                     and pp_specialty_is_public(p2.category, s2.kind, c2.verification_status)) as covered
    from grid_specialties gs cross join municipalities m
  )
  select jsonb_build_object(
    'generated_at', now(),
    'include_demo', p_include_demo,
    'totals', jsonb_build_object(
      'professionals_published', (select count(*) from prof),
      'professionals_all', (select count(*) from prof_all),
      'professionals_pending', (select count(*) from prof_all where verification_status in ('pendente', 'em_analise')),
      'professionals_rejected', (select count(*) from prof_all where verification_status = 'rejeitado'),
      'unique_doctors', (select count(distinct (council_number, council_uf)) from prof where category = 'medico'),
      'rqe_validated_professionals', (select count(distinct c.professional_id) from professional_credentials c
                                       join prof p on p.id = c.professional_id
                                       where c.kind = 'rqe' and c.verification_status = 'validado'),
      'establishments', (select count(*) from est),
      'hospitals', (select count(*) from est where category = 'hospital'),
      'clinics', (select count(*) from est where category in ('clinica', 'policlinica')),
      'laboratories', (select count(*) from est where category = 'laboratorio'),
      'imaging', (select count(*) from est where category = 'imagem'),
      'primary_care', (select count(*) from est where category = 'unidade_basica'),
      'requests_pending', (select count(*) from change_requests where status = 'pendente'),
      'credentials_pending', (select count(*) from professional_credentials c join prof_all p on p.id = c.professional_id
                              where c.verification_status in ('pendente', 'em_analise')),
      'population', (select sum(population) from municipalities)
    ),
    'professionals_by_origin', (select coalesce(jsonb_object_agg(k, n), '{}') from (
        select data_origin::text || ':' || verification_status::text as k, count(*) as n
        from professionals group by 1) x),
    'establishments_by_origin', (select coalesce(jsonb_object_agg(k, n), '{}') from (
        select data_origin::text || ':' || verification_status::text as k, count(*) as n
        from establishments group by 1) x),
    'establishments_by_category', (select coalesce(jsonb_object_agg(category, n), '{}') from (
        select category::text, count(*) as n from est group by 1) x),
    'by_category', (select coalesce(jsonb_object_agg(category, n), '{}') from (
        select category::text, count(*) as n from prof group by 1) x),
    'by_specialty', (select coalesce(jsonb_agg(row_to_json(x) order by x.professionals desc, x.name), '[]') from (
        select s.id, s.name, s.kind,
               count(distinct ps.professional_id) as professionals,
               count(distinct ps.professional_id) filter (where c.verification_status = 'validado') as with_rqe
        from specialties s
        join professional_specialties ps on ps.specialty_id = s.id
        join prof p on p.id = ps.professional_id
        left join professional_credentials c on c.id = ps.rqe_credential_id
        where pp_specialty_is_public(p.category, s.kind, c.verification_status)
        group by s.id, s.name, s.kind) x),
    'by_municipality', (select coalesce(jsonb_agg(row_to_json(x) order by x.name), '[]') from (
        select mun.*, case when population > 0 then round(professionals * 10000.0 / population, 2) end as per_10k
        from mun) x),
    'by_region', (select coalesce(jsonb_agg(row_to_json(x) order by x.name), '[]') from (
        select r.id, r.name,
               (select count(*) from municipalities m where m.health_region_id = r.id) as municipalities,
               (select sum(population) from municipalities m where m.health_region_id = r.id) as population,
               (select count(distinct pr.professional_id) from presence pr join municipalities m on m.id = pr.municipality_id
                 where m.health_region_id = r.id) as professionals,
               (select count(*) from est e join municipalities m on m.id = e.municipality_id
                 where m.health_region_id = r.id) as establishments,
               (select count(*) from est e join municipalities m on m.id = e.municipality_id
                 where m.health_region_id = r.id and e.category = 'hospital') as hospitals
        from health_regions r) x),
    'capital_vs_interior', jsonb_build_object(
      'capital', jsonb_build_object(
        'population', (select sum(population) from municipalities where is_capital),
        'professionals', (select count(distinct pr.professional_id) from presence pr join municipalities m on m.id = pr.municipality_id where m.is_capital),
        'establishments', (select count(*) from est e join municipalities m on m.id = e.municipality_id where m.is_capital)),
      'interior', jsonb_build_object(
        'population', (select sum(population) from municipalities where not is_capital),
        'professionals', (select count(distinct pr.professional_id) from presence pr join municipalities m on m.id = pr.municipality_id where not m.is_capital),
        'establishments', (select count(*) from est e join municipalities m on m.id = e.municipality_id where not m.is_capital))),
    'gaps', (select coalesce(jsonb_agg(row_to_json(g) order by g.sort_order), '[]') from (
        select c.specialty_id, c.name, c.sort_order,
               count(*) filter (where c.covered) as covered_municipalities,
               count(*) filter (where not c.covered) as uncovered_municipalities,
               coalesce(sum(c.population) filter (where not c.covered), 0) as uncovered_population,
               coalesce((select jsonb_agg(jsonb_build_object(
                          'municipality_id', u.municipality_id, 'name', u.municipality_name,
                          'population', u.population,
                          'nearest_id', n.municipality_id, 'nearest_name', n.municipality_name,
                          'nearest_km', round(n.km::numeric, 1)) order by n.km desc nulls first)
                         from coverage u
                         left join lateral (
                           select c2.municipality_id, c2.municipality_name,
                                  pp_haversine_km(u.lat, u.lng, c2.lat, c2.lng) as km
                           from coverage c2
                           where c2.specialty_id = u.specialty_id and c2.covered
                           order by 3 limit 1) n on true
                         where u.specialty_id = c.specialty_id and not u.covered), '[]') as uncovered
        from coverage c
        group by c.specialty_id, c.name, c.sort_order) g)
  ) into result;

  return result;
end $$;
