# Segurança — CadÚnico em Dia

## Como reportar uma vulnerabilidade

Use o **reporte privado de vulnerabilidades** do GitHub (aba *Security* → *Report a vulnerability*). Se não conseguir, escreva para **victorduarterabelo@gmail.com** com o assunto `[segurança] cadunico-em-dia`. Não abra issue pública com detalhe explorável. Prazo de primeira resposta: até 72 horas; correção de falha crítica em até 24 horas após a confirmação.

## O que o projeto faz com dados

Nada sai do aparelho. O cadastro local guarda só apelido/código da família, contagens da composição, data da última atualização, situação da biometria e canal de lembrete preferido (sem o contato) — minimização LGPD declarada e imposta pelo código (apelido com CPF/NIS/telefone/e-mail é recusado). Sem servidor, sem conta, sem analytics, sem fonte externa. O service worker cacheia só o shell e assets públicos versionados.

## Controles

CI bloqueante (lint, testes, build, fuzzing, `npm audit --audit-level=high`, Gitleaks com trava A51, TruffleHog verified/unknown, Trivy CRITICAL/HIGH, Semgrep ERROR + SARIF, CodeQL security-extended, dependency review, SBOM, actions.lock, zizmor, Socket Firewall, console silencioso A39, trava do canário A49), Dependabot com cooldown, secret scanning + push protection, branch protection por status checks, ZAP DAST semanal contra o site ao vivo, OSSF Scorecard e monitoramento de uptime. Detalhe e limites em `THREAT-MODEL.md`; resposta a incidente em `docs/INCIDENT-RESPONSE.md`.
