# Monetização e regras éticas (CFM)

O Perto Ponto pode ter receita sem vender confiança. Regra central: **pagamento nunca altera a validação de um profissional, a ordem dos resultados nem selos de qualidade.**

## Modelo previsto

| Fonte | Como funciona | Estado |
|---|---|---|
| **Perfil gratuito** | Nome, registro, especialidades com RQE, títulos, agenda territorial, contatos e "Como chegar" | Pronto |
| **Perfil ampliado** | Fotos, descrição longa, campanhas e cupons no perfil | Campo `plan` e telas prontos; **sem cobrança** nesta versão (o cadastro só registra o interesse) |
| **Campanhas e cupons** | Ações de prevenção ou descontos de serviços, com período, responsável técnico e regras | Pronto (painel + página inicial) |
| **Anúncios** | Espaços fixos: destaque na página inicial, topo e rodapé da lista de resultados, perfil. Sempre com o selo **Publicidade**. | Pronto (painel + exibição + contagem anônima de impressões e cliques) |
| **Oportunidades** | Divulgação de vagas e editais para profissionais | Roadmap |
| **Inteligência territorial para gestores** | Relatórios de vazios assistenciais para secretarias e consórcios | Indicadores prontos no painel; oferta comercial no roadmap |

Nenhum meio de pagamento está integrado. Quando houver cobrança, usar um provedor brasileiro com Pix/boleto e **manter o pagamento fora da tabela `professionals`**, para que não exista caminho técnico entre pagar e ser validado.

## Como o sistema garante as regras

| Regra | Onde |
|---|---|
| A ordem dos resultados é só por proximidade (local primeiro, depois a distância em linha reta) e, empatado, pelo nome | `rankByProximity` em `src/domain/search.ts`. O plano não entra no cálculo. |
| A publicação exige situação "validado", definida só pela equipe após conferência | `pp_set_professional_status`, `pp_review_request` |
| O anúncio fica fora da lista de resultados, num bloco próprio com "Publicidade" e o aviso "Anúncios não alteram a ordem dos resultados nem a validação" | `AdSlot` |
| Links patrocinados com `rel="sponsored"` | `AdSlot` |
| Responsável técnico (nome + CRM/RQE) em campanhas e anúncios | campo `responsible_note` |
| Não há "melhor médico", nota, ranking nem avaliação de pacientes | Decisão de produto |

## Resolução CFM nº 2.336/2023 (publicidade médica): pontos aplicados

- O médico pode divulgar sua atuação, endereços, contatos e serviços. O Perto Ponto mostra essas informações de forma padronizada.
- A especialidade só pode ser anunciada com RQE: a especialidade só aparece ao público **com o RQE conferido**, e **no máximo 2 especialidades** por médico, regra aplicada no banco.
- Pós-graduação *lato sensu* aparece numa seção separada de títulos com a expressão **"NÃO ESPECIALISTA"**, como pede a resolução. Mestrado e doutorado aparecem como títulos acadêmicos, nunca como especialidade.
- Sem promessa de resultado, sensacionalismo, "antes e depois" ou garantia de cura. A curadoria das campanhas é da equipe, e o painel lembra essas regras antes de ativar uma peça.
- Médicos sem RQE validado aparecem como "Atendimento médico geral", e o perfil informa quantas especialidades aguardam a conferência do RQE.

Outras profissões seguem os códigos de ética dos seus conselhos (CRP, CRO, CREFITO, COREN, CRN, CRFa...). O formulário pede o conselho e o registro de cada profissional.

> Este documento descreve como o produto foi desenhado para respeitar as normas. Ele não substitui parecer jurídico nem consulta ao CRM-RO.
