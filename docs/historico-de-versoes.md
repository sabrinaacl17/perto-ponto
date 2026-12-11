# Histórico de versões

Cada etapa do redesign fica registrada aqui e no Git, para que seja possível comparar as versões ou voltar a qualquer uma delas.

## Versões

| Versão | Onde está | O que é |
|---|---|---|
| **v1: primeira versão** | Tag `v1-primeira-versao` (commit `f4c30b7`). O ramo `main` continua nela. | O MVP completo: busca territorial, cadastros, painel da equipe, mapa e regras do CFM e da LGPD, com a identidade provisória (pino com cruz, tudo em azul). |
| **v2: redesign** | Ramo `v2-redesign` | O novo visual, feito em etapas com aprovação a cada parada. O `main` só muda quando o redesign for aprovado. |

## Como voltar para a primeira versão

Enquanto o redesign não for aprovado, o `main` continua exatamente na primeira versão:

```powershell
git switch main
```

Se o redesign já tiver entrado no `main`, a tag continua apontando para a primeira versão. Este comando cria um ramo a partir dela:

```powershell
git switch -c volta-v1 v1-primeira-versao
```

No GitHub, a primeira versão aparece em **Tags** como `v1-primeira-versao`.

Para voltar ao redesign:

```powershell
git switch v2-redesign
```

## Registro do redesign (ramo `v2-redesign`)

| Data | Etapa | Situação | Registro |
|---|---|---|---|
| 09/12/2026 | 1. Auditoria da logo, do vídeo e da arquitetura | Concluída | [redesign/01-auditoria.md](redesign/01-auditoria.md) |
| 09/12/2026 | 2. Animação de introdução (`/intro`) | Concluída | [redesign/02-introducao.md](redesign/02-introducao.md) |
| 09/12/2026 | 3. Prévia funcional no navegador | Concluída | `npm run dev` e abrir http://localhost:5173/intro |
| 09/12/2026 | 4. Aprovação da introdução | Aprovada, com dois pedidos: abrir o site sozinho, sem botões, e ter som | — |
| 09/12/2026 | 4.1. Abertura ligada ao site, com som, e logo original no cabeçalho | Aprovada | [redesign/02-introducao.md](redesign/02-introducao.md#abertura-do-site-41) |
| 09/12/2026 | 5. Página inicial: busca simples, especialidades populares, ordem anatômica, fontes do sistema, ícones em traço fino | Aprovada | [redesign/03-pagina-inicial.md](redesign/03-pagina-inicial.md) |
| 09/12/2026 | 6. Explorador do corpo: regiões, perguntas progressivas, prioridade ao 192, base de orientações com fontes | Ajustes pedidos | [redesign/04-explorador-do-corpo.md](redesign/04-explorador-do-corpo.md) |
| 09/12/2026 | 6.1. Paleta da logo no site inteiro, ícones da referência enviada e corpo 3D como na referência | Ajustes pedidos | [redesign/04-explorador-do-corpo.md](redesign/04-explorador-do-corpo.md#desenho-ajuste-da-revis%C3%A3o-como-na-refer%C3%AAncia) |
| 09/12/2026 | 6.2. Mapas em verde, com o município escolhido em amarelo e o nome; corpo da referência sem alterações, seguindo o modelo | Aprovada (licença da imagem do corpo a confirmar) | [redesign/04-explorador-do-corpo.md](redesign/04-explorador-do-corpo.md) |
| 09/12/2026 | Etapa 10 do briefing: devolutiva completa (relato, especialidades, próximo passo, localização), serviços próximos com origem e data, emergência com endereço e regulação do SAMU | Aprovada (busca aceita mais de um tipo de serviço, por exemplo UBS e pronto atendimento juntos) | — |
| 10/12/2026 | Etapa 11 do briefing: identidade visual nas demais páginas (cabeçalho com curvas de nível, perfis, busca, cadastros) e correção de aviso em /mapa | Concluída, aguardando aprovação | [redesign/05-demais-paginas.md](redesign/05-demais-paginas.md) |
| — | 12 e 13. Mapas, administração e celular; testes finais | Não iniciadas | — |

Até a etapa 5, só a página inicial teve o conteúdo reorganizado. As outras páginas ganharam a logo original, as fontes do sistema e o marinho da marca, sem outras mudanças.
