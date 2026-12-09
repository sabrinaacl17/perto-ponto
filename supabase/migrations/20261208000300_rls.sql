-- =============================================================================
-- Perto Ponto — segurança em nível de linha (RLS) e privilégios
-- Papéis: anon (visitante), authenticated (usuário logado). O papel de negócio
-- (admin, moderador...) vem da tabela profiles via pp_is_staff()/pp_is_admin().
-- No modo local, o app executa como superusuário (RLS não se aplica), mas este
-- arquivo roda igualmente e é testado com "set role anon" nos testes.
-- =============================================================================

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Dados internos nunca são legíveis por visitantes
revoke all on audit_logs, change_requests, verification_records, credential_documents from anon;

-- Função auxiliar: profissional visível ao público?
create or replace function pp_professional_is_public(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from professionals
                 where id = p_id and is_published and verification_status = 'validado')
$$;

create or replace function pp_establishment_is_public(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from establishments where id = p_id and is_published)
$$;

do $$
declare t text;
begin
  -- Tabelas de referência: leitura pública, escrita apenas da equipe
  foreach t in array array[
    'health_macro_regions', 'health_regions', 'municipalities', 'localities', 'specialties',
    'anatomical_regions', 'anatomical_specialties', 'health_needs', 'health_need_specialties',
    'service_modalities', 'establishment_types'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists %I on %I', t || '_public_read', t);
    execute format('create policy %I on %I for select to anon, authenticated using (true)', t || '_public_read', t);
    execute format('drop policy if exists %I on %I', t || '_staff_write', t);
    execute format('create policy %I on %I for all to authenticated using (pp_is_staff()) with check (pp_is_staff())', t || '_staff_write', t);
  end loop;

  -- Tabelas operacionais: escrita apenas da equipe (cadastros públicos passam por RPC)
  foreach t in array array[
    'establishments', 'establishment_specialties', 'establishment_modalities',
    'professionals', 'professional_credentials', 'professional_specialties',
    'professional_establishments', 'professional_municipalities', 'professional_modalities',
    'schedules', 'campaigns', 'coupons', 'advertisements', 'verification_records',
    'change_requests', 'audit_logs', 'profiles', 'credential_documents'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists %I on %I', t || '_staff_write', t);
    if t <> 'audit_logs' then
      execute format('create policy %I on %I for all to authenticated using (pp_is_staff()) with check (pp_is_staff())', t || '_staff_write', t);
    end if;
  end loop;
end $$;

-- Auditoria: somente leitura para a equipe (sem update/delete por API)
drop policy if exists audit_logs_staff_read on audit_logs;
create policy audit_logs_staff_read on audit_logs for select to authenticated using (pp_is_staff());

-- Estabelecimentos publicados são públicos
drop policy if exists establishments_public_read on establishments;
create policy establishments_public_read on establishments for select to anon, authenticated
  using (is_published or pp_is_staff());
drop policy if exists establishment_specialties_public_read on establishment_specialties;
create policy establishment_specialties_public_read on establishment_specialties for select to anon, authenticated
  using (pp_establishment_is_public(establishment_id) or pp_is_staff());
drop policy if exists establishment_modalities_public_read on establishment_modalities;
create policy establishment_modalities_public_read on establishment_modalities for select to anon, authenticated
  using (pp_establishment_is_public(establishment_id) or pp_is_staff());

-- Profissionais: só aparecem publicamente depois de validados e publicados
drop policy if exists professionals_public_read on professionals;
create policy professionals_public_read on professionals for select to anon, authenticated
  using ((is_published and verification_status = 'validado') or pp_is_staff());

do $$
declare t text;
begin
  foreach t in array array[
    'professional_credentials', 'professional_specialties', 'professional_establishments',
    'professional_municipalities', 'professional_modalities', 'schedules'
  ] loop
    execute format('drop policy if exists %I on %I', t || '_public_read', t);
    execute format('create policy %I on %I for select to anon, authenticated using (pp_professional_is_public(professional_id) or pp_is_staff())', t || '_public_read', t);
  end loop;
end $$;

-- Comercial: só o que está ativo e dentro do período
drop policy if exists campaigns_public_read on campaigns;
create policy campaigns_public_read on campaigns for select to anon, authenticated
  using ((status = 'ativa' and current_date between starts_at and ends_at) or pp_is_staff());
drop policy if exists coupons_public_read on coupons;
create policy coupons_public_read on coupons for select to anon, authenticated
  using ((is_active and current_date between valid_from and valid_until) or pp_is_staff());
drop policy if exists advertisements_public_read on advertisements;
create policy advertisements_public_read on advertisements for select to anon, authenticated
  using ((is_active and current_date between starts_at and ends_at) or pp_is_staff());

-- Perfis: cada pessoa vê o próprio; a administradora gerencia todos
drop policy if exists profiles_self_read on profiles;
create policy profiles_self_read on profiles for select to authenticated
  using (id = pp_current_user_id() or pp_is_staff());
drop policy if exists profiles_staff_write on profiles;
drop policy if exists profiles_admin_write on profiles;
create policy profiles_admin_write on profiles for all to authenticated
  using (pp_is_admin()) with check (pp_is_admin());

-- Funções administrativas: nunca executáveis por visitantes
revoke execute on function pp_review_request(uuid, text, text) from public, anon;
revoke execute on function pp_verify_credential(uuid, check_result, text, text) from public, anon;
revoke execute on function pp_verify_registry(uuid, check_result, text, text) from public, anon;
revoke execute on function pp_set_professional_status(uuid, verification_status, boolean, text) from public, anon;
revoke execute on function pp_set_schedule_status(uuid, schedule_status, date) from public, anon;
revoke execute on function pp_admin_save_professional(jsonb) from public, anon;
revoke execute on function pp_admin_save_establishment(jsonb) from public, anon;
revoke execute on function pp_purge_demo_data() from public, anon;
revoke execute on function pp_indicators(boolean) from public, anon;
grant execute on function pp_review_request(uuid, text, text) to authenticated;
grant execute on function pp_verify_credential(uuid, check_result, text, text) to authenticated;
grant execute on function pp_verify_registry(uuid, check_result, text, text) to authenticated;
grant execute on function pp_set_professional_status(uuid, verification_status, boolean, text) to authenticated;
grant execute on function pp_set_schedule_status(uuid, schedule_status, date) to authenticated;
grant execute on function pp_admin_save_professional(jsonb) to authenticated;
grant execute on function pp_admin_save_establishment(jsonb) to authenticated;
grant execute on function pp_purge_demo_data() to authenticated;
grant execute on function pp_indicators(boolean) to authenticated;

-- Funções públicas (cadastro com validação interna; entram como pendentes)
grant execute on function pp_submit_professional(jsonb) to anon, authenticated;
grant execute on function pp_submit_establishment(jsonb) to anon, authenticated;
grant execute on function pp_submit_change_request(text, uuid, jsonb, text, text, text) to anon, authenticated;
grant execute on function pp_public_stats() to anon, authenticated;
grant execute on function pp_track_ad(uuid, text) to anon, authenticated;
