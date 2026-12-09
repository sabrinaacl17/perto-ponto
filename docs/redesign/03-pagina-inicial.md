# Etapa 5: página inicial

09/12/2026 · arquivos principais: `src/pages/HomePage.tsx`, `src/styles/index.css`, `data/catalog/grade-anatomica.json`

## O que mudou

| Parte | Como ficou |
|---|---|
| Busca simples | Título "Encontre atendimento de saúde perto de você.", campos **O QUE VOCÊ PROCURA?** e **ONDE VOCÊ PROCURA?** e o botão **ENCONTRAR ATENDIMENTO**. Saíram os três passos numerados: o caminho é o que → onde → resultados. |
| O que você procura | Sugere especialidades, profissões, serviços e necessidades em linguagem simples (como antes) e, agora, também tipos de estabelecimento: hospital, UBS ou posto de saúde, clínica, laboratório, exames de imagem (ultrassom, tomografia…), pronto atendimento e outros. |
| Onde você procura | Os 52 municípios, distritos e regiões de saúde, com sugestões enquanto a pessoa digita. A localização atual só é usada com o clique em "Usar minha localização". O lugar pode ser trocado antes de buscar. |
| Sem passos extras | Escolhido o "o que", o cursor vai direto para o "onde". Se o lugar já estiver escolhido, vai direto aos resultados. Se a pessoa digitar sem escolher da lista, a busca usa a melhor sugestão. |
| Mapa discreto | Ao lado da busca, no computador: os limites oficiais do IBGE, com todos os municípios em verde. O município escolhido fica em amarelo, com o nome escrito acima dele, e tocar num município escolhe o lugar. O mapa não mostra estabelecimentos. |
| Especialidades populares | Cartões todos do mesmo tamanho (ajuste pedido na revisão). Dermatologia vem primeiro, com um destaque discreto, Cardiologia, Neurologia, Ginecologia, Ortopedia, Oftalmologia, Pediatria, Psiquiatria e Endocrinologia. Escolher uma leva direto à escolha do município. Botão **VER TODAS AS ESPECIALIDADES**. |
| Por área do corpo | A grade anatômica segue a ordem obrigatória do briefing: Dermatologia, Neurologia, Oftalmologia, Otorrinolaringologia (ouvido e nariz), Odontologia, Endocrinologia, Cardiologia, Pneumologia, Mastologia, Gastroenterologia, Hepatologia, Nefrologia, Urologia, Ginecologia e obstetrícia, Ortopedia e traumatologia, Reumatologia, Angiologia e cirurgia vascular, com Coloproctologia depois de Hepatologia. Depois vêm as demais, por região do corpo. Um teste confere essa ordem. |
| Tipografia | O site inteiro usa as fontes do sistema no estilo SF Pro: San Francisco em aparelhos Apple, Segoe UI no Windows, Roboto no Android. A fonte DM Sans, que era baixada, foi removida. |
| Cores | O site inteiro segue a paleta da logo: marinho `#032443`, dourado `#D1A44F`, branco e cinza. Os fundos e superfícies são tons claros do próprio marinho (o azul-bebê saiu) e o dourado é o acento: destaques, item selecionado, local escolhido no mapa e foco. Detalhes em [identidade-visual.md](../identidade-visual.md). |

Mapa, estatísticas, atalhos por tipo de estabelecimento e campanhas continuam na página, como na v1.

## O que ainda falta nas próximas etapas

- Sugestões por nome de médico ou de clínica no campo "o que" dependem de consultar o banco enquanto a pessoa digita. Hoje a busca por nome continua na página de resultados.

## Biblioteca de ícones (segunda revisão)

A direção criativa enviou a imagem com os ícones definitivos. Os 26 ícones foram recortados dessa imagem **sem nenhum redesenho** (só o fundo virou transparência), com `scripts/render/recortar-icones.mjs`, e estão em `src/assets/especialidades`. Aparecem no marinho da logo, num quadrado claro à esquerda do nome, como na referência. Os nomes da grade também seguem a imagem: Otorrinolaringologia (ouvido), Ginecologia e obstetrícia, Ortopedia e traumatologia e Medicina da Família e Comunidade.
