# Etapa 6 — Explorador do corpo

Seção da página inicial: **"Não sabe qual especialidade procurar?"**, com o texto "Explore as regiões do corpo e descubra possibilidades de atendimento.". Sempre visível; o código é carregado sob demanda.

## Como funciona

1. **Região do corpo.** A pessoa toca num dos pontos do corpo ou escolhe a região na lista. Cabeça, olhos, ouvidos, nariz, boca, garganta, pescoço, tórax, coração, pulmões, abdômen, sistema digestivo, região lombar, rins, pelve, sistema urinário, articulações, joelhos e pele. Regiões muito próximas ficam agrupadas num ponto só (por exemplo, "Cabeça e rosto" abre "Qual parte?").
2. **O que você está sentindo nessa região?** Lista de situações em linguagem simples.
3. **Uma pergunta por vez**, com Sim, Não e Não sei. Todas as perguntas são sinais de alerta.
4. **Resultado:** especialidades que podem avaliar, o próximo passo (sem diagnóstico), o botão **ENCONTRAR ATENDIMENTO** (que leva à busca, no município já escolhido) e o atalho para as Unidades Básicas de Saúde.

## Segurança

- Um "sim" a qualquer sinal de alerta interrompe o fluxo: **"Ligue 192 agora (SAMU)."**, com o botão de ligar e a fonte do critério. Nenhuma especialidade é mostrada nessa tela.
- "Falta de ar" e "Convulsão" vão direto ao 192, sem perguntas.
- Dor no peito pergunta se começou de repente, se há falta de ar, desmaio ou trauma.
- Pensamentos de tirar a própria vida mostram o 192 e o CVV 188.
- Quem responde "não sei" a um sinal de alerta vê no resultado a orientação de ligar 192 na dúvida.
- "Respondi errado, voltar" permite corrigir a resposta.
- Os textos não fazem diagnóstico, não prescrevem e não prometem que a especialidade resolverá o problema. Um teste confere isso.
- Nenhuma recomendação é gerada por IA: todo texto está na base `src/domain/orientacao.ts`.

## Base de orientações

Cada orientação tem: ID (OR-001…), região, situação, perguntas, critérios de alerta, orientação aprovada, fontes, data de revisão e profissional validador.

- **Fontes usadas:** página oficial do [SAMU 192 do Ministério da Saúde](https://www.gov.br/saude/pt-br/composicao/saes/samu-192), consultada em 09/12/2026 (listas "Quando chamar" e "Quando não chamar"), e as regras de segurança do briefing do Perto Ponto.
- **Fonte pendente:** a [Linha de Cuidado de Dor Torácica](https://linhasdecuidado.saude.gov.br/portal/dor-toracica/) não respondeu em 09/12/2026 (o servidor encerra a conexão). Nada dela foi usado. Deve ser consultada antes da publicação.
- **Validação profissional:** todas as orientações estão como **rascunho**, sem data de revisão nem validador. Elas aparecem só no modo de demonstração, com o selo "Em validação profissional". Fora da demonstração, uma orientação só é publicada depois de validada por profissional de saúde (`isPublishable`).

## Desenho (segunda revisão: o corpo da referência, sem alterações)

- **Corpo:** é a própria imagem do corpo 3D da referência enviada pela direção criativa (09/12/2026), recortada **sem nenhuma alteração** no corpo, com `scripts/render/recortar-corpo.mjs`. Arquivo: `src/assets/explorer/corpo-referencia.webp` (385 × 760 px, cerca de 19 KB).
- **Como no modelo:** o corpo à esquerda, com os pontos vermelhos da própria imagem; o primeiro cartão (branco, com a seta no canto) fica exatamente no lugar do cartão "Heart" do modelo, sobre a perna direita, e os demais cartões seguem em fila à direita, em vidro fosco, correndo por baixo dele. No computador, o painel das perguntas ocupa o espaço à direita do corpo, acima dos cartões (onde o modelo tem o título).
- **Área coberta pelo cartão:** na imagem de referência, o cartão "Heart" cobre parte da perna direita. Essa área foi preenchida com a cor do fundo da própria imagem e fica sempre sob o primeiro cartão, como no modelo.
- **Pontos de toque:** ficam sobre os 6 pontos vermelhos da imagem. Cabeça → Cabeça e rosto; peito → Coração; abdômen → Abdômen e digestão; cotovelo → Articulações; punho → Pele; joelho → Joelhos. As demais regiões (Pulmões, Pescoço e garganta, Tórax, Rins e região lombar, Pelve e sistema urinário) são escolhidas pelos cartões.
- **Cartão em destaque:** mostra a região escolhida; antes da escolha, o Coração (como no modelo).
- **Órgãos dos cartões:** ilustrações 3D próprias, renderizadas de modelos procedurais (`scripts/render/orgaos.frag`), com o coração em vermelho.
- **Fundo da seção:** os tons cinza-azulados do fundo da referência, com bordas suaves no recorte para o corpo se fundir ao fundo.
- Os cartões não mostram estado de saúde (como "Normal" no modelo): o Perto Ponto não guarda dados clínicos. Mostram só "Explorar" ou "Selecionada".

> **Licença pendente.** A imagem do corpo vem de uma peça de design de terceiros usada como referência. Antes de publicar o site, é preciso confirmar a licença de uso (ou a autorização do autor) ou trocar a imagem. O recorte e o script ficam isolados (`corpo-referencia.webp`) para facilitar a troca.

## Testes

- `tests/unit/orientacao.test.ts`: IDs únicos e campos completos, critérios e fontes existentes, necessidades e especialidades do catálogo, prioridade do 192 para falta de ar e dor no peito, cobertura de todas as regiões, rascunhos fora da publicação, ausência de diagnóstico e prescrição.
- `tests/e2e/public.spec.ts`: dor no peito com "sim" → 192, correção da resposta → resultado → busca; falta de ar pelo teclado → 192.
