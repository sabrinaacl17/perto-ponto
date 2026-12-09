-- Modo local (PGlite): credenciais da equipe administrativa.
-- Senhas são armazenadas apenas como hash PBKDF2-SHA256 (WebCrypto), com sal
-- aleatório por usuário. Este modo é para desenvolvimento/demonstração: como o
-- banco inteiro fica no navegador, ele NÃO substitui um servidor de autenticação.
-- Em produção use o Supabase Auth (ver supabase/migrations/*_supabase_only_auth.sql).
create table if not exists local_credentials (
  profile_id    uuid primary key references profiles(id) on delete cascade,
  password_hash text not null,
  salt          text not null,
  iterations    integer not null check (iterations >= 100000),
  updated_at    timestamptz not null default now()
);
revoke all on local_credentials from anon, authenticated;

-- Controle de versão do banco local (migrações + carga aplicadas)
create table if not exists local_meta (
  key   text primary key,
  value text not null
);
revoke all on local_meta from anon, authenticated;
