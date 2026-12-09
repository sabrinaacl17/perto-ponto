# Etapa 2: animação de introdução

09/12/2026 · rota `/intro` · arquivos em `src/intro/`

## Roteiro (5,8 s)

| Tempo | O que acontece |
|---|---|
| 0 – 1,7 s | Curvas de nível surgem nas bordas. O plano do mapa se acomoda em perspectiva e o contorno de Rondônia (IBGE) se desenha. As divisas municipais aparecem. |
| 1,0 – 2,3 s | As 52 sedes municipais surgem do centro do estado para fora. Conexões douradas convergem para o centro geográfico, onde nasce o ponto dourado. |
| 2,15 – 2,95 s | A câmera mergulha no ponto, o mapa se dissolve e o fundo fica branco. |
| 2,65 – 3,4 s | O ponto vira o pino da logo, primeiro vazado, e o ponto marinho se preenche de dentro para fora. |
| 3,05 – 4,05 s | Um pulso dourado envolve o pino e o tubo do estetoscópio se desenha a partir dele até as duas olivas. |
| 3,9 – 5,23 s | O símbolo vai para a posição da logo, a divisória cresce e "PERTO" e "PONTO" entram com uma cortina suave. |
| 5,24 s | As partes dão lugar ao arquivo original inteiro. O quadro final é a logo intacta. |
| 5,1 – 5,8 s | O slogan "A saúde mais perto de você." aparece. |
| depois | A logo sobe até o cabeçalho e o site aparece sozinho (ver [Abertura do site](#abertura-do-site-41)). |

Antes do primeiro movimento há uma pré-rolagem de até 0,7 s, com a tela parada, enquanto a logo de 1,5 MB carrega e é decodificada. Se a conexão for lenta, a cena para com o mapa inteiro e o ponto pulsando e só mergulha quando a logo chegar.

## Requisitos atendidos

| Requisito | Como |
|---|---|
| 4 a 6 segundos | 5,8 s, mais até 0,7 s de pré-rolagem parada |
| Roda no navegador | Web Animations API e SVG, sem vídeo e sem dependência nova |
| Opção de pular | Botão "Pular introdução" e tecla Esc |
| Som | Pedido na aprovação: sintetizado no navegador. Quando o navegador bloqueia som sem um toque, a cena começa em silêncio e o botão "Ativar som" liga o som. |
| Responsivo | Testado em 1366 × 768, 1920 × 1080, celular em pé (390 × 844) e deitado (844 × 390). Se a tela mudar de tamanho no meio da cena, ela vai direto ao quadro final. |
| Boa performance | Mediana de 60 quadros por segundo, inclusive com a CPU 4 vezes mais lenta. No fim, as animações são encerradas e a página fica estática. |
| Movimento reduzido | Com `prefers-reduced-motion`, mostra direto o quadro final, com um esmaecimento curto. Depois o site aparece com um esmaecimento curto. |
| Logo original | O arquivo é exibido sem alteração e o quadro final é idêntico a ele (diferença máxima de 1 a 3 níveis de cor) |
| Localização | A introdução nunca pede a localização (teste automático) |

## Testes

- `src/intro/intro.test.ts` (Vitest) confere o SHA-256 do arquivo da logo e as regiões reveladas, e verifica que as 52 sedes e as conexões vêm de dados reais.
- `tests/e2e/intro.spec.ts` (Playwright, Edge) cobre:
  - a cena completa até o quadro final, sem erros e sem pedido de localização;
  - os botões pular e Esc, a subida até o cabeçalho e o botão de som;
  - a volta pelo histórico;
  - o movimento reduzido;
  - o celular;
  - o arquivo da logo servido idêntico ao original.

## Como revisar

- `npm run dev` e abrir http://localhost:5173/intro.
- `?quadro=2400` congela a cena nesse instante (em ms) e `?quadro=fim` mostra o quadro final. Os dois servem para revisar quadro a quadro.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `src/intro/IntroPage.tsx` | A cena: camadas, máscaras e botões |
| `src/intro/timeline.ts` | O roteiro (tempos e curvas de cada elemento) e o cálculo de posição |
| `src/intro/logo.ts` | Medidas da logo original, usadas só para revelar as partes |
| `src/intro/rondonia.geo.ts` | Geometria gerada por `npm run data:intro` |
| `src/intro/contours.ts` | Curvas de nível decorativas |
| `src/intro/intro.css` | Estilos. Os estilos-base descrevem o quadro final. |

## Abertura do site (4.1)

Pedido na aprovação: a abertura deve tocar ao abrir o site pelo link, sem botões de "entrar" ou "ver novamente", terminar com a logo no topo e abrir o site sozinha, e ter um som marcante.

- **Quando toca.** Ao abrir o endereço principal (`/`), uma vez por aba. Recarregar a página na mesma aba não repete a abertura, e links diretos para outras páginas (`/buscar`, `/mapa`…) também não passam por ela. O endereço `/intro` força a abertura, para revisão, e depois segue para a página inicial.
- **Fim.** Quando a cena termina, a logo sobe e encaixa sobre a logo do cabeçalho do site (1 s), o fundo da abertura se dissolve e o site já está pronto embaixo. Se o banco de dados ainda estiver abrindo (primeira visita), a logo espera no centro com "Preparando o site…".
- **Carregamento.** O site carrega por baixo enquanto a abertura toca (o banco abre num Web Worker), mas só é desenhado quando ela termina, para não engasgar a animação. A logo de 6250 px é decodificada antes do primeiro movimento.
- **Pular.** O botão "Pular introdução" e a tecla Esc vão direto ao quadro final e à subida da logo.
- **Movimento reduzido.** Sem animação: a logo aparece parada por um instante e o site surge com um esmaecimento curto. Não há som.
- **Som.** É sintetizado na hora pelo navegador (Web Audio API), sem arquivo de áudio e sem licença de terceiros:
  - um toque de sino quando o ponto dourado nasce;
  - um sopro no mergulho da câmera;
  - três notas que sobem com o pino, o preenchimento do ponto e o deslocamento do símbolo;
  - um acorde final quando "PERTO PONTO" entra.

  Os navegadores costumam bloquear som em páginas que a pessoa ainda não tocou. Nesse caso a abertura começa em silêncio e o botão "Ativar som" liga o som a partir dali. O botão "Som ligado" desliga o som, e a escolha fica guardada no navegador.
- **Logo no site.** O cabeçalho, o rodapé (num cartão branco sobre o fundo escuro), a tela de carregamento e o painel da equipe usam o arquivo original (`src/components/brand/Logo.tsx`). Ele só é enquadrado na área desenhada, sem alteração. O fundo branco do JPG ainda aparece por um instante, durante o esmaecimento final, como um retângulo claro em volta da logo. Uma versão em PNG transparente ou SVG resolveria isso e deixaria o site mais leve.
