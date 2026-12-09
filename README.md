# Perto Ponto

**A saúde mais perto de você.**

Plataforma de inteligência territorial e acesso à saúde para os 52 municípios de Rondônia. Uma pessoa informa onde está e o que procura (pela área do corpo, pela especialidade ou em linguagem simples, como "dor de cabeça") e encontra profissionais, clínicas, hospitais e laboratórios próximos, com a distância em linha reta e a agenda territorial informada. A equipe gestora valida os cadastros, acompanha os vazios assistenciais e exporta relatórios.

> **Versão de demonstração.** Os profissionais e as clínicas marcados como **Demonstrativo** são fictícios. Os estabelecimentos do CNES são dados públicos que a equipe ainda não validou. Território, população e regiões de saúde vêm de fontes oficiais (IBGE e DATASUS). Mais detalhes em [docs/fontes-de-dados.md](docs/fontes-de-dados.md).

## O que já funciona

| Área | O que faz |
|---|---|
| Busca territorial | Município, distrito, região de saúde, endereço (OpenStreetMap, só ao clicar) ou localização atual (só com autorização do navegador). Os resultados vêm em dois grupos: primeiro os do local escolhido, depois os próximos. Sem resultado no local, o raio é ampliado (50, 100, 200 e 400 km em linha reta) e a tela avisa. |
| O que procurar | 24 regiões anatômicas com ícones próprios, 55 especialidades médicas e 64 áreas de atuação (Res. CFM nº 2.472/2026), profissões e serviços, mais necessidades em linguagem simples que **orientam sem diagnosticar** e mostram sinais de alerta (192/SAMU). |
| Mapa | OpenStreetMap + Leaflet com a malha municipal do IBGE. A distância por estrada (OSRM) é calculada sob demanda e identificada como tal. |
| Perfis | Os perfis públicos de profissional e de estabelecimento mostram a agenda territorial com a situação (informada, confirmada, vagas confirmadas até uma data, desatualizada) e avisam que "agenda informada não é vaga". |
| Cadastros públicos | Profissional (CRM/RQE, residência, pós, mestrado e doutorado separados), estabelecimento (CNES, CNPJ com dígito verificador, coordenadas), pedidos de atualização e direitos do titular (LGPD). Tudo entra **pendente** e só é publicado depois da análise. |
| Painel da equipe | Indicadores territoriais (mapa coroplético, vazios por especialidade, capital × interior), fila de solicitações, edição completa de profissionais e estabelecimentos, conferência de registro e de RQE, agendas, campanhas, cupons e anúncios, relatórios CSV, histórico de alterações, contas da equipe e manutenção. |
| Regras do CFM no banco | Um médico divulga no máximo 2 especialidades. Especialidade médica exige RQE e só aparece ao público depois de conferida. Pós-graduação nunca vira especialidade. Pagamento não altera ordem nem validação. |

## Começar

Requisitos: Node.js 20 ou mais recente. Nenhum serviço pago, chave de API ou cartão é necessário.

```powershell
npm install
```

```powershell
npm run dev
```

Abra http://localhost:5173. Na primeira visita o navegador monta o banco local (PostgreSQL via PGlite, salvo no IndexedDB) com a carga oficial e os dados demonstrativos, o que leva alguns segundos.

**Abertura animada (redesign em aprovação):** toca ao abrir http://localhost:5173, uma vez por aba. Para rever, abra http://localhost:5173/intro. Veja [docs/historico-de-versoes.md](docs/historico-de-versoes.md).

**Painel:** http://localhost:5173/admin. No primeiro acesso, crie a conta administrativa. No modo local ela fica só neste navegador; veja os limites em [docs/seguranca-lgpd.md](docs/seguranca-lgpd.md).

### Scripts

| Comando | Para quê |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (Vite) |
| `npm run build` | Checagem de tipos e build de produção em `dist/` |
| `npm run preview` | Serve o build em http://localhost:4173 |
| `npm run typecheck` | Só a checagem de tipos |
| `npm test` | Testes de unidade e de banco (Vitest + PGlite em memória) |
| `npm run test:e2e` | Testes ponta a ponta no Microsoft Edge instalado (Playwright) |
| `npm run db:check` | Aplica migrações e cargas num banco em memória e imprime verificações |
| `npm run data:fetch` | Baixa as fontes oficiais de território (IBGE, OpenStreetMap; confere o DATASUS) |
| `npm run data:cnes` | Baixa os estabelecimentos de Rondônia da API aberta do CNES |
| `npm run data:build` | Gera `supabase/seed.sql`, `supabase/seed_demo.sql` e a malha do mapa |
| `npm run data:intro` | Gera a cartografia da introdução (`src/intro/rondonia.geo.ts`) |

### Variáveis de ambiente (opcionais)

| Variável | Efeito |
|---|---|
| `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` | Usa o Supabase (PostgreSQL + Auth) em vez do banco local. Veja [docs/implantacao.md](docs/implantacao.md). |
| `VITE_OFFLINE=true` | Desliga os serviços externos opcionais (busca de endereço e rota por estrada). |

## Testes

- **76 testes Vitest.** Cobrem texto e busca sem acento, validadores (CNPJ, telefone, CNES, CEP, URL), geometria, CSV seguro e montagem de SQL. No banco real em memória, verificam RLS em todas as tabelas, permissões das RPCs, regras do CFM, cadastro → análise → RQE → publicação, reabertura de conferência ao editar RQE ou agenda, histórico, remoção de dados demonstrativos e busca Jaru + Neurologia com os dados oficiais. Também conferem que o arquivo da logo é idêntico ao original.
- **19 testes Playwright no Edge.** Cobrem a página inicial sem pedido automático de localização, Jaru + Neurologia com ampliação do raio, orientação por necessidade, todas as páginas públicas sem erros e o fluxo da equipe: primeiro acesso, aprovação, conferência do RQE e reflexo na busca pública. Na abertura, cobrem a cena até o site aparecer sozinho, o pular e o Esc, links diretos sem abertura, o movimento reduzido, o botão de som e o celular.

## Documentação

- [Arquitetura](docs/arquitetura.md): camadas, modo local × Supabase, durabilidade e estrutura de pastas
- [Banco de dados](docs/banco-de-dados.md): tabelas, RPCs, RLS, auditoria e migrações
- [Fontes de dados](docs/fontes-de-dados.md): o que é oficial, o que é demonstrativo e como atualizar
- [Identidade visual](docs/identidade-visual.md): paleta, tipografia, marca, ícones e gráficos
- [Segurança e LGPD](docs/seguranca-lgpd.md): papéis, RLS, dados pessoais e limites do modo local
- [Monetização e CFM](docs/monetizacao-cfm.md): planos, anúncios e regras éticas
- [Implantação](docs/implantacao.md): Vercel + Supabase, passo a passo
- [Roadmap e limitações](docs/roadmap.md)
- [Histórico de versões](docs/historico-de-versoes.md): a primeira versão (tag `v1-primeira-versao`), o redesign em etapas e como voltar

## Aviso

O Perto Ponto **não faz diagnóstico, não prescreve e não substitui avaliação profissional**. Em emergência, ligue 192 (SAMU) ou 193 (Bombeiros).
