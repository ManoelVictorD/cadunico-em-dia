# Runbook de operação: CadÚnico em Dia

Superfície: aplicativo web estático em Vite e JavaScript publicado no GitHub Pages, com cálculo de prazo em `src/lib/cadunico.js`, cofre local cifrado em `src/lib/cofre.js` e service worker para uso offline. Não há servidor próprio; o dado da família fica no aparelho.

Este runbook é o procedimento de incidente deste projeto (ESP-20,
observabilidade e incidente). O objetivo de disponibilidade e o
orçamento de erro estão em `docs/SLO.md`; a resposta a incidente de
segurança, quando existir, está em `docs/INCIDENT-RESPONSE.md`.

## Sintomas e primeiros sinais

- Site publicado fora do ar, tela branca ou versão antiga servida pelo service worker depois de uma publicação nova.
- Prazo de revisão do Cadastro Único ou exigência de biometria calculados errados, com risco de a família perder o benefício por confiar na data.
- Cofre local não abre, pede recomeço ou some com os dados salvos ao recarregar.
- Erro no console na abertura ou tela travada no carregamento em celular fraco.

## Onde olhar: logs, métricas e health

- Actions: `uptime.yml` (horário), `pages.yml`, `ci.yml` e `mutacao.yml`.
- Console e aba de rede do navegador na página publicada; confira qual versão o service worker está servindo em Application, Service Workers.
- Local: `npm run test:coverage`, `npm run build` e `node scripts/console-check.mjs`.
- Regra de prazo: `src/lib/cadunico.js` e os testes em `tests/cadunico.test.js`; cofre: `src/lib/cofre.js` e `tests/cofre.test.js`.
- Alerta nunca fecha por silêncio: só fecha com a recuperação
  verificada ao vivo, do mesmo jeito que um usuário veria.

## Diagnóstico passo a passo

1. Abra o site publicado em janela anônima e confira a data calculada para um caso conhecido, conferido à mão.
2. Se a versão está antiga, force a atualização do service worker e compare com o último `pages.yml` verde antes de culpar o código.
3. Se o prazo erra, rode `tests/cadunico.test.js` e isole se é regra, dado de entrada ou fuso horário do aparelho.
4. Se o cofre falha, reproduza em perfil limpo e com dado legado, sem apagar o dado de quem relatou.
5. Registre HEAD publicado, horário e sintoma exato no início do incidente.

## Mitigação

- Publicação quebrada: rollback para a última versão boa e investigação com o site de pé.
- Prazo errado já publicado: corrija, republica e registre a correção no CHANGELOG com a data afetada, porque quem viu a data errada precisa saber.
- Service worker preso: publique versão nova com cache invalidado; nunca peça para a família limpar dados do navegador como solução.
- Contenha antes de corrigir a causa: serviço de pé com a última
  versão boa vale mais que diagnóstico rápido com o serviço fora.

## Rollback

O procedimento completo está em `docs/ROLLBACK.md`. Resumo de
incidente: identifique a última versão boa pelo histórico de
publicações e Releases, volte para ela sem apagar dado local de
usuário, confirme ao vivo como espectador e só então investigue a
versão quebrada fora do ar. Rollback não é correção: a causa volta
como item rastreado com teste de regressão antes de republicar.

## Alerta por taxa de queima do orçamento de erro

SLO vigente em `docs/SLO.md`: 99% em janela móvel de 30 dias, ou
seja, orçamento de erro de 1% das verificações. A taxa de queima é
a taxa de erro observada dividida por 1%: queima de 1x consome o
orçamento exatamente no ritmo do mês; acima disso, o orçamento
acaba antes do fim da janela.

SLI medido: verificações horárias do workflow `.github/workflows/uptime.yml` sobre https://manoelvictord.github.io/cadunico-em-dia/.

| Severidade | Queima | Janela longa | Janela curta | Orçamento consumido | Ação |
|---|---|---|---|---|---|
| Página imediata | 14,4x | 1 h | 5 min | 2% em 1 h | acordar o dono e mitigar agora |
| Página | 6x | 6 h | 30 min | 5% em 6 h | mitigar no mesmo turno |
| Ticket | 3x | 24 h | 2 h | 10% em 24 h | corrigir com prazo no dia seguinte |
| Ticket | 1x | 3 dias | 6 h | 10% em 3 dias | planejar a correção na semana |

A janela curta confirma que a queima continua agora e evita alerta
por um pico já resolvido: as duas janelas precisam estar acima do
limiar ao mesmo tempo. Com SLO de 99%, queima de 14,4x significa
taxa de erro de 14,4% sustentada; 6x significa 6%; 3x significa 3%.

Tradução para a medição real deste projeto: com probe horário são cerca de 720 verificações no mês e o orçamento de 1% tolera cerca de 7 falhas: 1 falha isolada abre investigação, 2 falhas seguidas já são queima rápida e pedem ação imediata.

Orçamento estourado no mês congela publicação de funcionalidade
nova até a confiabilidade voltar: só entra correção de incidente,
segurança e dado errado, registrada no CHANGELOG.

## Escalação

- Dono do projeto: Manoel Victor Duarte. Incidente de página
  imediata, veredito ou dado errado no ar e suspeita de segurança
  sobem para ele na hora, com sintoma, horário da primeira falha,
  HEAD publicado e o que já foi tentado.
- Quem detectar abre issue no repositório com esses quatro dados e
  mantém a issue como registro único do incidente até o fechamento.
- Suspeita de segurança segue também `SECURITY.md` e, quando
  existir, `docs/INCIDENT-RESPONSE.md`, sem esperar o fim do
  diagnóstico de disponibilidade.

## Pós-incidente

Sem culpa e na mesma passada do fechamento: causa, impacto com
horário de início e fim, orçamento de erro consumido, correção
aplicada, teste de regressão que reprova o defeito antigo e trava
nova no checklist ou no CI quando o defeito puder voltar. O resumo
vai para a issue do incidente e para o CHANGELOG quando o usuário
foi afetado. Se o runbook não cobriu o caso, ele é atualizado no
mesmo commit da correção.

## Registro anterior preservado

Passos que já existiam neste runbook antes da completude ESP-20,
mantidos porque continuam válidos:

1. Alerta de uptime/CI vermelho: confirme ao vivo (demonstração e
   console), nunca feche por silêncio.
2. Quebra causada por mudança recente: rollback (docs/ROLLBACK.md).
3. Falha de segurança: contenha, corrija com teste de regressão,
   registre no CHANGELOG.
4. Pós-incidente sem culpa: causa, impacto, correção e trava nova no
   checklist, na mesma passada.
