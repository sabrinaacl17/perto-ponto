# Etapa 11: identidade visual nas demais páginas

Data: 10/12/2026. Ramo `v2-redesign`.

## O que mudou

- **Cabeçalho das páginas internas** (`src/components/layout/PageHeader.tsx`), na mesma linguagem da página inicial:
  - fundo `bg-hero` com as curvas de nível de Rondônia, só como textura;
  - selo branco com ponto dourado (o mesmo de "Rondônia · 52 municípios");
  - título grande com tracking fechado e texto de apoio;
  - versão compacta, com link de voltar, para formulários.
- **Onde foi aplicado:**
  - em Especialidades, Sobre, Privacidade e Para profissionais, o cabeçalho completo;
  - nos cadastros de profissional e de estabelecimento e em Solicitar atualização, a versão compacta.
- **Perfis de profissional e de estabelecimento e a busca:** a faixa com curvas de nível (`PageBand`) fica atrás do topo. O cartão principal e a barra de busca têm agora o arredondamento e a sombra do cartão de busca da página inicial.
- **Detalhes comuns:**
  - cartões de resultado com o arredondamento dos cartões de especialidade;
  - botões grandes com cantos maiores e texto em seminegrito.
- **Correção:** em /mapa, os dois campos de busca usavam a mesma chave interna do React, e o navegador mostrava um aviso de erro. Cada um tem agora a sua.

## O que não mudou

- Nenhuma rota, texto de regra, formulário ou funcionalidade foi removido.
- O mapa interativo (/mapa) continua em tela cheia, sem cabeçalho, porque é uma ferramenta de trabalho. As cores do mapa são as da etapa 6.2.
- O painel administrativo fica para a etapa 12.

## Cartografia decorativa

As curvas de nível não têm pontos, nomes nem marcadores, para não sugerir que existe atendimento em algum lugar (briefing, seção 4).
