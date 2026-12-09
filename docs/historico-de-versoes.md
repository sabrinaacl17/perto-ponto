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
| — | 4. Aprovação da introdução | **Aguardando** | — |
| — | 5 a 13. Página inicial, especialidades, ícones, explorador do corpo, orientações, demais páginas e testes | Não iniciadas | Só depois da aprovação |

Nesta fase as páginas do site não mudaram e continuam iguais à v1. Fora da pasta `src/intro/`, as únicas alterações foram registrar a rota `/intro` em `src/App.tsx` e baixar o contorno do estado em `npm run data:fetch`.
