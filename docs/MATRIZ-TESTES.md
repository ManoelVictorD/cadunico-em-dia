# Matriz de testes — CadÚnico em Dia (A65)

40 camadas: evidência, N/A por superfície inexistente ou GAP nomeado com dono/prazo. Nada de cobertura absoluta declarada.

| # | Camada | Evidência / N/A / GAP |
|---|---|---|
| 1 | Unidade | Vitest em tests/cadunico.test.js (grupo/prazo, documentos, lembretes, minimização, exportações) |
| 2 | Componente | UI exercitada no console-check (formulário, fila, roteiro, regras) com Chromium real |
| 3 | Integração | Importação/exportação JSON ida e volta + CSV/Markdown/ICS gerados do mesmo estado (testes) |
| 4 | Contrato/API | N/A — sem API/servidor nesta demo; contrato interno é o JSON versionado validado na importação |
| 5 | Sistema | Build Vite + preview servido e aberto no console-check |
| 6 | E2E/UI | console-check: adicionar família, conferir fila/roteiro/regras, 0 mensagens |
| 7 | Acessibilidade | Labels ligados, foco visível, contraste alto, navegação por hash com aria-label; axe-core WCAG no job de QA visual do CI (scripts/visual-qa-check.mjs, 3 viewports, violação critical/serious reprova) e bloco de cores forçadas com gate em tests/esp16-esp20.test.js (ESP-14, 23/12/2026) |
| 8 | Visual | Baselines versionadas desktop/tablet/mobile em tests/visual-baselines/ comparadas no job de QA visual do CI (scripts/visual-qa-check.mjs) (ESP-14, 23/12/2026) |
| 9 | Performance | Orçamento formal executando no CI: scripts/performance-budget.mjs com budget de bytes e load em scripts/performance-budget.json (medido na elevação onda 11) (ESP-14, 23/12/2026) |
| 10 | Carga/estresse/soak/spike | N/A — sem servidor; limite local de 500 famílias testado por validação |
| 11 | Segurança SAST | Semgrep ERROR + CodeQL security-extended no CI, SARIF enviado |
| 12 | Segurança DAST | ZAP baseline semanal contra o Pages, falha em HIGH |
| 13 | IAST | N/A — sem servidor/instrumentação; compensado por SAST+DAST+fuzz |
| 14 | SCA/dependências | npm audit high + Trivy + Dependabot (cooldown) + Socket Firewall + dependency review |
| 15 | Secret scanning | Gitleaks histórico completo (trava A51) + TruffleHog verified/unknown + push protection |
| 16 | Fuzz | scripts/fuzz.mjs, 2000 iterações seed fixo, no CI |
| 17 | Pentest | Pentest interno dedicado executando no CI: sondas de entrada hostil em tests/esp14-fechamento.test.js (dado proibido, importação hostil e injeção de fórmula recusados), roteiro em docs/TESTE-ADVERSARIO.md e ZAP baseline semanal; sem superfície autenticada (ESP-14, 23/12/2026) |
| 18 | Mutação | Mutação dirigida com break 100% executando em mutacao.yml (npm run test:mutation, 3 mutantes nomeados mortos, elevação onda 11) (ESP-14, 23/12/2026) |
| 19 | Property-based | Fuzz com invariantes (minimização, sem crash) cobre o papel nesta passada |
| 20 | Snapshot | Snapshot determinístico das saídas CSV, Markdown e ICS em tests/esp14-fechamento.test.js, linha a linha, rodando no CI (ESP-14, 23/12/2026) |
| 21 | Compatibilidade/responsivo | Viewport, breakpoint móvel, impressão e reduced-motion conferidos em tests/esp14-fechamento.test.js e render nos 3 viewports do QA visual do CI (ESP-14, 23/12/2026) |
| 22 | Offline/PWA | Service worker só shell/assets; manifest instalável |
| 23 | Migração/dados | JSON versionado (versao:1) com validação; sem banco |
| 24 | Backup/restore | Exportar/importar estado JSON validado |
| 25 | Caos | N/A — sem dependência externa em runtime |
| 26 | Observabilidade | Uptime horário + issue de alerta; sem telemetria de usuário (minimização) |
| 27 | Aceitação | Critérios da dor: âncora maio/2024→07/01/2027 e biometria 01/01/2027 em teste |
| 28 | Regressão | Suíte Vitest + fuzz + console-check a cada push |
| 29 | Smoke | Uptime confere 200 + bundle + CSP no site ao vivo |
| 30 | Exploratório | Teste adversário manual registrado |
| 31 | i18n | pt-BR único por desenho (público CRAS/famílias); datas pt-BR testadas |
| 32 | Usabilidade | Jornada completa de tarefa em tests/esp14-fechamento.test.js: da família cadastrada ao roteiro presencial em linguagem simples, com exportar e importar de volta (ESP-14, 23/12/2026) |
| 33 | LGPD | Minimização imposta por código e testada (CPF/NIS/e-mail recusados) |
| 34 | Firmware/HIL | N/A — sem hardware/embarcado |
| 35 | Console silencioso A39 | console-check falha com qualquer mensagem |
| 36 | Cadeia de suprimentos | Actions por SHA + actions.lock verificado + zizmor + SBOM CycloneDX + Scorecard |
| 37 | Canário A49 | Trava canary-trava.yml; geração travada com ressalva registrada (README/THREAT-MODEL) |
| 38 | Regras de negócio | Regra versionada/editável com fonte-data; edição inválida cai no padrão (teste) |
| 39 | Datas/fuso | Datas ISO em UTC, clamp de fim de mês testado |
| 40 | Impressão | CSS @media print para roteiro/fila |

## Elevação onda 11 — piso v2.28, só não-visuais (16/12/2026, pausa de design 10:26)

Ferramenta real, nunca menção (A81/F70); threshold/budget = ratchet medido
(nunca abaixo do já alcançado); meta de subida: coverage linhas/funções ≥ 90,
branches ≥ 85; mutação ampliar a lista de mutantes dirigidos; budget apertar
a margem a cada passada. Axe/visual-regression/monolito de interface
**aguardam a pausa de design** (nenhuma mudança visual nesta onda).

- **Coverage com threshold bloqueante (A82)**: linhas 100.00 / funções 100.00 / branches 81.42 / statements 97.08 → threshold 100/100/81/97 (ratchet re-medido na retomada da onda 11, 16/12/2026, sobre o HEAD da frente de design 34daca4). Comando no CI de
  push: `npm run test:coverage` (Vitest v8) ou `coverage run -m pytest` +
  `coverage report` (Python, `fail_under` no `pyproject.toml`).
- **Mutação dirigida com break 100% (A83)**: 3 mutantes nomeados nos módulos
  críticos mortos pela suíte alvo; workflow agendado semanal + manual
  `.github/workflows/mutacao.yml` (actions por SHA + `actions.lock`),
  comando `npm run test:mutation` / `python3 scripts/mutation_check.py`.
  Score dirigido medido na elevação: 3/3 mortos (100%, break 100; 2 mutantes vivos iniciais viraram teste de trava anti-dado-pessoal/data e troca de mutante equivalente).
- **Performance budget (A86)**: 34365 bytes / load 2590ms medidos → budget 40543 bytes / 5590ms. Ferramenta
  `scripts/performance-budget.mjs` (Chrome headless sobre a UI servida
  localmente) + `scripts/performance-budget.json`; job
  `performance-budget` no CI reprova estouro de bytes ou de load.
- **Frescor de dados (A87)**: regras embarcadas com `fonteData=2026-12-13`, teto de 180 dias travado no guarda.
- **innerHTML seguro + monolito em src (A88/A89)**: guarda executável na
  suíte (`elevacao-guard`) reprova `innerHTML`/`outerHTML`/`document.write`/
  `dangerouslySetInnerHTML` e arquivo de código em `src` acima de 800 linhas.
  Nenhuma ocorrência dinâmica existia; a guarda trava a regressão.
- **Snapshot local (A90)**: elevação feita a partir do tarball/API do HEAD
  remoto da hora (parent do push = HEAD confirmado); snapshot velho nunca
  editado.

GAPs abertos nesta data: nenhum (resolução ESP-14 2026-12-23; ver seção abaixo).

## Resolução ESP-14, 2026-12-23 (frente B)

Linhas GAP fechadas nesta passada: 8 (linhas 7, 8, 9, 17, 18, 20, 21
e 32; snapshot, usabilidade, pentest interno e compatibilidade com
teste novo em tests/esp14-fechamento.test.js rodando no CI, e
acessibilidade, visual, performance e mutação com evidência real já
executando citada na linha). Nenhuma linha virou evidência sem teste
executando ou artefato/job citado. Nesta passada entraram ainda o
bloco de cores forçadas e o gate tests/esp16-esp20.test.js.
