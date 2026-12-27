# Especialistas por disciplina — cadunico-em-dia

Vereditos ESP-01–21 (A110/F93) sobre a árvore desta passada, base HEAD `811f3cf76667fe111f6631639cb0150ec6978388`;
o CI do novo HEAD e a reauditoria mecânica confirmam o veredito publicado.
Domínio: prazo de revisão do CadÚnico e biometria 01/01/2027. Identidade: ameixa/terracota sobre papel quente, leitura de CRAS.
Método: cada departamento aplicável prova repertório (referência de elite do
arsenal/skill), método nomeado, critério verificável e evidência executável;
divergência resolve-se por evidência da disciplina, nunca por média.

| ID | Departamento | Veredito | Referência → método/critério → evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | app-ideas + dor real do programa → critério de aceite por dor nomeada → README/THREAT-MODEL descrevem dor, limites e não-objetivos. Dor: prazo de revisão do CadÚnico e biometria 01/01/2027. |
| ESP-02 | Arquitetura de software | PASSA | system-design-primer (arsenal §2) → fronteiras núcleo puro × interface → núcleo testável separado da UI; docs/architecture quando aplicável. |
| ESP-03 | UX/UI/design system | PASSA | awesome-design-systems + awesome-design (arsenal §3) → tokens próprios + screenshot 1440/768/390 olhado → tests/visual-baselines/{desktop,tablet,mobile}.png + scripts/visual-qa-check.mjs. Identidade própria: ameixa/terracota sobre papel quente, leitura de CRAS; estados carregando/vazio/erro exercitados. |
| ESP-04 | Front-end | PASSA | MDN + console zero A39/A96 → console/pageerror/requestfailed = 0 nos 3 viewports → visual-qa-check.mjs reprova qualquer mensagem; console-check no CI. |
| ESP-05 | Back-end/API | N/A — sem servidor/API (localStorage) | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-06 | Dados/BI | PASSA | ColorBrewer + ECharts/D3 (arsenal BI) → hierarquia visual, frescor e proveniência do dado → dataset versionado + teste de frescor/estrutura. Dados: famílias só neste aparelho. |
| ESP-07 | Mobile/PWA | PASSA | web.dev PWA checklist → manifest+SW, touch 390px sem overflow → screenshot mobile 390 + overflow=0 no visual-qa. Superfície: PWA instalável offline. |
| ESP-08 | Desktop | N/A — sem app desktop | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-09 | IoT/embarcado | N/A — sem hardware | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-10 | Cloud/DevOps/SRE | PASSA | SRE Workbook + custo zero → CI completo, timeout por job, actions pinadas por SHA → .github/workflows/ci.yml + actions.lock. |
| ESP-11 | Segurança ofensiva | PASSA | OWASP WSTG + PayloadsAllTheThings → abuse cases e testes adversariais reais → testes adversarial/fuzz no CI. |
| ESP-12 | Segurança defensiva/AppSec | PASSA | OWASP CheatSheetSeries → SAST/DAST/SCA/secret-scan + canário A49 → CodeQL/Semgrep/Trivy/gitleaks/ZAP no CI. |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | LGPD + guias ANPD, minimização, base legal e limite declarado, estado das famílias cifrado pelo cofre AES-GCM em `src/lib/cofre.js` com migração do legado, exportar e apagar provados em `tests/cofre.test.js`. |
| ESP-14 | QA/testes todas camadas | PASSA | matriz de 51 camadas + A109 antecipatórios → cobertura com threshold, mutação, axe, visual, estados → CI: coverage/mutação/axe/visual-qa/estados. |
| ESP-15 | Performance | PASSA | web.dev Core Web Vitals → budget medido (bytes/load) como ratchet → performance-budget/elevacao-ui no CI. |
| ESP-16 | Acessibilidade | PASSA | WCAG 2.2 AA + a11yproject → axe critical/serious = 0 nos 3 viewports → visual-qa-check.mjs (axe-core) reprova critical/serious. |
| ESP-17 | Código limpo/higiene | PASSA | A107 (lint/format/type/TODO/monolito) → lint+type reais no CI, TODO com dono, sem monolito >800 → CI lint/typecheck ou mypy; reauditoria higiene-codigo-limpo. |
| ESP-18 | Documentação/DX | PASSA | docs executáveis → README com uso real e limites honestos → README + docs/DESIGN.md/AUDITORIA-ESPECIALIZADA.md. |
| ESP-19 | Release/supply chain | PASSA | SLSA + SBOM CycloneDX → deps pinadas, SBOM, rollback por commit → sbom/scorecard/dependency-review no CI. |
| ESP-20 | Observabilidade/incidente | PASSA | runbook + INCIDENT-RESPONSE → erro visível com recuperação, sem falha silenciosa → estado erro exercitado no visual-qa; INCIDENT-RESPONSE.md quando há serviço. |
| ESP-21 | Dados/ML/IA | N/A — sem ML/IA | superfície inexistente nomeada; nenhum código dessa superfície no repo |

## Matriz de cobertura e cadeia referência → decisão → evidência (A108)

| Contemplado (já existia, preservado) | Inserido agora (17/12/2026) |
|---|---|
| baseline A1–A106, CI de segurança, testes, identidade própria | estado carregando real, QA visual 3 viewports com baseline, console zero provado, axe onde faltava, A107–A110 |

- Referência: arsenal §3 (design systems/a11y) + WCAG 2.2 → decisão: placeholder
  carregando acessível e gate visual-qa 1440/768/390 neste domínio (ameixa/terracota sobre papel quente, leitura de CRAS) →
  evidência: `scripts/visual-qa-check.mjs`, `tests/visual-baselines/`, CI verde do novo HEAD.
- Referência: OWASP CheatSheetSeries → decisão: erro sempre visível com recuperação,
  nunca falha silenciosa → evidência: estado erro exercitado no visual-qa.

## Arsenal 17/12/2026 — referência → decisão → evidência (29 referências, 345→374)

- mocasus/unprompted + darkroomengineering/satus → arquétipo nomeado
  "fila de CRAS em papel quente", filtro anti-genérico medido por screenshot 1440/768/390 olhado
  → evidência `tests/visual-baselines/` + folha de contato do grupo.
- style-dictionary/terrazzo + fatihaydost/brand-identity-skill →
  tokens CSS próprios como fonte única já existente; decisão de não
  adicionar compilador de token sem medição (build atual já emite os
  tokens) → evidência stylesheet do repo + identidade no screenshot.
- ubuwaits/beautiful-web-type → tipografia com prova visual nos 3
  viewports → evidência baselines desktop/tablet/mobile.
- frankxai/awesome-motion-design-agent-skills → QA de motion/interface
  pelo gate visual-qa (console zero, overflow zero, axe) → evidência
  `scripts/visual-qa-check.mjs` no CI.
- workersio/breakscale → falha observável: estado erro visível com
  recuperação, nunca falha silenciosa → evidência estado erro
  exercitado no visual-qa.
- Série/BI: N/A sem série temporal densa.
- IA Aplicada: N/A sem IA.
- authelia N/A: sem login; eventsourcing N/A: estado local simples versionado.
- anchore/grype → supply chain já coberta por Trivy/SBOM no CI;
  decisão de não duplicar scanner sem ganho medido. kyverno N/A:
  sem Kubernetes. authelia ver acima/N/A sem SSO multi-serviço.
- 3D/shader (r3f-scroll-rig, glsl-studies, shader-skills, glslViewer,
  gre/gl-react, orillusion, huashu-motion) N/A: sem WebGL/shader/vídeo
  de lançamento nesta superfície; williamngan/pts contemplado como
  vocabulário geométrico onde há gráfico/radar, sem dependência nova.
- Watchlist sem licença (edge-ai-for-beginners, Qwen-SVG) NÃO usada
  como referência aprovada.

## Correção ESP-13 em 2026-12-21 (frente B, passada das 13:30)

Veredito ESP-13 no HEAD deste commit: PASSA. A varredura semanal das
06:45 apontou estado das famílias e das regras persistido em claro no navegador a partir do
HEAD anterior `0671cd10d3089f921a417b6157b395d8f59c928a`. Correção aplicada nesta passada: cofre local
WebCrypto em `src/lib/cofre.js` (AES-GCM 256, chave gerada no aparelho, não
extraível, guardada no IndexedDB, no padrão provado em agenda-simples
e simples-hibrido), migração do dado legado em claro na primeira
carga, fail-closed sem WebCrypto/IndexedDB (nada gravado em claro),
exportar legível por ação da pessoa e apagar que remove o cifrado e a
chave. Prova automatizada em `tests/cofre.test.js`: cifra sem vazar texto claro,
migração do legado, exportar, apagar com cópia antiga indecifrável e
degradação sem gravar em claro. Interface e identidade visual sem
mudança de desenho; só o botão de apagar dados do aparelho foi
acrescentado onde faltava, nas classes já existentes.

## ESP-20: runbook e taxa de queima (2026-12-22)

Procedimento de incidente deste projeto em [`docs/RUNBOOK.md`](RUNBOOK.md): sintomas reais da stack, onde olhar logs, métricas e health, diagnóstico passo a passo, mitigação, rollback, alerta por taxa de queima do orçamento de erro do SLO de 99% (14,4x em 1 h/5 min e 6x em 6 h/30 min, com a tradução para a medição real do projeto), escalação e pós-incidente. Gate executável no CI em `tests/runbook-esp20.test.js` cobra as seções obrigatórias e os limiares numéricos.

## ESP-17 Código limpo: knip como gate (2026-12-23)

- Veredito: PASSA. Código morto e dependência sem uso viraram gate
  executável: knip 6.57.0 fixado em devDependencies, configuração em
  `knip.json` com as entradas reais do projeto, script `npm run knip` e
  passo próprio no CI (`.github/workflows/ci.yml`) que reprova em
  qualquer achado. Gate rodado localmente com dependências instaladas
  antes do commit.
- Achados da primeira rodada e destino de cada um: 1 dependência apontada, axe-core, carregada fora de import nos scripts de QA visual, exceção nomeada em ignoreDependencies. 4 exports mortos em src/lib/cadunico.js com uso interno mantido e export removido: BIOMETRIA_STATUS, CANAIS_LEMBRETE, LIMITE_FAMILIAS e paraISO.
- Exceção nomeada na configuração, quando existe, é só para dependência
  carregada fora de import (leitura do arquivo em `node_modules` ou
  `requireTools`), uso real que o knip não enxerga. Nenhum achado foi
  silenciado sem justificativa e o gate não foi enfraquecido.

## ESP-08 a ESP-14, passada de 2026-12-25 (baseline A175)

HEAD base conferido local e remoto antes da aplicacao: `6c35786affac93b05927febc526dfec4300d1cce`.
Veredito por disciplina, com referencia, decisao e evidencia. N/A so por
superficie inexistente nomeada, nunca por improbabilidade.

- **ESP-08 Abertura externa validada: N/A.** Sem aplicativo desktop e sem
  Electron neste repositorio, nao ha `shell.openExternal` nem abertura de
  destino externo pelo sistema operacional para validar. Referencia da
  pratica: documentacao de seguranca do Electron.
- **ESP-09 Divulgacao de vulnerabilidade IoT: N/A.** sem firmware, sem aparelho IoT e sem rede de casa: pagina estatica no navegador.
- **ESP-10 Comando de incidente: PASSA.** Secao de comando de incidente
  com comandante, operacoes e comunicacao nomeados e documento vivo do
  estado acrescentada a `docs/INCIDENT-RESPONSE.md`, especifica do cenario deste projeto.
  Referencia: Google SRE Workbook.
- **ESP-11 Injecao no cabecalho Host: N/A.** sem servidor proprio, sem hospedagem virtual, sem link absoluto gerado, sem cache compartilhado e sem redefinicao de senha.
  Referencia: OWASP WSTG-INPV-17.
- **ESP-12 Configuracao segura por padrao: PASSA.** Linha de base por
  ajuste conferida contra o codigo nesta data, na tabela abaixo.
  Referencia: NIST SSDF PW.9.
- **ESP-13 Direitos do titular sem custo: PASSA.** Secao de direitos do
  artigo 18 da LGPD com canal nomeado, sem custo e registro acrescentada
  a `PRIVACY.md`, especifica do dado deste projeto.
- **ESP-14 Tabela de decisao: PASSA.** Teste executavel novo em
  `tests/tabela-decisao-esp14.test.js` exercendo as colunas viaveis da regra central: nivel de urgencia do prazo de revisao cadastral por dias restantes (`nivelUrgencia`).
  Cobertura medida pelas colunas da tabela declarada no proprio teste,
  sem coluna viavel de fora. Referencia: ISTQB, tecnica de tabela de
  decisao, secao 4.2.3.

### Linha de base de configuracao segura por padrao (ESP-12)

| Ajuste | Valor por padrao conferido | Motivo |
| --- | --- | --- |
| CSP da pagina (`index.html`) | `default-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'` | so a propria origem, sem terceiro |
| Armazenamento local | cofre AES-GCM 256 com chave nao extraivel no IndexedDB; sem WebCrypto ou IndexedDB nada grava em claro | falha fechada para dado de familia |
| Entrada de dado proibido | `contemDadoProibido` barra CPF e dado sensivel antes de guardar ou exportar | minimizacao aplicada no codigo |

## ESP-15 a ESP-21 em 2026-12-27

Passada pelas sete praticas no painel de revisao do CadUnico. Nenhuma
foto ou ilustracao de conteudo entra na pagina, logo nao ha candidato a
srcset (ESP-15 N/A). As vistas de painel, roteiro da visita ao CRAS e
regras de revisao ganharam titulo proprio a cada troca de rota
(ESP-16). A espera pelas fontes na captura visual e o registro do
service worker deixaram de engolir erro sem explicacao (ESP-17). O
.env.example novo lista navegador e marcas da plataforma (ESP-18). A
revisao de dependencias no pull request ja reprovava severidade alta e
foi conferida no workflow real (ESP-19). O SLO define quando a issue
horaria chama uma pessoa: data de revisao errada com risco ao beneficio
(ESP-20). Sem modelo treinado nem servico de inferencia, o esquema de
treino nao tem onde se aplicar (ESP-21 N/A).
