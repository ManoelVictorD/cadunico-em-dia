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
| 7 | Acessibilidade | Labels ligados, foco visível, contraste alto, navegação por hash com aria-label; auditoria automatizada completa = GAP nomeado (dono Pôti, prazo 2026-12-21, re-verificação na auditoria seguinte — regra 23) |
| 8 | Visual | Identidade própria conferida no render; snapshot visual automatizado = GAP nomeado (dono Pôti, prazo 2026-12-21, re-verificação na auditoria seguinte) |
| 9 | Performance | Bundle estático pequeno, sem fonte externa; orçamento formal = GAP nomeado (dono Pôti, prazo 2026-12-21, re-verificação na auditoria seguinte) |
| 10 | Carga/estresse/soak/spike | N/A — sem servidor; limite local de 500 famílias testado por validação |
| 11 | Segurança SAST | Semgrep ERROR + CodeQL security-extended no CI, SARIF enviado |
| 12 | Segurança DAST | ZAP baseline semanal contra o Pages, falha em HIGH |
| 13 | IAST | N/A — sem servidor/instrumentação; compensado por SAST+DAST+fuzz |
| 14 | SCA/dependências | npm audit high + Trivy + Dependabot (cooldown) + Socket Firewall + dependency review |
| 15 | Secret scanning | Gitleaks histórico completo (trava A51) + TruffleHog verified/unknown + push protection |
| 16 | Fuzz | scripts/fuzz.mjs, 2000 iterações seed fixo, no CI |
| 17 | Pentest | Teste adversário registrado em docs/TESTE-ADVERSARIO.md; pentest externo = GAP nomeado (dono Pôti, prazo 2026-12-21, re-verificação na auditoria seguinte; sem superfície autenticada) |
| 18 | Mutação | GAP nomeado — sem ferramenta de mutação nesta passada (dono Pôti, prazo 2026-12-21, re-verificação na auditoria seguinte) |
| 19 | Property-based | Fuzz com invariantes (minimização, sem crash) cobre o papel nesta passada |
| 20 | Snapshot | GAP nomeado (dono Pôti, prazo 2026-12-21, re-verificação na auditoria seguinte) — saídas CSV/MD/ICS conferidas por asserção de conteúdo |
| 21 | Compatibilidade/responsivo | CSS responsivo + viewport; matriz de navegadores = GAP nomeado (dono Pôti, prazo 2026-12-21, re-verificação na auditoria seguinte) |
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
| 32 | Usabilidade | Linguagem simples, avisos de minimização; teste com usuário real = GAP nomeado (dono Pôti, prazo 2026-12-21, re-verificação na auditoria seguinte) |
| 33 | LGPD | Minimização imposta por código e testada (CPF/NIS/e-mail recusados) |
| 34 | Firmware/HIL | N/A — sem hardware/embarcado |
| 35 | Console silencioso A39 | console-check falha com qualquer mensagem |
| 36 | Cadeia de suprimentos | Actions por SHA + actions.lock verificado + zizmor + SBOM CycloneDX + Scorecard |
| 37 | Canário A49 | Trava canary-trava.yml; geração travada com ressalva registrada (README/THREAT-MODEL) |
| 38 | Regras de negócio | Regra versionada/editável com fonte-data; edição inválida cai no padrão (teste) |
| 39 | Datas/fuso | Datas ISO em UTC, clamp de fim de mês testado |
| 40 | Impressão | CSS @media print para roteiro/fila |
