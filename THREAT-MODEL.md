# Threat model — CadÚnico em Dia

## 1. O que é / superfície

Demo SaaS estática (Vite + JS puro) para CRAS/prefeituras/ONGs organizarem prazo de revisão do CadÚnico, biometria, documentos, roteiro e lembretes. Sem servidor, sem conta real, sem API nesta versão; estado em `localStorage`. Superfícies: página pública (Pages), importação de JSON colado pelo usuário, exportações (CSV/Markdown/ICS/JSON) e a cadeia de suprimentos (npm + GitHub Actions).

## 2. Ativos e minimização (LGPD)

O ativo sensível seria a lista de famílias atendidas — por isso o desenho **não coleta** CPF, NIS, nome completo, telefone, endereço nem renda. Só apelido/código, contagens, datas e situações. `normalizarFamilia` recusa apelido/local com padrão de CPF, 11+ dígitos ou e-mail; importação revalida; exportação descarta campos desconhecidos. Risco residual: o operador pode escrever nome completo no apelido — mitigado por aviso na UI, rodapé e relatório; não há como impedir texto livre sem coletar mais dado.

## 3. Ameaças e controles

- **XSS via apelido/importação:** UI só com `textContent`/`createElement` (sem `innerHTML` com dado), CSP via meta sem `unsafe-inline`, frame-buster (Pages não permite header; `frame-ancestors` fora da meta — A39), Semgrep + CodeQL security-extended no CI.
- **Injeção em exportação:** CSV com escape de aspas e prefixo anti-fórmula (`= + - @`); ICS com escape de `; , \` e quebras; Markdown só com texto normalizado.
- **Dado inconsistente/hostil:** funções puras totais (null/lixo → padrão ou recusa), fuzzing de 2000 iterações no CI, limites de tamanho/contagem (500 famílias, contagens ≤ 30).
- **Segredo vazado:** Gitleaks (histórico completo, trava A51) + TruffleHog verified/unknown + secret scanning com push protection + pre-commit. Nenhum segredo no repo; canário nunca é credencial.
- **Cadeia de suprimentos:** Actions pinadas por SHA + `actions.lock` (workflows **e** dependencies), Dependabot com cooldown de 7 dias, `npm audit --audit-level=high`, Trivy, Socket Firewall, dependency review, SBOM CycloneDX, zizmor, Scorecard.
- **Site ao vivo:** ZAP DAST semanal (falha em HIGH), uptime horário com issue de alerta, console silencioso verificado com Chromium real (A39).
- **Regra errada virando "oficial":** regra embarcada versionada com fonte-data, âncora explícita e aviso de confirmar no CRAS em UI, README e relatórios. O app nunca afirma calendário oficial além dos dois fatos da dor.
- **Canary token (A49):** geração tentada em 15/12/2026 pela rota web do canarytokens.org (POST /generate, tipo web) e pela rota alternativa canarytokens.com — as duas travaram na aprovação/retorno do ambiente, sem entregar token. Ressalva registrada; plantar na próxima passada em que a rota responder (URL tipo web no README + THREAT-MODEL, nunca credencial, nunca acessada por nós). A trava `canary-trava.yml` falha se este registro sumir.

## 4. Cobertura por catálogo (A57–A64)

- **A57 catálogo de ameaças:** superfície mapeada acima; categorias sem superfície (auth, banco/RLS, API, upload, pagamento, LLM/agente, firmware) são N/A por inexistência, não por improbabilidade.
- **A58 ASVS:** nível alvo L1 para demo estática sem autenticação; controles de validação, codificação de saída e configuração verificados por teste/fuzz/SAST.
- **A59 LLM/agente:** N/A — nenhum modelo, prompt ou ferramenta de agente no produto.
- **A60 KEV/ameaça nova:** Dependabot + auditoria bloqueante + varredura diária do programa; dependência com HIGH/CRITICAL reprova o CI.
- **A61 SLSA/proveniência:** SBOM CycloneDX por build de CI; Actions pinadas por SHA com lockfile verificado; sem artefato de release binário (N/A reprodutibilidade de binário).
- **A62 superfícies:** web pública, importação local, exportações e CI cobertas; mobile/desktop nativo e IoT inexistentes.
- **A63 humano:** operador é o risco residual (apelido identificável, arquivo exportado compartilhado) — avisos na UI e minimização por código; nenhum dado sensível é pedido.
- **A64 resposta exercitada:** plano em `docs/INCIDENT-RESPONSE.md`; teste adversário registrado em `docs/TESTE-ADVERSARIO.md`.

## 5. Limites honestos

Sem servidor não há como revogar acesso, sincronizar fila entre aparelhos nem provar quem alterou o quê — evolução multi-tenant documentada exige autenticação, autorização por CRAS, trilha de auditoria e a mesma minimização. Prazo calculado é organização, não garantia de benefício.
