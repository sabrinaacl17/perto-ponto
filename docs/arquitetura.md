# Arquitetura

## Visão geral

O Perto Ponto é uma SPA (React 19 + TypeScript + Vite) que fala com o PostgreSQL por um **contrato de dados único**. O mesmo esquema SQL (migrações em `supabase/migrations`) roda em dois lugares:

| Modo | Quando | Banco | Autenticação |
|---|---|---|---|
| **Local** (padrão) | Sem variáveis do Supabase | PostgreSQL compilado para WebAssembly (PGlite) num Web Worker, salvo no IndexedDB do navegador | Contas locais com hash PBKDF2 (só para demonstração) |
| **Supabase** | `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` | Supabase (PostgreSQL gerenciado, plano gratuito) | Supabase Auth |

As telas nunca escrevem SQL. Elas chamam `select`, `rpc`, `insert`, `update` e `remove` sobre uma **lista fechada** de tabelas, views e funções (`src/db/contract.ts`). As regras de negócio e de permissão ficam no banco (RLS + funções `security definer`), e por isso valem igualmente nos dois modos.

```
Navegador
 ├─ Páginas públicas (src/pages)       ─┐
 ├─ Painel da equipe (src/admin)        ├─ React Query ─ Gateway (contrato)
 └─ Domínio puro (src/domain, src/lib) ─┘                 │
                                           ┌──────────────┴──────────────┐
                                  PGliteGateway (local)         SupabaseGateway
                                  └ Web Worker: PGlite + IndexedDB   └ PostgREST + Auth
                                           └──── mesmas migrações, RLS e RPCs ────┘
```

## Camadas

| Pasta | Conteúdo |
|---|---|
| `src/domain` | Tipos, rótulos, busca de lugares e do que procurar, proximidade e agrupamento local × próximos. Só funções puras, testadas sem banco. |
| `src/lib` | Texto sem acento, geometria (haversine e ponto-em-polígono), validadores, CSV, formatação e serviços externos opcionais. |
| `src/db` | Contrato, montagem de SQL parametrizado, gateways, abertura do banco local, worker e descarga para o IndexedDB. |
| `src/data` | Consultas React Query das páginas públicas (sempre filtram o que é publicável). |
| `src/auth` | Sessão e provedores de autenticação (local e Supabase). |
| `src/components` | Interface reutilizável: botões, formulários, combobox acessível, folha modal, mapa e ícones anatômicos. |
| `src/pages` | Site público: início, busca, mapa, perfis, especialidades, cadastros, sobre e privacidade. |
| `src/admin` | Painel: indicadores, solicitações, profissionais, estabelecimentos, agendas, campanhas, relatórios, histórico, equipe e sistema. |
| `supabase/` | Migrações (core, funções, RLS, extra do Supabase) e cargas `seed.sql` e `seed_demo.sql`. |
| `db/local` | Scripts só do modo local: papéis `anon`/`authenticated` e tabela de credenciais locais. |
| `scripts/` | Pipeline de dados oficiais e verificação de migrações. |
| `tests/` | `unit` (funções puras), `db` (PGlite em memória com o esquema real) e `e2e` (Playwright). |

## Banco local: abertura e versões

1. `openLocalDb()` cria o worker e abre `idb://perto-ponto`.
2. Calcula a **impressão digital** das migrações e do conteúdo das cargas (`schemaFingerprint`). O hash das cargas vem do plugin `scripts/vite-seed-hash.ts`, que funciona também em desenvolvimento.
3. Se a impressão gravada no banco for diferente, **recria o banco do zero**: apaga o esquema, aplica as migrações e as cargas. Isso apaga contas, cadastros e solicitações locais. É o preço de manter o modo local sempre igual ao esquema oficial. Em produção, com Supabase, as migrações são aplicadas de forma incremental e nada se perde.
4. Várias abas compartilham uma única instância por eleição de líder (recurso do `PGliteWorker`).

Tempos medidos no Edge com o build de produção (`npm run preview`):

| Situação | Tempo |
|---|---|
| Primeira visita (cria o banco) | cerca de 8 s. Migrações e cargas levam ~1,5 s; o resto é a inicialização do PostgreSQL em WebAssembly. A tela mostra o progresso. |
| Visitas seguintes | cerca de 2 s |
| Recriar após uma atualização de esquema ou carga | cerca de 5 s |

Os tempos variam com a máquina. Em desenvolvimento, com o servidor recém-iniciado, a primeira visita passou de 10 s.

## Durabilidade no modo local

O PGlite roda em modo "relaxado": cada consulta responde sem esperar a gravação no IndexedDB, que acontece em segundo plano. Leituras ficam rápidas. Com durabilidade estrita, cada página levava em torno de 5 s em vez de 1,6 s.

Para não perder **escritas**, o gateway chama `flushLocalDb()` (`src/db/flush.ts`) depois de cada operação que altera dados. Isso inclui insert, update, remove, RPCs de cadastro e de análise, criação de conta e troca de senha. O pedido chega ao worker líder por um `BroadcastChannel`, o worker força a gravação estrita (`fs.syncToFs(false)`) e só então a operação termina na tela. Um teste ponta a ponta navega logo depois de aprovar e de conferir um RQE e verifica que nada se perdeu.

## Serviços externos

Todos são gratuitos, sem chave e acionados **somente por ação da pessoa**:

| Serviço | Uso | Onde |
|---|---|---|
| Tiles do OpenStreetMap | Mapa base | `src/components/map` |
| Nominatim | Localizar um endereço digitado (no máximo 1 por segundo, sem autocompletar) | `src/lib/external.ts` |
| OSRM (servidor de demonstração) | Distância por estrada sob demanda, sempre rotulada como estimativa | `src/lib/external.ts` |
| Links para o portal do CFM e a consulta do CNES | Conferência manual pela equipe | `src/lib/links.ts` |

A geolocalização do navegador só é chamada depois de um clique em "Usar minha localização". Um teste E2E garante que a página inicial não a chama sozinha.

## Decisões principais

- **Sem backend próprio.** O PostgreSQL faz o papel de API (RLS + RPCs). Isso permite rodar 100% no navegador e trocar para o Supabase sem mudar telas.
- **Distâncias em linha reta** (haversine) para ordenar. A rota por estrada é opcional e nunca entra na ordenação.
- **Coordenadas honestas.** Quando falta o endereço exato, usa-se a sede municipal oficial e a tela marca como "aproximado". Distritos sem coordenada no OpenStreetMap usam a sede do município e avisam.
- **Lazy loading.** Painel, mapa, gráficos e editor de coordenadas são carregados sob demanda.
