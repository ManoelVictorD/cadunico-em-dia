# Resposta a incidente — CadÚnico em Dia

## 1. Quem age

O mantenedor (Manoel Victor Duarte). Reportes chegam pelo reporte privado de
vulnerabilidades do GitHub ou pelo e-mail do [SECURITY.md](../SECURITY.md).

## 2. Conter (ordem)

1. **Site adulterado ou suspeito** — despublicar o GitHub Pages (ou reverter
   para o último commit íntegro conhecido) antes de investigar: um app adulterado vira isca.
2. **Segredo vazado** — revogar/rotacionar primeiro, apagar do histórico
   depois. (O app não tem segredo; o risco é credencial de CI/conta.)
3. **Dependência comprometida** — fixar na última versão boa conhecida,
   rebuildar e republicar; conferir o lockfile contra a lista de versões
   maliciosas (A36).
4. **Conta do mantenedor** — revogar sessões e tokens, trocar credenciais,
   revisar pushes recentes em todos os repos.

## 3. Prazos

- Falha crítica explorável no site: contenção imediata, correção em até 7
  dias (deploy é um push).
- Demais falhas: próximo ciclo de manutenção, registrado no changelog.

## 4. Comunicar

Sem usuários cadastrados, a comunicação é o próprio repositório: changelog,
release note e, se o site ficou adulterado, aviso no README enquanto durar.
Quem reportou recebe retorno em até 72 horas.

## 5. Registrar (post-mortem)

O que aconteceu, como entrou, o que foi contido, o que muda no processo
(baseline/checklist/CI) para não repetir — registrado no repositório.

## Comando de incidente (ESP-10, 2026-12-25)

Aqui o dano prático é uma família atendida por CRAS, prefeitura ou ONG
perder o prazo de revisão do Cadastro Único ou da biometria por confiar
num cálculo errado desta ferramenta. Os dados ficam no aparelho, só com
apelido ou código da família, contagens da composição, data da última
atualização e situação da biometria, sem CPF, NIS, telefone ou e-mail.
O comando de incidente, com papéis nomeados na linha do Google SRE
Workbook, protege esse prazo e esse cadastro local, nessa ordem.

Sinais que abrem o incidente, sem esperar confirmação perfeita:

1. O caso âncora deixa de fechar: família que atualizou em maio de 2024
   precisa cair em 07/01/2027, e qualquer data diferente declara o caso.
2. A regra embarcada muda sem nova versão e sem fonte e data registradas
   na tela de regras, ou a biometria deixa de apontar 01/01/2027.
3. O service worker entrega casca antiga depois de correção publicada,
   fazendo duas equipes verem prazos diferentes para a mesma família.
4. Chega relato pelo reporte privado do GitHub ou para
   victorduarterabelo@gmail.com com o assunto `[segurança] cadunico-em-dia`,
   ou a página publicada aparece adulterada como isca para famílias.

Papéis. Comandante do incidente: Manoel Victor Duarte, que decide entre
corrigir a regra, reverter a publicação ou tirar a página do ar, e só ele
declara o encerramento. Operações: o mantenedor com apoio da Pôti,
conferindo regra versionada, cache do service worker, fila por urgência
e exportações em CSV, Markdown e agenda. Comunicação: o mantenedor, com
primeira resposta em até 72 horas e correção crítica em até 24 horas
após a confirmação, avisando equipes usuárias de que famílias já
calculadas na janela afetada precisam de recálculo antes de qualquer
lembrete de 90, 60, 30, 7 ou 1 dia ser enviado.

Contenção e reversão. Publicação nova para até o comandante decidir.
Erro de prazo corrige-se na regra embarcada, sobe-se a versão da regra e
força-se a troca da casca cacheada, para nenhum aparelho seguir com a
conta velha. Página adulterada volta ao último commit íntegro do Pages
e é lida ao vivo como visitante. Nenhuma correção pede que a equipe
apague o cadastro local das famílias: o dado local é a memória do
atendimento e só é refeito família a família, com conferência.

Documento vivo do estado: uma nota única com a regra e a versão
afetadas, o intervalo de famílias potencialmente atingidas, horários,
HEAD suspeito e HEAD corrigido, decisão tomada e prova do recálculo do
caso âncora. A nota é atualizada a cada mudança até o comandante fechar.
