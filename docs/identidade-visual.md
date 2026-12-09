# Identidade visual

O site inteiro segue a paleta da logo oficial: marinho, dourado, branco e o cinza do traço divisor. A identidade provisória da v1 (pino com cruz, tudo em azul-bebê) continua guardada na tag `v1-primeira-versao`. Veja [historico-de-versoes.md](historico-de-versoes.md).

## Marca

- **Logo oficial:** `public/brand/perto-ponto-logo-original.jpg`, usada exatamente como foi entregue (sem alterar símbolo, cores, tipografia, proporções ou composição). Aparece na abertura animada, no cabeçalho, no rodapé, na tela de carregamento e no painel.
- O componente `src/components/brand/Logo.tsx` só enquadra o arquivo original (recorte da área útil), sem redesenhá-lo.

## Cores

Medidas no próprio arquivo da logo e definidas como tokens em `src/styles/index.css` (Tailwind v4, `@theme`).

| Token | Hex | Uso |
|---|---|---|
| `navy-900` | `#032443` | Marinho da logo: botões principais, ícones, títulos |
| `navy-800` | `#0A2D50` | Texto principal |
| `navy-600` | `#23486F` | Links e ícones ativos |
| `navy-400` | `#52698A` | Texto secundário (contraste AA sobre branco) |
| `baby-50` a `baby-500` | `#F7F9FB` a `#8799B0` | Tons claros do próprio marinho da logo: fundos, campos, superfícies e bordas |
| `gold-500` | `#D1A44F` | Dourado da logo: acento da marca (destaques e item selecionado) |
| `gold-600` | `#9A7429` | Dourado escuro: texto pequeno em dourado e anel de foco (contraste AA) |
| `gold-50` a `gold-300` | `#FCF8EF` a `#E2C385` | Fundos e bordas dos itens selecionados |
| `gray-logo` | `#8F8F8F` | Cinza do traço divisor da logo |
| `line` | `#DFE5EC` | Bordas e linhas de grade |
| `danger` | `#B42318` | **Somente** erros de formulário e avisos de emergência (192) |

O vermelho também marca os pontos do corpo interativo (como na referência aprovada). Fora dos mapas, não há verde nem laranja na interface. Situações (validado, pendente, desatualizado) usam selos com **texto e ícone**, nunca cor sozinha.

## Tipografia

Fontes do sistema no estilo SF Pro: San Francisco em aparelhos Apple, Segoe UI no Windows, Roboto no Android. Nenhuma fonte é baixada ou distribuída.

- Títulos: semibold com espaçamento levemente negativo.
- Corpo: 15 a 16 px.
- Rótulos de seção: 12 px em caixa alta com espaçamento largo.

## Ícones

- **Interface:** Lucide, com traço de 1,75 a 2.
- **Especialidades:** os 26 ícones da referência aprovada pela direção criativa (09/12/2026), recortados da imagem enviada sem nenhum redesenho, em `src/assets/especialidades`. Cada arquivo guarda só a forma; a cor vem do texto, por isso os ícones aparecem no marinho da logo. Não há emojis.

## Explorador do corpo

O corpo 3D é a imagem da referência aprovada, sem alterações (licença de uso a confirmar antes da publicação). Os órgãos dos cartões são renderizações 3D próprias, com o coração em vermelho. Detalhes em [redesign/04-explorador-do-corpo.md](redesign/04-explorador-do-corpo.md).

## Mapas e gráficos

- **Mapas (pedido da direção criativa):** todos os municípios em verde (`#009C3B`), com divisas brancas; o município escolhido fica em amarelo (`#FFDF00`), com contorno verde-escuro (`#0B5E2E`) e o nome escrito sobre ele. Vale para o mapa da página inicial, a prévia do mapa, o mapa da busca e o mapa interativo. A opção "Regiões de saúde" usa 7 tons de verde. Cores em `src/components/map/colors.ts`.
- Estabelecimentos no mapa: tons do marinho e do dourado da logo, por tipo; a sua localização aparece em dourado.
- Gráficos do painel: série única no marinho; escala sequencial `#C7D0DC → #95A5B9 → #52698A → #23486F → #032443`.
- Marcas finas, grade discreta, dica ao passar o mouse e, em cada gráfico, uma **tabela equivalente** acessível ("Ver tabela").

## Acessibilidade

- Contraste AA no texto, foco visível (anel dourado escuro de 2 px) e alvos de toque de pelo menos 40 px.
- Combobox com padrão ARIA (setas, Enter, Esc), diálogos com nome acessível e `role="status"` nas contagens.
- Respeita `prefers-reduced-motion`.
- Layout responsivo, do celular ao desktop.
