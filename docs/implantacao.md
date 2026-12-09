# Implantação

Tudo abaixo usa planos **gratuitos** e não pede cartão de crédito no cadastro. Confira os limites atuais de cada serviço antes de assinar qualquer coisa, e não ative recursos pagos sem uma decisão explícita.

## Opção A: demonstração pública só com a Vercel (sem banco no servidor)

Sem as variáveis do Supabase, o site funciona em **modo local**: cada visitante recebe a própria cópia do banco no navegador, com dados oficiais e demonstrativos. Serve para apresentar o produto. Cadastros e aprovações ficam só no navegador de quem os fez.

1. Envie o projeto para um repositório no GitHub.
2. Na Vercel: **Add New → Project**, importe o repositório. O framework "Vite" é detectado: comando `npm run build`, saída `dist`.
3. Deploy. O `vercel.json` já redireciona as rotas da SPA para `index.html` e define cabeçalhos de segurança.

## Opção B: produção com Supabase (banco e autenticação no servidor)

> O adaptador Supabase (`src/db/supabase.ts`) segue o mesmo contrato do modo local, e as migrações são as mesmas que os testes executam. **Ele ainda não foi exercitado contra um projeto Supabase real.** Faça a primeira implantação num projeto de homologação e rode o roteiro de verificação abaixo.

### 1. Projeto

1. Crie um projeto em supabase.com (plano Free), na região mais próxima (São Paulo).
2. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public**. Nunca use a `service_role` no site.

### 2. Esquema e carga

Execute, **nesta ordem**:

1. `supabase/migrations/20261208000100_core.sql`
2. `supabase/migrations/20261208000200_functions.sql`
3. `supabase/migrations/20261208000300_rls.sql`
4. `supabase/migrations/20261208000400_supabase_only_auth.sql`
5. `supabase/seed.sql` (território, catálogo e CNES, cerca de 1 MB)
6. *(opcional, só em homologação)* `supabase/seed_demo.sql`

As migrações cabem no **SQL Editor** do painel. Para a carga de 1 MB, use o `psql` (cliente gratuito do PostgreSQL) com a connection string de **Project Settings → Database**:

```powershell
psql "<connection string>" -f supabase/seed.sql
```

### 3. Primeira administradora

1. **Authentication → Users → Add user**: e-mail e senha forte, com "Auto confirm" marcado.
2. No SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = '<e-mail da administradora>';
   ```
3. Em **Authentication → Providers → Email**, desative "Allow new users to sign up". Novas pessoas da equipe são convidadas pelo painel do Supabase (**Authentication → Users → Invite**), e o papel (`moderador` ou `admin`) é definido com o mesmo `update` acima. A tela **Equipe** do Perto Ponto ativa e desativa contas.
4. Recomendado: ative o MFA para as contas da equipe.

### 4. Variáveis na Vercel

Em **Settings → Environment Variables**:

| Nome | Valor |
|---|---|
| `VITE_SUPABASE_URL` | Project URL |
| `VITE_SUPABASE_ANON_KEY` | chave anon public |

Faça um novo deploy. No painel, a tela **Sistema** passa a mostrar "Banco de dados: Supabase (PostgreSQL)".

### 5. Roteiro de verificação (homologação)

- [ ] A busca Jaru + Neurologia mostra os profissionais mais próximos (com `seed_demo`) ou a mensagem de ausência.
- [ ] Sem login, `/admin` pede entrada. Uma conta sem papel de equipe não vê o painel.
- [ ] Um cadastro público de profissional aparece em **Solicitações** e não aparece na busca.
- [ ] Aprovar, conferir o RQE e ver o reflexo na busca. O **Histórico** mostra quem fez cada alteração.
- [ ] Relatórios CSV abrem no Excel com acentos corretos.
- [ ] **Sistema → Remover dados demonstrativos** antes de abrir ao público.

## Atualização de dados oficiais

Rode localmente `npm run data:fetch`, `npm run data:cnes` e `npm run data:build`. Revise `data/processed/relatorio-dados.json` e aplique o novo `seed.sql` no Supabase. As instruções usam `on conflict`, então o arquivo pode ser reaplicado.

## Custos

Nenhum dos serviços usados cobra no plano gratuito para o volume de um piloto estadual. Tiles do OpenStreetMap, Nominatim e o servidor de demonstração do OSRM têm políticas de uso justo. Com tráfego alto, troque por um provedor de tiles próprio ou contratado. Essa decisão precisa de autorização, porque pode ter custo.
