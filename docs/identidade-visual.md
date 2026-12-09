# Identidade visual

> **Em revisão.** A logo oficial (`public/brand/perto-ponto-logo-original.jpg`) substituiu a marca provisória descrita abaixo na abertura animada, no cabeçalho, no rodapé, na tela de carregamento e no painel. As cores e o restante do visual seguem em revisão no redesign. Veja [historico-de-versoes.md](historico-de-versoes.md).

Inteiramente azul, minimalista, com cara de serviço público confiável e não de clínica comercial.

## Marca

- **Símbolo:** um pino de mapa com a cruz da saúde. O braço superior da cruz termina em seta e aponta para o norte (Rondônia, Região Norte). É desenhado com dois caminhos SVG (`src/components/brand/Logo.tsx`).
- **Logotipo:** "perto **ponto**" em DM Sans semibold, minúsculas e espaçamento negativo, com "ponto" no azul de destaque. A linha de apoio é "saúde · norte".
- **Arquivos:** `public/perto-ponto-horizontal.svg`, `-horizontal-negativo.svg`, `-vertical.svg`, `-simbolo.svg` e `favicon.svg`.
- **Área de proteção:** a altura da cruz em volta de todo o conjunto. Não distorcer, não aplicar sombra e não trocar as cores.

## Cores

Definidas como tokens em `src/styles/index.css` (Tailwind v4, `@theme`).

| Token | Hex | Uso |
|---|---|---|
| `navy-900` | `#0A1A33` | Marinho principal: rodapé, símbolo, botões primários |
| `navy-800` | `#0F2547` | Texto principal |
| `navy-600` | `#1D4580` | Links e ícones ativos |
| `navy-400` | `#4A6A96` | Texto secundário (contraste AA sobre branco) |
| `baby-400` | `#A9D2F5` | Azul-bebê principal: seleção, cruz do símbolo |
| `baby-600` | `#4F95D6` | Anel de foco |
| `baby-100` | `#EAF4FD` | Campos de busca e superfícies |
| `baby-50` | `#F5FAFF` | Fundo geral |
| `line` | `#D9E6F3` | Bordas e linhas de grade |
| `danger` | `#B42318` | **Somente** erros de formulário e avisos de emergência (192) |

Não há verde nem laranja na interface. Situações (validado, pendente, desatualizado) usam selos com **texto e ícone**, nunca cor sozinha.

## Tipografia

DM Sans Variable (`@fontsource-variable/dm-sans`), servida pelo próprio site, sem Google Fonts.

- Títulos: semibold com espaçamento levemente negativo.
- Corpo: 15 a 16 px.
- Rótulos de seção: 12 px em caixa alta com espaçamento largo.

## Ícones

- **Interface:** Lucide, com traço de 1,75 a 2.
- **Áreas do corpo:** 24 ícones próprios (`src/components/anatomy/AnatomyIcon.tsx`) numa grade de 48×48, traço de 1,75 com pontas arredondadas e preenchimento suave que se intensifica quando o item está selecionado. A lista: tireoide, face, raio-x, cérebro, coluna e cérebro, ouvido, olho, nariz, dente, coração, estômago, pulmões, fígado, útero, bexiga, osso, pele, mente, criança, rins, articulações, mama, estetoscópio e família. Não há emojis.

## Gráficos do painel

- Série única em `#2F78BE`.
- Escala sequencial de uma única matiz: `#84B9E8 → #4F95D6 → #2F78BE → #1D4580 → #0A1A33`, usada no mapa coroplético e nos vazios assistenciais.
- Marcas finas, grade discreta, dica ao passar o mouse e, em cada gráfico, uma **tabela equivalente** acessível ("Ver tabela").

## Acessibilidade

- Contraste AA no texto, foco visível (anel azul de 2 px) e alvos de toque de pelo menos 40 px.
- Combobox com padrão ARIA (setas, Enter, Esc), diálogos com nome acessível e `role="status"` nas contagens.
- Respeita `prefers-reduced-motion`.
- Layout responsivo, do celular ao desktop.
