-- Modo local (PGlite): cria os papéis que o Supabase já fornece, para que as
-- mesmas migrações (incluindo RLS) rodem sem alteração.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
end $$;
