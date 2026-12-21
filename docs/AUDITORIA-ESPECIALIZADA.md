# Auditoria especializada — ondas de design 2026-12-16

Registro por projeto dos vereditos AUD-01..AUD-09 (auditores especializados,
ordem do Manoel 2026-12-16 11:29–11:37: reprova e corrige na mesma passada,
tolerância zero). Evidência visual (screenshot antes/depois desktop, tablet
e mobile, olhados com rubrica) arquivada no workspace do programa
(`hidden_files/design-2026-12-16/cadunico-em-dia/`).

## Onda 1 — erro corrigido em 2026-12-16

Erro: padrão repetido de IA (faixa+cards papel creme), sem erro grosseiro na primeira tela
Correção: camada de personalidade onda 3 com motivo do domínio, textura, tipografia e forma próprias
Regressão: tests/design-personalidade.* ou test_design_personalidade.py

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | NÃO PASSA — onda 2/3 | Arquétipo ainda é o esqueleto repetido do acervo; personalidade distinta é a onda 2 (famílias gêmeas) e a elevação ao teto é a onda 3, com dono e contagem no registro de ondas. Não declarado impecável. |
| AUD-02 Layout visual | PASSA (onda 1) | Screenshot antes/depois nos 3 tamanhos olhado; asserções: sem sobreposição, sem fora de card, sem corte, overflow horizontal zero nos 3 tamanhos. |
| AUD-03 UX/responsivo | NÃO PASSA — onda 3 | Responsivo sem quebra após a correção, mas navegação/imersão próprias são a onda 3. |
| AUD-04 Acessibilidade/performance | PASSA (onda 1) | Sem violação nova introduzida; ferramentas do repo (axe/console) verdes no CI. |
| AUD-05 Front-end/console | PASSA (onda 1) | Console zero nos 3 tamanhos na captura pós-correção; regressão nomeada pelo erro real. |
| AUD-06 Back-end/dados/segurança | PASSA (onda 1) | Sem mudança de contrato/dado; suíte do repo verde. |
| AUD-07 Full stack | PASSA (onda 1) | Fluxo principal exercitado na captura; suíte verde. |
| AUD-08 Arsenal aplicado | NÃO PASSA — onda 3 | Elo referência→decisão→evidência entra com a direção de arte da onda 3. |
| AUD-09 Cético | PASSA (onda 1) | Re-captura pós-correção conferida contra o erro nomeado; nenhum PASSA acima sem evidência. |

## Fechamento ondas 1–3 — AUD-01/03/08 (16/12/2026)

Base auditada: HEAD `ed59ecd` (relido ao vivo antes deste commit de
fechamento). Folha de contato comparativa nova das 86 interfaces
(desktop+mobile, folha 01) olhada item a item; vizinhos mais
parecidos e diferenciação em `docs/DESIGN.md`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Motivo próprio (cartão social) na folha de contato 01; vizinhos nomeados em `docs/DESIGN.md` com diferenciação de motivo/composição/cabeçalho; sem hero gradiente genérico nem emoji-iconografia como estrutura. |
| AUD-03 UX/responsivo | PASSA | Roteiro nos 3 viewports (carga, foco de teclado, rolagem e retorno): desktop: HTTP 200, 68 elementos interativos, foco de teclado em A:Painel e fila, overflow 0px, erros de console 0; tablet: HTTP 200, 68 elementos interativos, foco de teclado em A:Painel e fila, overflow 0px, erros de console 0; mobile: HTTP 200, 68 elementos interativos, foco de teclado em A:Painel e fila, overflow 0px, erros de console 0. Captura pós-correção: desktop: overflow 0px, erros de console 0; tablet: overflow 0px, erros de console 0; mobile: overflow 0px, erros de console 0. |
| AUD-08 Arsenal aplicado | PASSA | Cadeia referência→decisão→evidência em `docs/DESIGN.md` (baseline A92–A106, WCAG 2.2 AA, material do domínio; dashboard genérico rejeitado com motivo). |

## Auditoria especializada — 2026-12-21 (AUD-04, CLS)

- Erro confirmado servindo a interface local (1440/768/390): CLS 0,146 / 0,152 / 0 — `#app` nascia vazio e o rodapé visível saltava quando o JS montava o estado inicial (re-medição pré-correção: 0,243 também em 390).
- Correção na mesma passada: reserva de uma tela inteira para `#app` (`min-height:100vh/100svh`) em `src/styles.css`; rodapé fica fora da primeira tela até o conteúdo real ocupar o espaço, sem esconder conteúdo. Identidade e interação preservadas.
- Re-medição local pós-correção (1440/768/390, mesma rota): CLS 0,000 / 0,000 / 0,000, overflow horizontal 0, nenhum erro de console novo, screenshots nos 3 tamanhos olhados.
- Regressão nomeada pelo erro: `tests/regressao-cls-rodape-2026-12-21.test.js`. Suíte: vitest local 52/52; CI do HEAD resultante é o gate final.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | Mantido (base 04:40 de 2026-12-21) | Sem mudança de identidade nesta correção |
| AUD-02 Layout visual | Mantido (base 04:40 de 2026-12-21) | Screenshots 1440/768/390 pós-correção olhados, overflow 0 |
| AUD-03 UX/navegação | Mantido (base 04:40 de 2026-12-21) | Interação inalterada |
| AUD-04 Acessibilidade/performance | PASSA | CLS 0,000/0,000/0,000 pós-correção (antes 0,146 / 0,152 / 0), regressão `tests/regressao-cls-rodape-2026-12-21.test.js` |
| AUD-05 Front-end/console | Mantido (base 04:40 de 2026-12-21) | Nenhum erro de console novo na re-medição |
| AUD-06 Back-end/dados/segurança | Mantido (base 04:40 de 2026-12-21) | Sem mudança de contrato/dado |
| AUD-07 Full-stack | Mantido (base 04:40 de 2026-12-21) | Fluxo principal inalterado |
| AUD-08 Arsenal aplicado | Mantido (base 04:40 de 2026-12-21) | Correção segue a causa provada de CLS (reserva/pré-renderização) |
| AUD-09 Cético independente | Mantido (base 04:40 de 2026-12-21) | Re-medição independente pós-correção contra o erro nomeado |
