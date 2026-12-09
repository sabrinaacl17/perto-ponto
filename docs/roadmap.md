# Roadmap e limitações conhecidas

## Limitações desta versão

| Limitação | Impacto | Caminho |
|---|---|---|
| Modo local recria o banco quando migrações ou cargas mudam | Contas e cadastros locais se perdem após uma atualização do esquema | Usar Supabase em produção (migrações incrementais) |
| Modo local não é barreira de segurança | Quem controla o navegador controla os dados | Só para demonstração. Produção no Supabase. |
| Primeira abertura no modo local leva cerca de 8 s (build de produção), as seguintes cerca de 2 s | Espera no primeiro acesso | Supabase elimina a montagem local. No modo local, avaliar um banco pré-montado (`dumpDataDir` do PGlite), pesando o tamanho do download. |
| Várias abas: a gravação depende da aba líder | Se a aba líder for fechada no meio de uma escrita, a última alteração pode se perder | Recarregar e conferir. No Supabase não se aplica. |
| Adaptador Supabase não testado contra um projeto real | Possíveis ajustes na primeira implantação | Seguir o roteiro de [implantacao.md](implantacao.md) |
| CNES aberto não informa especialidades nem horários confiáveis | Estabelecimentos aparecem pelo tipo | Pedido de atualização pelo responsável e conferência da equipe |
| 31 distritos sem coordenada no OpenStreetMap | Usam a sede do município, marcada como aproximada | Coletar coordenadas oficiais com a SES-RO e as prefeituras |
| Rota por estrada depende do servidor de demonstração do OSRM | Pode ficar indisponível | Instância própria do OSRM com o mapa de Rondônia |
| Cadastro público sem envio de documentos | A conferência é feita nos portais dos conselhos | Upload para o bucket privado (Supabase Storage) |

## Próximos passos

**Curto prazo (piloto)**
1. Implantar em homologação no Supabase e validar o roteiro.
2. Acordo com a SES-RO e as secretarias municipais para agendas oficiais (itinerância de especialistas).
3. Área do profissional: entrar com e-mail, editar o próprio cadastro (sempre volta para análise) e confirmar a agenda com um clique.
4. Atualização mensal automática do CNES com relatório de diferenças.
5. Política de privacidade revisada juridicamente e canal da encarregada (DPO).

**Médio prazo**
- Oportunidades (vagas e editais) e o perfil ampliado com cobrança, mantendo a separação total entre pagamento e validação.
- Painel para gestores públicos: vazios por especialidade × população, deslocamento intermunicipal e séries históricas.
- PWA instalável e uso offline das buscas já feitas, importante para as áreas rurais com sinal fraco.
- Integração com a Rede Nacional de Dados em Saúde e com a API do CFM, se houver convênio.

**Qualidade**
- Testes E2E também no Chromium e no Firefox, e em viewport de celular.
- Auditoria de acessibilidade com leitor de tela (NVDA) e de contraste em todo o painel.
- Content-Security-Policy no `vercel.json` depois de mapear todas as origens (tiles, Nominatim, OSRM, Supabase).
