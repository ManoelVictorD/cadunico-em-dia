import {
  REGRAS_PADRAO, FAMILIAS_DEMO, ROTULO_NIVEL, validarRegras, normalizarFamilia,
  situacaoFamilia, documentosNecessarios, progressoDocumentos, roteiroPresencial,
  proximosLembretes, filaOrdenada, resumoPainel, exportarEstado, validarImportacao,
  filaCSV, relatorioMarkdown, lembretesICS, formatarData, totalPessoas, textoSeguro,
} from './lib/cadunico.js';
import { criarPersistenciaEstado } from './lib/cofre.js';

const CHAVE = 'cadunico-em-dia-v1';
const BANCO_CHAVES = 'cofre-cadunico-em-dia';
let estado = { familias: structuredClone(FAMILIAS_DEMO), regras: validarRegras(REGRAS_PADRAO) };
let selecionadaId = estado.familias[0]?.id;
// Estado persistido só cifrado (cofre ESP-13), com migração do legado.
const persistencia = criarPersistenciaEstado({
  chaveLocal: CHAVE,
  dbNome: BANCO_CHAVES,
  serializar: () => exportarEstado(estado.familias, estado.regras),
  aplicar: (texto) => {
    const v = validarImportacao(JSON.parse(texto));
    if (!v.ok || !v.familias.length) return false;
    estado = { familias: v.familias, regras: v.regras };
    selecionadaId = estado.familias[0]?.id;
    return true;
  },
});
function salvar() { persistencia.salvar(); }
const app = document.getElementById('app');
function el(tag, classe, texto) {
  const n = document.createElement(tag);
  if (classe) n.className = classe;
  if (texto !== undefined) n.textContent = texto;
  return n;
}
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('visivel');
  setTimeout(() => t.classList.remove('visivel'), 3200);
}
function baixar(nome, conteudo, tipo) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const hoje = () => new Date().toISOString().slice(0, 10);
const ROTULO_BIOMETRIA = { feita: 'feita', pendente: 'pendente', 'nao-sabe': 'não sabe' };
const ROTULO_CANAL = { presencial: 'presencial', telefone: 'telefone', whatsapp: 'WhatsApp', visita: 'visita domiciliar' };

function campo(rotulo, controle) {
  const wrap = el('div', 'campo');
  const lab = el('label', null, rotulo);
  lab.htmlFor = controle.id;
  wrap.append(lab, controle);
  return wrap;
}
function entrada(id, tipo, valor, extras = {}) {
  const inp = el('input');
  inp.id = id; inp.type = tipo; inp.value = valor ?? '';
  Object.assign(inp, extras);
  return inp;
}
function selecao(id, opcoes, valor) {
  const sel = el('select');
  sel.id = id;
  for (const [v, rotulo] of opcoes) {
    const o = el('option', null, rotulo);
    o.value = v;
    if (v === valor) o.selected = true;
    sel.append(o);
  }
  return sel;
}

function cartoesResumo() {
  const r = resumoPainel(estado.familias, hoje(), estado.regras);
  const grade = el('div', 'grade');
  const cartao = (titulo, numero, detalhe, classe = '') => {
    const c = el('div', `cartao ${classe}`);
    c.append(el('h3', null, titulo), el('div', 'numero', numero), el('p', null, detalhe));
    return c;
  };
  grade.append(
    cartao('Famílias na fila', String(r.total), 'Apelido/código apenas, sem CPF, NIS, nome completo ou contato (minimização LGPD).'),
    cartao('Vencidas + urgentes', String(r.vencido + r.urgente), `${r.vencido} vencida(s) e ${r.urgente} com prazo em até 30 dias. Essas vão primeiro.`),
    cartao('Biometria pendente', String(r.biometriaPendente), `Obrigatória a partir de ${formatarData(estado.regras.biometriaObrigatoriaDesde)}.`),
    cartao('Documentos faltando', String(r.documentosFaltando), 'Itens da lista por composição ainda não conferidos.'),
  );
  return grade;
}

function formularioFamilia() {
  const sec = el('section', 'cartao');
  sec.append(el('h2', null, 'Adicionar família (sem dado sensível)'));
  sec.append(el('p', null, 'Use apelido ou código interno. O app recusa apelido com CPF, NIS, telefone ou e-mail, de propósito: o que não é coletado não vaza.'));
  const apelido = entrada('f-apelido', 'text', '', { maxLength: 60, placeholder: 'Ex.: Família Girassol ou código CRAS-042' });
  const local = entrada('f-local', 'text', '', { maxLength: 80, placeholder: 'Ex.: CRAS Centro' });
  const atualizacao = entrada('f-atualizacao', 'date', '2024-05-15');
  const biometria = selecao('f-biometria', [['pendente', 'Pendente'], ['feita', 'Feita'], ['nao-sabe', 'Não sabe']], 'pendente');
  const canal = selecao('f-canal', Object.entries(ROTULO_CANAL), 'presencial');
  const adultos = entrada('f-adultos', 'number', '2', { min: '1', max: '30' });
  const criancas = entrada('f-criancas', 'number', '0', { min: '0', max: '30' });
  const adolescentes = entrada('f-adolescentes', 'number', '0', { min: '0', max: '30' });
  const idosos = entrada('f-idosos', 'number', '0', { min: '0', max: '30' });
  const escola = entrada('f-escola', 'checkbox', '');
  const pcd = entrada('f-pcd', 'checkbox', '');
  const grade = el('div', 'grade-form');
  grade.append(
    campo('Apelido/código da família', apelido),
    campo('CRAS / local de atendimento', local),
    campo('Data da última atualização do CadÚnico', atualizacao),
    campo('Biometria da pessoa responsável', biometria),
    campo('Canal de lembrete preferido (sem o contato)', canal),
    campo('Adultos', adultos), campo('Crianças', criancas),
    campo('Adolescentes', adolescentes), campo('Pessoas idosas', idosos),
  );
  sec.append(grade);
  const checks = el('div', 'checks');
  const rotuloCheck = (controle, texto) => {
    const lab = el('label', 'check');
    lab.append(controle, document.createTextNode(texto));
    return lab;
  };
  checks.append(
    rotuloCheck(escola, 'Tem criança/adolescente na escola'),
    rotuloCheck(pcd, 'Tem pessoa com deficiência (só para a lista de documentos)'),
  );
  sec.append(checks);
  const btn = el('button', 'primario', 'Adicionar e calcular o prazo');
  btn.addEventListener('click', () => {
    const familia = normalizarFamilia({
      id: `fam-${Date.now().toString(36)}`,
      apelido: apelido.value,
      local: local.value,
      ultimaAtualizacao: atualizacao.value,
      biometria: biometria.value,
      canal: canal.value,
      composicao: {
        adultos: adultos.value, criancas: criancas.value,
        adolescentes: adolescentes.value, idosos: idosos.value,
        criancaNaEscola: escola.checked, temPcd: pcd.checked,
      },
      documentosConferidos: [],
    });
    if (!familia) {
      toast('Recusado: apelido vazio, com documento/contato, ou data inválida. Use apelido/código.');
      return;
    }
    estado.familias.push(familia);
    selecionadaId = familia.id;
    salvar(); render();
    toast('Família adicionada, prazo calculado na fila abaixo.');
  });
  const p = el('p'); p.append(btn); sec.append(p);
  return sec;
}

function detalheFamilia(familia) {
  const s = situacaoFamilia(familia, hoje(), estado.regras);
  const prog = progressoDocumentos(familia);
  const box = el('article', `familia nivel-${s.nivel}`);
  const titulo = el('h3', null, `${familia.apelido}${familia.local ? `, ${familia.local}` : ''}`);
  const selo = el('span', `selo-nivel nivel-${s.nivel}`, ROTULO_NIVEL[s.nivel]);
  const cab = el('div', 'familia-cab');
  cab.append(titulo, selo);
  box.append(cab);
  box.append(el('p', null,
    `Última atualização: ${formatarData(familia.ultimaAtualizacao)} · ${s.grupo?.rotulo ?? 'grupo a definir'} · `
    + `prazo de revisão: ${formatarData(s.prazo)} (${s.diasRestantes} dia(s)) · `
    + `biometria: ${ROTULO_BIOMETRIA[familia.biometria]} · lembrete: ${ROTULO_CANAL[familia.canal]} · `
    + `${totalPessoas(familia.composicao)} pessoa(s) · documentos ${prog.feitos}/${prog.total} conferidos.`));
  if (s.grupo) box.append(el('p', 'explicacao', s.grupo.explicacao));

  const docsTitulo = el('h4', null, 'Documentos desta família (confira antes de ir)');
  box.append(docsTitulo);
  const lista = el('ul', 'documentos');
  for (const doc of documentosNecessarios(familia.composicao)) {
    const item = el('li');
    const check = entrada(`doc-${familia.id}-${doc.id}`, 'checkbox', '');
    check.checked = familia.documentosConferidos.includes(doc.id);
    check.addEventListener('change', () => {
      const set = new Set(familia.documentosConferidos);
      if (check.checked) set.add(doc.id); else set.delete(doc.id);
      familia.documentosConferidos = [...set];
      salvar(); render();
    });
    const lab = el('label', 'check');
    lab.append(check, document.createTextNode(`${doc.titulo}, ${doc.detalhe}`));
    item.append(lab);
    lista.append(item);
  }
  box.append(lista);

  const acoes = el('div', 'opcoes');
  const bRoteiro = el('button', null, 'Ver roteiro presencial');
  bRoteiro.addEventListener('click', () => { selecionadaId = familia.id; location.hash = '#/roteiro'; });
  const bAtualizou = el('button', null, 'Registrar revisão feita hoje');
  bAtualizou.addEventListener('click', () => {
    familia.ultimaAtualizacao = hoje();
    salvar(); render();
    toast('Revisão registrada, próximo prazo recalculado.');
  });
  const bBio = el('button', null, 'Marcar biometria feita');
  bBio.addEventListener('click', () => { familia.biometria = 'feita'; salvar(); render(); toast('Biometria marcada como feita.'); });
  const bRemover = el('button', 'perigo', 'Remover da fila');
  bRemover.addEventListener('click', () => {
    estado.familias = estado.familias.filter((f) => f.id !== familia.id);
    salvar(); render(); toast('Família removida deste aparelho.');
  });
  acoes.append(bRoteiro, bAtualizou, bBio, bRemover);
  box.append(acoes);
  return box;
}

function fila() {
  const sec = el('section', 'cartao');
  sec.append(el('h2', null, 'Fila por urgência (prazo mais perto primeiro)'));
  const ordenada = filaOrdenada(estado.familias, hoje(), estado.regras);
  if (!ordenada.length) sec.append(el('p', null, 'Nenhuma família na fila. Adicione a primeira no formulário acima.'));
  for (const { familia } of ordenada) sec.append(detalheFamilia(familia));
  return sec;
}

function lembretes() {
  const sec = el('section', 'cartao');
  sec.append(el('h2', null, 'Próximos lembretes (antes do bloqueio)'));
  const lista = proximosLembretes(estado.familias, hoje(), estado.regras, 12);
  if (!lista.length) {
    sec.append(el('p', null, 'Nenhum lembrete futuro, prazos vencidos pedem ação imediata, não lembrete.'));
  } else {
    const ul = el('ul');
    for (const l of lista) {
      ul.append(el('li', null, `${formatarData(l.data)}, ${l.apelido}: ${l.titulo}. ${l.detalhe}`));
    }
    sec.append(ul);
  }
  const botoes = el('div', 'opcoes');
  const bIcs = el('button', 'primario', 'Baixar lembretes (.ics para a agenda)');
  bIcs.addEventListener('click', () => baixar('cadunico-em-dia-lembretes.ics', lembretesICS(estado.familias, hoje(), estado.regras), 'text/calendar'));
  const bCsv = el('button', null, 'Fila em CSV');
  bCsv.addEventListener('click', () => baixar('cadunico-em-dia-fila.csv', filaCSV(estado.familias, hoje(), estado.regras), 'text/csv'));
  const bMd = el('button', null, 'Relatório (Markdown)');
  bMd.addEventListener('click', () => baixar('cadunico-em-dia-relatorio.md', relatorioMarkdown(estado.familias, hoje(), estado.regras), 'text/markdown'));
  const bJson = el('button', null, 'Exportar estado (JSON sem dado sensível)');
  bJson.addEventListener('click', () => baixar('cadunico-em-dia-estado.json', exportarEstado(estado.familias, estado.regras), 'application/json'));
  const bApagar = el('button', null, 'Apagar dados deste aparelho');
  let confirmandoApagar = false;
  bApagar.addEventListener('click', () => {
    if (!confirmandoApagar) {
      confirmandoApagar = true;
      bApagar.textContent = 'Confirmar apagar dados deste aparelho';
      return;
    }
    void persistencia.apagar().then(() => {
        estado = { familias: structuredClone(FAMILIAS_DEMO), regras: validarRegras(REGRAS_PADRAO) };
        selecionadaId = estado.familias[0]?.id;
        render();
        toast('Dados deste aparelho apagados.');
      });
  });
  botoes.append(bIcs, bCsv, bMd, bJson, bApagar);
  sec.append(botoes);
  const ta = el('textarea');
  ta.id = 'importar';
  ta.placeholder = 'Cole aqui o JSON exportado para importar (valida minimização)…';
  sec.append(campo('Importar estado JSON', ta));
  const bImportar = el('button', null, 'Validar e importar');
  bImportar.addEventListener('click', () => {
    try {
      const v = validarImportacao(JSON.parse(ta.value));
      if (!v.ok) { toast(v.erro); return; }
      estado = { familias: v.familias, regras: v.regras };
      selecionadaId = estado.familias[0]?.id;
      salvar(); render(); toast('Estado importado e validado.');
    } catch { toast('JSON inválido.'); }
  });
  const p = el('p'); p.append(bImportar); sec.append(p);
  return sec;
}

function paginaPainel() {
  const hero = el('section', 'hero');
  hero.append(el('h1', null, 'O prazo do CadÚnico, antes do bloqueio'));
  hero.append(el('p', null,
    'A biometria vira obrigatória no Cadastro Único em 01/01/2027 e a revisão cadastral tem prazo por grupo '
    + '(07/01/2027 para quem atualizou em maio/2024), mas a família costuma descobrir só quando o benefício bloqueia. '
    + 'O CadÚnico em Dia calcula grupo e prazo exato pela regra embarcada versionada, monta a lista de documentos pela '
    + 'composição da família, entrega o roteiro presencial e agenda lembretes antes do vencimento. Para CRAS, prefeituras '
    + 'e ONGs, em pt-BR, gratuito e só neste aparelho.'));
  const aviso = el('div', 'aviso',
    'Aviso: ferramenta de organização, não é canal oficial do Cadastro Único. Confirme o calendário e a lista de documentos no CRAS do município. Nunca digite CPF, NIS, nome completo ou telefone aqui.');
  app.replaceChildren(hero, aviso, cartoesResumo(), formularioFamilia(), fila(), lembretes());
}

function paginaRoteiro() {
  const sec = el('section', 'cartao');
  sec.append(el('h1', null, 'Roteiro presencial'));
  const familia = estado.familias.find((f) => f.id === selecionadaId) ?? estado.familias[0];
  if (!familia) {
    sec.append(el('p', null, 'Nenhuma família na fila. Volte ao painel e adicione a primeira.'));
    app.replaceChildren(sec);
    return;
  }
  const sel = selecao('roteiro-familia', estado.familias.map((f) => [f.id, f.apelido]), familia.id);
  sel.addEventListener('change', () => { selecionadaId = sel.value; render(); });
  sec.append(campo('Família', sel));
  const ol = el('ol', 'roteiro');
  for (const passo of roteiroPresencial(familia, hoje(), estado.regras)) ol.append(el('li', null, passo));
  sec.append(ol);
  const btn = el('button', 'primario', 'Baixar roteiro (Markdown)');
  btn.addEventListener('click', () => {
    const texto = `# Roteiro presencial: ${familia.apelido}\n\n`
      + roteiroPresencial(familia, hoje(), estado.regras).map((p, i) => `${i + 1}. ${p}`).join('\n')
      + '\n\n> Sem documento nem contato neste arquivo (minimização LGPD). Confirme no CRAS.\n';
    baixar('cadunico-em-dia-roteiro.md', texto, 'text/markdown');
  });
  const p = el('p'); p.append(btn); sec.append(p);
  app.replaceChildren(sec);
}

function paginaRegras() {
  const sec = el('section', 'cartao');
  sec.append(el('h1', null, 'Regras e fontes (editável)'));
  const itens = [
    `Fonte-data da dor: ${formatarData(REGRAS_PADRAO.fonteData)}, ${REGRAS_PADRAO.fonte}`,
    `Fato 1: biometria obrigatória a partir de ${formatarData(REGRAS_PADRAO.biometriaObrigatoriaDesde)}.`,
    'Fato 2: quem atualizou em maio/2024 tem prazo de revisão em 07/01/2027.',
    'Todo o resto é regra embarcada versionada e editável abaixo (ciclo em meses + dia do prazo), ancorada no fato 2: maio/2024 + 32 meses, dia 7 = 07/01/2027. Quando o calendário oficial local sair, a prefeitura/CRAS ajusta aqui, o app não inventa regra oficial.',
    'LGPD, minimização declarada: só apelido/código, contagens da composição, data da última atualização, situação da biometria e canal de lembrete (sem o contato). Apelido com CPF/NIS/telefone/e-mail é recusado. Tudo fica neste aparelho; exportações levam só isso.',
    'Limites: não consulta base oficial, não agenda atendimento, não coleta biometria e não garante benefício. A palavra final é do CRAS e do calendário oficial do município.',
  ];
  const ul = el('ul');
  for (const i of itens) ul.append(el('li', null, i));
  sec.append(ul);
  sec.append(el('h2', null, `Editar a regra embarcada (v${estado.regras.versao})`));
  const meses = entrada('r-meses', 'number', String(estado.regras.mesesCicloRevisao), { min: '6', max: '60' });
  const dia = entrada('r-dia', 'number', String(estado.regras.diaDoPrazo), { min: '1', max: '28' });
  const biometria = entrada('r-biometria', 'date', estado.regras.biometriaObrigatoriaDesde);
  const lembretesDias = entrada('r-lembretes', 'text', estado.regras.lembretesDias.join(', '), { maxLength: 60 });
  const grade = el('div', 'grade-form');
  grade.append(
    campo('Ciclo de revisão (meses após a última atualização)', meses),
    campo('Dia do mês do prazo', dia),
    campo('Biometria obrigatória desde', biometria),
    campo('Lembretes (dias antes do prazo, separados por vírgula)', lembretesDias),
  );
  sec.append(grade);
  const botoes = el('div', 'opcoes');
  const bSalvar = el('button', 'primario', 'Salvar regra neste aparelho');
  bSalvar.addEventListener('click', () => {
    estado.regras = validarRegras({
      ...estado.regras,
      mesesCicloRevisao: Number(meses.value),
      diaDoPrazo: Number(dia.value),
      biometriaObrigatoriaDesde: biometria.value,
      lembretesDias: textoSeguro(lembretesDias.value, 60).split(',').map((x) => Number(x.trim())),
      versao: `${REGRAS_PADRAO.versao}+local`,
    });
    salvar(); render(); toast('Regra atualizada, prazos recalculados.');
  });
  const bRestaurar = el('button', null, 'Restaurar regra padrão');
  bRestaurar.addEventListener('click', () => {
    estado.regras = validarRegras(REGRAS_PADRAO);
    salvar(); render(); toast('Regra padrão restaurada.');
  });
  botoes.append(bSalvar, bRestaurar);
  sec.append(botoes);
  app.replaceChildren(sec);
}

function render() {
  const rota = location.hash || '#/';
  document.title = rota.startsWith('#/roteiro')
    ? 'Roteiro da visita ao CRAS | CadÚnico em Dia'
    : rota.startsWith('#/regras')
      ? 'Regras de revisão do cadastro | CadÚnico em Dia'
      : 'CadÚnico em Dia: revisão, biometria e lembretes';
  if (rota.startsWith('#/roteiro')) paginaRoteiro();
  else if (rota.startsWith('#/regras')) paginaRegras();
  else paginaPainel();
}
window.addEventListener('hashchange', render);
render();
void persistencia.carregar().then(() => render());
document.getElementById('carregando-inicial')?.remove();
if ('serviceWorker' in navigator) { navigator.serviceWorker.register('./sw.js').catch(() => { /* sem service worker o painel abre igual, apenas sem uso fora de linha */ }); }
