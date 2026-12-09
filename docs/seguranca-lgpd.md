# Segurança e LGPD

## Princípios

- **Nenhum dado clínico de paciente** nesta versão: a busca não pede nome, CPF, sintomas detalhados nem histórico. O texto digitado na busca não é gravado.
- **Localização só com autorização.** O navegador só é consultado depois de um clique em "Usar minha localização". A posição fica na memória da aba, não é enviada a nenhum servidor e não é gravada.
- **Sem rastreamento de terceiros**: não há analytics, pixels nem cookies de publicidade. Os anúncios contam impressões e cliques **sem identificar a pessoa**.
- **Sem serviços pagos e sem chaves secretas no código.** A única chave do modo Supabase é a pública (`anon`), protegida pela RLS.

## Papéis (RBAC)

| Papel | Pode |
|---|---|
| Visitante | Ver dados publicados, enviar cadastros e pedidos (que entram pendentes) |
| `moderador` | Analisar solicitações, conferir registros, editar profissionais, estabelecimentos, agendas e campanhas, ver o histórico, exportar relatórios |
| `admin` | Tudo isso, mais criar e desativar contas da equipe e remover dados demonstrativos |
| `profissional`, `estabelecimento`, `anunciante` | Reservados para a área do próprio cadastro (roadmap). Hoje não alteram nada. |

As permissões são garantidas **no banco** (RLS + funções que conferem `pp_is_staff()` e `pp_is_admin()`), não só na tela. Os testes em `tests/db/security.test.ts` tentam burlar cada uma delas.

## Dados pessoais tratados

| Dado | De quem | Base legal (LGPD) | Onde aparece |
|---|---|---|---|
| Nome, conselho, registro, RQE, títulos, locais e agenda de atendimento | Profissional | Consentimento (art. 7º, I), registrado em `consent_publication_at` | Público, após validação |
| Telefone, WhatsApp, e-mail e redes **profissionais** | Profissional e estabelecimento | Consentimento | Público, após validação |
| Dados de estabelecimentos do CNES | Ministério da Saúde | Dado público (art. 7º, §3º e §4º) | Público, com o rótulo "não validado" |
| Nome e e-mail de contato em solicitações | Quem envia | Consentimento | Só a equipe |
| Contas da equipe e histórico de alterações | Equipe | Legítimo interesse e prestação de contas (art. 7º, IX; art. 37) | Só a equipe |

**Direitos do titular** (art. 18): a página `/privacidade` explica os direitos e o formulário cria uma solicitação `direitos_titular` (acesso, correção, anonimização, eliminação ou revogação do consentimento) na fila da equipe.

## Proteções técnicas

- **RLS em todas as tabelas.** Histórico, conferências, solicitações e documentos ficam invisíveis ao visitante.
- **Histórico imutável pela API**, com antes e depois de cada alteração e quem a fez.
- **Validação no servidor**: consentimento, CNPJ, regras do CFM, duplicidade de registro e de CNES, coordenadas dentro de Rondônia.
- **SQL sempre parametrizado** e lista fechada de tabelas e funções acessíveis pela aplicação (`src/db/contract.ts`).
- **CSV seguro**: células que começam com `=`, `+`, `-` ou `@` são neutralizadas, evitando fórmulas maliciosas no Excel.
- Links externos com `rel="noopener noreferrer"`, só aceitando `http(s)`, e anúncios com `sponsored`.
- Documentos comprobatórios (Supabase) num bucket **privado**, acessível só à equipe.

## Limites do modo local (importante)

O modo local existe para **demonstração e desenvolvimento**:

- O banco fica no IndexedDB do navegador. Quem tem acesso ao computador e ao perfil do navegador pode ler e alterar os dados com as ferramentas de desenvolvedor.
- As senhas locais usam PBKDF2-SHA256 com 600 mil iterações, mas o controle de acesso roda no próprio navegador e **não é uma barreira de segurança**.
- A sessão local fica só na aba (`sessionStorage`) e expira em 8 horas.

**Para uso real, use o modo Supabase** ([implantacao.md](implantacao.md)): autenticação no servidor, RLS aplicada pelo PostgreSQL gerenciado, HTTPS e backups.

## Antes de entrar em produção

1. Apontar a encarregada (DPO) e publicar o canal de contato na página de privacidade.
2. Revisar o texto da política com assessoria jurídica.
3. Ativar a confirmação de e-mail e a autenticação em dois fatores no Supabase Auth para a equipe.
4. Definir o prazo de guarda do histórico e das solicitações.
5. Remover os dados demonstrativos (**Sistema → Remover dados demonstrativos**).
