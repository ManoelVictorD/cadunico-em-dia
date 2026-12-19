# CadÚnico em Dia

> O prazo de revisão do Cadastro Único e a biometria, **antes** do bloqueio do benefício — para CRAS, prefeituras e ONGs.

**Demo:** https://manoelvictord.github.io/cadunico-em-dia/

## Captura de tela

![Captura de tela da interface do projeto](tests/visual-baselines/desktop.png)

## A dor

A biometria vira obrigatória no CadÚnico em **01/01/2027** e a revisão cadastral tem **prazo por grupo** (07/01/2027 para quem atualizou em maio/2024) — mas a família costuma descobrir só quando o benefício bloqueia. Quem atende (CRAS, prefeitura, ONG) precisa saber, família a família: qual é o grupo, qual é o prazo exato, quais documentos levar, qual é o roteiro presencial e quando lembrar — sem montar uma planilha com CPF e telefone de todo mundo.

## O que faz

- **Grupo e prazo exato** a partir da data da última atualização, pela **regra embarcada versionada e editável** (v2026-12-13.1, fonte-data 13/12/2026), ancorada no fato conhecido: maio/2024 → 07/01/2027. Quando o calendário oficial local sair, ajusta-se a regra na tela "Regras e fontes" — o app não inventa regra oficial.
- **Biometria**: situação registrada (feita/pendente/não sabe) contra a obrigatoriedade de 01/01/2027.
- **Documentos por composição**: lista gerada de adultos/crianças/adolescentes/idosos/escola/PcD, com conferência item a item.
- **Roteiro presencial** passo a passo para o CRAS, exportável em Markdown.
- **Lembretes antes do bloqueio** (90/60/30/7/1 dias + biometria), exportáveis em `.ics` para a agenda; fila em CSV e relatório em Markdown.
- **Fila por urgência** para a equipe: vencidas e urgentes primeiro.

## LGPD — minimização declarada

Só apelido/código da família, contagens da composição, data da última atualização, situação da biometria e canal de lembrete preferido (**sem** o contato). Apelido com CPF, NIS, telefone ou e-mail é **recusado pelo código**. Tudo fica no aparelho (`localStorage`); nada é enviado a servidor. Exportações levam só isso. O que não é coletado não vaza.

## Como rodar

```bash
npm ci
npm run dev      # desenvolvimento
npm test         # Vitest
npm run build    # build do Pages (dist/)
npm run fuzz     # fuzzing das funções puras
```

Requer Node ≥ 24.24.0 (patch de segurança vigente).

## Fontes e limites honestos

- Análise de mercado de 13/12/2026: biometria obrigatória no CadÚnico em 01/01/2027; revisão cadastral com prazo por grupo — 07/01/2027 para quem atualizou em maio/2024.
- Todo o resto é regra embarcada editável (ciclo de 32 meses + dia 7), ancorada nesse exemplo. **Não é regra oficial** nem canal oficial do Cadastro Único: confirme calendário e documentos no CRAS do município.
- Não consulta base oficial, não agenda atendimento, não coleta biometria e não garante benefício.
- Demo SaaS local: contas multi-tenant/servidor são evolução documentada em `docs/architecture.md`; esta versão roda 100% no aparelho, sem custo.

## Segurança

Baseline completa aplicada (ver `THREAT-MODEL.md`): CI com lint/testes/build, fuzzing, auditoria de dependências, Gitleaks + TruffleHog, Trivy, Semgrep + CodeQL (security-extended), dependency review, SBOM CycloneDX, actions.lock, zizmor, Socket Firewall, console silencioso (A39), ZAP DAST semanal, Scorecard, uptime e trava do canário.

Matriz de testes por camada: [`docs/MATRIZ-TESTES.md`](docs/MATRIZ-TESTES.md).

## Próximos passos / Roadmap

- Calendário oficial por município importável (regra editável já suporta o ajuste manual).
- Versão multi-tenant para prefeituras (contas por CRAS, fila compartilhada) mantendo a minimização: sem CPF/NIS no banco.
- Lembrete por canal com consentimento registrado, sem guardar contato em texto puro.

## Licença

MIT — ver `LICENSE`.

## Canary token (A49)

Tripwire de deteccao plantado neste repositorio (URL unica no README e no
THREAT-MODEL). Nunca acessar para testar — acessar dispara o alarme.

https://canarytokens.com/images/4uk9z8oykgodr9slmjvxaqe6u/contact.php

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
