# Banco de dados

PostgreSQL. As migrações ficam em `supabase/migrations` e são as mesmas no modo local (PGlite) e no Supabase.

| Arquivo | Conteúdo |
|---|---|
| `20261208000100_core.sql` | Tipos (enums), tabelas, índices e o gatilho de auditoria |
| `20261208000200_functions.sql` | Funções auxiliares, views públicas, RPCs públicas e administrativas e indicadores |
| `20261208000300_rls.sql` | Permissões, RLS em todas as tabelas e execução das RPCs por papel |
| `20261208000400_supabase_only_auth.sql` | **Só no Supabase:** vínculo com `auth.users`, criação automática de perfil e bucket privado de documentos |
| `db/local/*.sql` | **Só no modo local:** papéis `anon`/`authenticated` e credenciais locais |

Cargas: `supabase/seed.sql` (território, catálogo e CNES, dados oficiais) e `supabase/seed_demo.sql` (dados demonstrativos, todos com `data_origin = 'demonstrativo'`).

## Modelo

**Território**
- `health_macro_regions`, `health_regions`: macrorregiões e regiões de saúde (DATASUS).
- `municipalities`: os 52 municípios, com código IBGE, região de saúde, população do Censo 2022, sede (lat/lng) e indicação de capital.
- `localities`: distritos e subdistritos do IBGE, com coordenada só quando confirmada no OpenStreetMap pelo mesmo nome.

**Catálogo**
- `specialties`: especialidades médicas, áreas de atuação, profissões e serviços. Cada uma tem `kind`, conselho, descrição, sinônimos para busca e categorias de estabelecimento compatíveis.
- `anatomical_regions` + `anatomical_specialties`: a grade de 24 regiões do corpo.
- `health_needs` + `health_need_specialties`: necessidades em linguagem simples, com orientação e sinais de alerta.
- `service_modalities` (SUS, particular, convênio, telessaúde...) e `establishment_types` (tipos CNES → categoria).

**Oferta**
- `establishments` (+ `establishment_specialties`, `establishment_modalities`): CNES, CNPJ, endereço, coordenada com origem (`coord_source`: cnes, cadastro, admin, sede_municipal), contatos, situação e publicação.
- `professionals`: identidade, conselho, registro e UF, plano, origem, situação (`verification_status`) e publicação.
- `professional_credentials`: RQE, residência, pós-graduação, mestrado, doutorado e cursos, cada um com situação de conferência própria.
- `professional_specialties`: especialidades declaradas, com vínculo ao RQE (`rqe_credential_id`).
- `professional_establishments`, `professional_municipalities`, `professional_modalities`.
- `schedules`: agenda territorial (município, local, dia, horário, frequência), com `status` informada/confirmada/desatualizada e `slots_confirmed_until` (vagas confirmadas até).

**Comercial**
- `campaigns`, `coupons`, `advertisements`: sempre com responsável técnico, período, situação e origem. Os anúncios registram impressões e cliques.

**Governança**
- `profiles`: contas (admin, moderador e papéis futuros: profissional, estabelecimento, anunciante).
- `change_requests`: novos cadastros, pedidos de atualização e solicitações do titular (LGPD).
- `verification_records`: cada conferência (registro no conselho, RQE, CNES, CNPJ, endereço, contato) com método, resultado, observação, quem e quando.
- `audit_logs`: histórico automático (ver abaixo).
- `credential_documents`: referência a documentos comprobatórios (bucket privado no Supabase).

## Views públicas

- `v_professional_cards`: um profissional com especialidades, `public_specialty_ids` (só as que podem aparecer ao público), estabelecimentos, municípios, agenda e títulos.
- `v_establishment_cards`: estabelecimento com tipo, categoria, especialidades e modalidades.
- `v_schedules`: agenda com `effective_status`. Passa a "desatualizada" quando está há mais de 120 dias sem confirmação.
- `v_professional_presence`: onde cada profissional atende (para mapa e proximidade).

Todas usam `security_invoker`, ou seja, respeitam a RLS de quem consulta.

## RPCs

| Função | Quem | O que faz |
|---|---|---|
| `pp_public_stats()` | todos | Contagens públicas |
| `pp_submit_professional(payload)` | todos | Cadastro público. Valida consentimento, regras do CFM e duplicidade. Entra **pendente e oculto** e gera solicitação. |
| `pp_submit_establishment(payload)` | todos | Idem para estabelecimento (coordenadas precisam estar em Rondônia, CNES não pode repetir) |
| `pp_submit_change_request(...)` | todos | Pedido de atualização ou de direitos do titular |
| `pp_track_ad(id, kind)` | todos | Conta impressão ou clique de anúncio ativo |
| `pp_review_request(id, decisão, notas)` | equipe | Aprova ou rejeita uma solicitação e registra a conferência |
| `pp_verify_registry(...)`, `pp_verify_credential(...)` | equipe | Registra a conferência manual no portal do conselho. "Divergente" no registro despublica o profissional. |
| `pp_set_professional_status(...)` | equipe | Situação e publicação. Só publica quando a situação é "validado". |
| `pp_set_schedule_status(...)` | equipe | Confirma a agenda e as vagas |
| `pp_admin_save_professional(payload)`, `pp_admin_save_establishment(payload)` | equipe | Editor completo. Ao mudar número, UF, tipo ou especialidade de um RQE, ele **volta a pendente**. Ao mudar dia, horário ou local de uma agenda confirmada, ela **volta a informada**. |
| `pp_indicators(incluir_demo)` | equipe | Indicadores territoriais, vazios por especialidade e capital × interior |
| `pp_purge_demo_data()` | admin | Remove tudo que é demonstrativo e devolve as contagens |

### Regras do CFM aplicadas no banco

- `pp_check_professional_specialties`: um médico divulga no máximo **2 especialidades médicas**, e cada especialidade ou área de atuação exige o **número do RQE**.
- `pp_specialty_is_public`: a especialidade de um médico só aparece ao público com o **RQE validado**. Pós-graduação, mestrado, doutorado e cursos ficam como títulos, nunca como especialidade.

## Segurança (RLS)

- RLS está **ligada em todas as tabelas** do contrato (há um teste que verifica isso).
- Visitante (`anon`): lê só o que é publicável (profissional validado e publicado, estabelecimento publicado, campanha ativa no período). Não lê solicitações, conferências nem histórico. Não escreve em nenhuma tabela e não executa as RPCs administrativas.
- Conta autenticada sem papel de equipe: não altera nada.
- Moderadora: lê e escreve os dados operacionais e executa as RPCs da equipe.
- Administradora: tudo isso, mais contas (`profiles`) e a remoção de dados demonstrativos.
- No modo local, cada operação roda numa transação com `set local role anon|authenticated` e `pp.user_id`, emulando o JWT do Supabase.

## Auditoria

O gatilho `pp_audit` grava em `audit_logs`, para cada INSERT, UPDATE e DELETE em território, catálogo, profissionais, títulos, estabelecimentos, agendas, campanhas, cupons, anúncios, solicitações e contas:

- quem (`actor_id` e `actor_label`), quando, a tabela e o id;
- o registro **antes e depois** (`old_data` e `new_data`, em JSON);
- o contexto (`cadastro_publico`, `revisao_solicitacao:<id>`, `editor_profissional`, `conta_equipe`, etc.).

O editor também grava um resumo `SAVE`. Ninguém insere, altera ou apaga o histórico pela API. A tela **Histórico** do painel mostra as diferenças campo a campo.

## Mudanças de esquema

1. Crie uma nova migração em `supabase/migrations` (prefixo de data, em ordem).
2. Rode `npm run db:check` e `npm test`.
3. No Supabase, aplique a migração (SQL Editor ou CLI).
4. No modo local, a mudança altera a impressão digital e o banco do navegador é **recriado** na próxima abertura. Contas e cadastros locais se perdem, e a tela de abertura avisa.
