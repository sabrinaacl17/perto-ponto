-- =============================================================================
-- Perto Ponto — integração com Supabase Auth (executar SOMENTE no Supabase)
-- O modo local (PGlite) ignora este arquivo: lá a autenticação é local.
-- =============================================================================

-- Cada perfil corresponde a um usuário do Supabase Auth
alter table profiles
  drop constraint if exists profiles_auth_user_fk,
  add constraint profiles_auth_user_fk foreign key (id) references auth.users(id) on delete cascade;

-- Ao criar um usuário no Supabase Auth, cria o perfil com o papel mínimo.
-- Para promover a administradora, rode no SQL Editor (uma única vez):
--   update public.profiles set role = 'admin' where email = '<e-mail da administradora>';
create or replace function public.pp_handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)), 'profissional')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.pp_handle_new_user();

-- Armazenamento privado para documentos comprobatórios (CRM, RQE, diplomas)
insert into storage.buckets (id, name, public)
values ('documentos-credenciais', 'documentos-credenciais', false)
on conflict (id) do nothing;

drop policy if exists "equipe le documentos" on storage.objects;
create policy "equipe le documentos" on storage.objects for select to authenticated
  using (bucket_id = 'documentos-credenciais' and public.pp_is_staff());

drop policy if exists "equipe envia documentos" on storage.objects;
create policy "equipe envia documentos" on storage.objects for insert to authenticated
  with check (bucket_id = 'documentos-credenciais' and public.pp_is_staff());
