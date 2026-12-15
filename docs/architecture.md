# Arquitetura — CadÚnico em Dia

Demo SaaS estática e local: `index.html` + `src/main.js` (UI, só `textContent`) + `src/lib/cadunico.js` (núcleo puro: regras versionadas/editáveis, grupo/prazo, urgência, biometria, documentos por composição, roteiro, lembretes, fila, CSV/Markdown/ICS/JSON com minimização) + `src/styles.css` (ameixa + terracota sobre papel quente — identidade própria). Estado em `localStorage`; service worker cacheia só shell/assets públicos. Sem servidor, sem conta real, sem CPF/NIS/contato — por desenho.

Evolução SaaS multi-tenant (documentada, não fingida): contas por CRAS/prefeitura com autenticação forte, autorização por unidade, fila compartilhada com trilha de auditoria, calendário oficial importável por município e lembretes com consentimento — mantendo a minimização (apelido/código, nunca CPF/NIS em texto puro) e custo zero na demo pública.
