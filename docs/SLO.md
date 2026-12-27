# SLO e recuperação — CadÚnico em Dia

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Quando chamar uma pessoa (2026-12-27)

O alerta horario chama uma pessoa quando o painel de revisao do
CadUnico nao abre ou mostra data de revisao vencida como se estivesse
em dia, existe providencia imediata (republicar a versao anterior ou
corrigir a regra de prazo) e familias podem perder o beneficio por
confiar na informacao errada. Indisponibilidade breve sem dado errado
espera a proxima verificacao e fica so na issue.
