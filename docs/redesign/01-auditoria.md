# Etapa 1: auditoria

09/12/2026 · ramo `v2-redesign` · ponto de partida: v1 (`v1-primeira-versao`)

## Logo original

| Item | Resultado |
|---|---|
| Arquivo recebido | `Logo Centro Médico Minimalista  Verde y Azul.jpg` |
| Formato | JPG de 6250 × 6250 px, 1.512.183 bytes, fundo branco puro, sem transparência e sem perfil de cor |
| Cópia no projeto | `public/brand/perto-ponto-logo-original.jpg`, idêntica byte a byte (SHA-256 `8d1f939a6cc3858d85727fed1549497240ce36387d95492a4708279d858afe4b`, conferido por teste) |
| Composição | Estetoscópio marinho com um pino de localização dourado (ponto marinho no centro), divisória vertical cinza e "PERTO" (marinho) sobre "PONTO" (dourado), com sombra cinza deslocada |
| Cores medidas no arquivo | Marinho `#032443`, dourado `#D1A44F`, cinza da divisória `#8F8F8F` |

O arquivo é usado sem nenhuma alteração. Nada foi redesenhado, vetorizado, recolorido ou recortado no arquivo. A animação só revela partes dele com máscaras e termina mostrando a imagem inteira. Um teste compara o quadro final com o arquivo desenhado sozinho na mesma posição: a diferença máxima é de 1 a 3 níveis de cor (em 255), invisível a olho nu.

**Pontos de atenção**

- O site da v1 usa uma marca provisória que não combina com a logo oficial: um pino com cruz, todo em azul (`public/brand/*.svg` e `src/components/brand/Logo.tsx`). Ela só será trocada nas próximas etapas, depois da aprovação.
- Para o cabeçalho, o favicon e telas pequenas, o ideal é ter a logo em vetor (SVG ou PDF) ou em PNG com fundo transparente. O JPG tem 1,5 MB e fundo branco: serve para a introdução, mas é pesado para aparecer em todas as páginas.
- A paleta da v1 é só azul. A logo oficial traz o dourado `#D1A44F` como cor de destaque. Na introdução o dourado aparece no ponto, nas conexões e no pulso do pino.

## Vídeo de referência

Dois arquivos em Downloads, `gemini_generated_video_bbafa038.mp4` e `gemini_generated_video_497c03d5.mp4`, ambos com 10 s, 1280 × 720 e H.264. Comparados em 16 quadros, têm o mesmo conteúdo.

Narrativa do vídeo:

1. Fundo branco com vinheta cinza.
2. Um ponto dourado surge e desenha o estetoscópio com um traço contínuo (0,7 a 2 s).
3. Na ponta do tubo nasce o pino, primeiro vazado, depois com o ponto marinho (2,7 a 4 s).
4. Um brilho dourado pulsa em volta do pino (4,7 s).
5. O símbolo desliza para a esquerda, a divisória cresce e "PERTO PONTO" entra com uma cortina suave (5,4 a 7,4 s).
6. A logo fica parada até o fim (7,4 a 10 s).

A introdução manteve o fundo branco, o ponto dourado, o traço que desenha o estetoscópio, o pino vazado que se preenche, o pulso dourado, o deslocamento do símbolo, a divisória e a cortina das palavras.

Mudaram três coisas:

- **Abertura cartográfica.** Entram o território de Rondônia, as 52 sedes municipais e o mergulho da câmera no ponto.
- **Duração.** São 5,8 s em vez de 10 s.
- **Ordem do desenho.** O pino nasce do ponto do mapa e o tubo se desenha a partir dele, para o corte entre o mapa e a logo ser contínuo.

## Arquitetura

- React 19, React Router 8, Vite 8 e Tailwind v4, com o banco PGlite no navegador ou o Supabase.
- Todas as rotas ficam atrás do `DataProvider`, que mostra a tela de carregamento até o banco abrir: cerca de 2 s numa visita repetida e 8 s na primeira. Uma introdução atrás dessa espera perderia o sentido. Por isso `/intro` é atendida antes do `DataProvider` (em `src/App.tsx`) e não depende do banco. Quando a introdução é aberta pelo histórico, com o site já carregado, a rota `/intro` também existe dentro do roteador.
- A introdução é carregada sob demanda: 46 KB de JS (18 KB compactado) e 5 KB de CSS, fora do pacote das outras páginas.
- Nenhuma dependência nova. A animação usa a Web Animations API do navegador e o desenho é em SVG.
- **Tipografia.** A introdução usa a pilha de fontes do sistema (`-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`…), que mostra a SF Pro em aparelhos Apple sem baixar nem distribuir fonte alguma. O restante do site continua com a DM Sans até as próximas etapas.

## Dados cartográficos da introdução

| Elemento | Fonte |
|---|---|
| Contorno do estado | IBGE, API de Malhas v3, estado 11, qualidade intermediária. Arquivo: `data/raw/ibge_malha_estado_intermediaria.geojson`, agora baixado por `npm run data:fetch`. |
| Divisas dos 52 municípios | IBGE, a mesma malha do mapa do site |
| Sedes municipais | DATASUS, Base Territorial (`tb_municip`, latitude e longitude da sede) |
| Ponto de convergência | Centro geográfico do estado, calculado a partir do limite do IBGE (fica perto de Mirante da Serra). Não é uma cidade nem um serviço. |
| Meridianos e paralelos | Graus inteiros reais |
| Curvas de nível do fundo | Decorativas, sem relação com o relevo real, só nas bordas da tela |

O gerador é `scripts/data/build-intro-geo.mjs` (`npm run data:intro`). Ele projeta e simplifica as geometrias sem mover nenhum ponto mais de 1 px na tela.

A introdução **não mostra estabelecimentos de saúde**. Os pontos azuis são as sedes dos municípios. As linhas douradas são conexões simbólicas até o centro do estado: não representam rotas, distâncias nem disponibilidade de atendimento.
