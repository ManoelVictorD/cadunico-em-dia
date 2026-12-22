# Produto - CadÚnico em Dia

CadÚnico em Dia: grupo e prazo exato de revisão cadastral, biometria obrigatória em 01/01/2027, documentos por composição, roteiro presencial e lembretes antes do bloqueio, para CRAS/prefeituras/ONGs, pt-BR, dados locais sem CPF/NIS (LGPD: minimização).

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (OST)

Método de Teresa Torres (Product Talk), baseline A131, registrado em
2026-12-22 na passada ESP-01. Este documento ainda não nomeava North
Star; ela fica registrada aqui a partir da métrica de sucesso já
declarada e da dor do README, como definição registrada e sem
telemetria: famílias acompanhadas com grupo, prazo exato, documentos
e lembrete registrados antes do bloqueio. Resultado buscado: quem
atende no CRAS, na prefeitura ou na ONG sabe, família a família,
qual é o prazo de revisão, como está a biometria que vira
obrigatória em 01/01/2027 e o que levar, sem montar planilha com CPF
e telefone de todo mundo.

Oportunidades do cliente, derivadas da dor documentada:

1. A família descobre o prazo de revisão só quando o benefício
   bloqueia, porque o prazo é por grupo e ninguém avisa antes.
2. A biometria obrigatória em 01/01/2027 pega quem não sabe se já
   fez, se está pendente ou onde resolver.
3. Para organizar o acompanhamento, a equipe monta planilha com CPF,
   NIS e telefone, criando o vazamento que a LGPD manda evitar.

Soluções comparadas para a oportunidade principal (a primeira):

| Solução | Como atacaria | Decisão e motivo |
|---|---|---|
| Grupo e prazo exato pela regra embarcada versionada e editável, com fila por urgência e lembretes antes do bloqueio (adotada) | Data da última atualização gera prazo, documentos por composição, roteiro presencial e lembretes exportáveis | Adotada: avisa antes do bloqueio com o mínimo de dado, tudo no aparelho e sem inventar regra oficial |
| Planilha compartilhada da equipe com CPF e telefone | Controlar prazos e avisar por mensagem a partir da planilha | Descartada: concentra dado pessoal sensível de famílias vulneráveis; o código aqui recusa apelido com CPF, NIS, telefone ou e-mail |
| Consultar a base oficial do Cadastro Único e agendar o atendimento | Integração com o sistema oficial para prazo e agenda reais | Adiada: exige acesso oficial que o projeto não tem e não promete; quando o calendário municipal sair, a regra editável absorve o ajuste |

Teste de suposição antes da próxima evolução: a suposição mais
arriscada é que a fila por urgência muda a ordem do atendimento em
vez de virar mais uma lista. Antes de importar calendário oficial por
município, testar com a fila de exemplo em sessões acompanhadas com
quem atende. Limiar declarado como hipótese, antes do teste: pelo
menos 8 de 10 participantes começam pelas vencidas e urgentes e
explicam o prazo da primeira família sem abrir outra tela. Abaixo
disso, corrige-se a fila antes de adicionar importação nova.

## Classificação de Kano das funcionalidades

Método de Kano e outros (1984), baseline A158. Origem desta
classificação: hipótese registrada com evidência do README e do
código, sem amostra de usuários; nenhum coeficiente de satisfação ou
de insatisfação é afirmado, e coeficientes só entram quando houver
amostra com o par de perguntas funcional e disfuncional. Regra de
decisão: funcionalidade obrigatória incompleta reprova o lançamento;
indiferente e reversa não entram sem justificativa registrada neste
documento.

| Funcionalidade | Classe | Justificativa |
|---|---|---|
| Grupo e prazo exato a partir da última atualização, com regra versionada e fonte com data | Obrigatória | Prazo errado ou sem origem não evita bloqueio nenhum |
| Minimização: só apelido, composição, data e situação da biometria, com recusa de CPF, NIS, telefone e e-mail no apelido | Obrigatória | É a promessa LGPD do produto; coletar identificador destruiria a confiança |
| Situação da biometria contra a obrigatoriedade de 01/01/2027 | Obrigatória | Sem isso a família chega ao CRAS e volta por falta da biometria |
| Fila por urgência com vencidas e urgentes primeiro | Desempenho | Quanto melhor a ordem, mais famílias são avisadas a tempo com a mesma equipe |
| Documentos por composição com conferência item a item | Desempenho | Lista certa por tipo de família evita viagem perdida ao CRAS |
| Lembretes de 90, 60, 30, 7 e 1 dias exportáveis para a agenda | Atrativa | O aviso entra na agenda que a equipe já usa, sem servidor de mensagem |
| Roteiro presencial exportável em Markdown e fila em CSV | Atrativa | Vira papel na mão da família e relatório para a gestão sem retrabalho |
| Cadastro com CPF e telefone para avisar direto no celular da família | Reversa | Concentra exatamente o dado que a minimização recusa; fora, sem justificativa que supere esse custo |
| Mural de avisos gerais da prefeitura | Indiferente | Não muda prazo, biometria nem documento de família nenhuma; fora até haver evidência de demanda |
