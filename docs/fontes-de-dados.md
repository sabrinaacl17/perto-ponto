# Fontes de dados

Regra do projeto: **nenhum município, distrito, coordenada, rota ou tempo de deslocamento é inventado.** Todo dado tem origem registrada (`data_origin` e `source`), e o que é fictício aparece com o selo **Demonstrativo**.

## Oficiais (carga `supabase/seed.sql`)

| Dado | Fonte | Situação na carga atual |
|---|---|---|
| 52 municípios, códigos e nomes | IBGE, API de Localidades (`/api/v1/localidades/estados/11/municipios`) | 52 de 52 |
| Distritos e subdistritos | IBGE, API de Localidades (`/distritos` e `/subdistritos`) | 56 localidades |
| Coordenada dos distritos | OpenStreetMap (Overpass), nós `place` com o **mesmo nome** do distrito IBGE e dentro do município | 25 com coordenada; 31 usam a sede do município e a tela avisa |
| Sede municipal (lat/lng), regiões de saúde e macrorregiões | DATASUS, Base Territorial jun/2026 (`tb_municip`, `tb_regsaud`, `rl_municip_regsaud`) | 7 regiões de saúde |
| População | IBGE, Censo 2022, tabela 4709 (SIDRA), variável 93 | 1.581.196 habitantes |
| Malha municipal (mapa) | IBGE, API de Malhas v3, qualidade intermediária | `public/geo/ro-municipios.geojson` |
| Estabelecimentos | Ministério da Saúde, API de Dados Abertos do CNES (`/cnes/estabelecimentos?codigo_uf=11`) | 6.221 registros brutos: 1.700 importados, 1.340 desabilitados excluídos, 3.181 consultórios isolados excluídos (opção `--consultorios` inclui) |
| Especialidades e áreas de atuação médicas | Resolução CFM nº 2.472/2026 (Portaria CME nº 1/2026), listas A e B | 55 especialidades + 64 áreas de atuação |
| Grade anatômica e necessidades | Curadoria própria (`data/catalog/*.json`), com textos informativos e sinais de alerta | 24 regiões do corpo |

Os estabelecimentos do CNES são publicados com o rótulo "dados públicos, ainda não validados pela equipe". Coordenadas do CNES fora do município declarado são descartadas: o estabelecimento passa a usar a sede municipal e é marcado como aproximado. Na carga atual, 14 coordenadas foram descartadas e 14 estabelecimentos vieram sem coordenada.

O relatório completo da última geração fica em `data/processed/relatorio-dados.json`.

## Demonstrativos (carga `supabase/seed_demo.sql`)

Servem só para demonstrar busca, agenda e painel:

- 63 profissionais (60 publicados e 3 pendentes, para demonstrar a análise) e 14 estabelecimentos, além de campanhas, cupons e anúncios;
- registros com prefixo `DEMO-`, telefones `(69) 00000-xxxx`, e-mails no domínio reservado `.invalid`;
- nomes de estabelecimento com "Demonstrativo/a" e endereço marcado como "não é um local real";
- coordenadas = sede municipal oficial (aproximada).

O painel (**Sistema → Remover dados demonstrativos**) apaga tudo isso com um clique, sem tocar no território nem no CNES.

## Integrações preparadas

| Fonte | Como está | Próximo passo |
|---|---|---|
| IBGE | `npm run data:fetch` baixa localidades, população e malhas | Rodar a cada mudança territorial ou novo censo |
| CNES | `npm run data:cnes` baixa pela API aberta (sem chave, com intervalo entre chamadas) | Agendar a atualização mensal (por exemplo, numa GitHub Action) e comparar alterações antes de publicar |
| DATASUS | Base territorial por FTP: o script confere os arquivos e mostra o endereço | Atualizar quando o DATASUS publicar nova versão |
| CFM | O portal de busca de médicos não oferece API aberta. A equipe confere manualmente e registra método e resultado (`pp_verify_registry` e `pp_verify_credential`). | Integrar se houver convênio ou API oficial. **Não fazer raspagem do portal.** |
| SES-RO | Regiões de saúde e agenda territorial já estruturadas | Receber agendas oficiais por acordo de compartilhamento |

## Atualizar a carga

```powershell
npm run data:fetch
```

```powershell
npm run data:cnes
```

```powershell
npm run data:build
```

Depois, `npm run db:check` e `npm test`. No modo local, a nova carga muda a impressão digital do banco, que é recriado na próxima abertura.
