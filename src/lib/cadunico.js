// CadÚnico em Dia — lógica pura (sem DOM, sem rede, sem coleta).
//
// DOR (análise de mercado de 13/12/2026): a biometria vira obrigatória no
// CadÚnico em 01/01/2027 e a revisão cadastral tem prazos por grupo
// (07/01/2027 para quem atualizou em maio/2024) — a família só descobre
// no bloqueio do benefício.
//
// HONESTIDADE DAS REGRAS: só dois fatos são tratados como dados da dor —
// (1) biometria obrigatória desde 01/01/2027; (2) quem atualizou em
// maio/2024 tem prazo de revisão em 07/01/2027. Todo o resto é REGRA
// EMBARCADA VERSIONADA E EDITÁVEL (ciclo em meses + dia do prazo),
// ancorada nesse exemplo: maio/2024 + 32 meses, dia 7 = 07/01/2027.
// Prefeitura/CRAS/ONG ajusta a regra na tela "Regras e fontes" quando o
// calendário oficial local for publicado. Nada aqui é regra oficial nem
// substitui a confirmação no CRAS.
//
// LGPD — MINIMIZAÇÃO DECLARADA: o cadastro local guarda só apelido/código
// da família (nunca CPF, NIS, nome completo, telefone ou endereço),
// contagens da composição, data da última atualização, situação da
// biometria e canal de lembrete preferido (sem o número/contato).
// Tudo fica no aparelho (localStorage); nada é enviado a servidor algum.

/**
 * @typedef {{ versao: string, fonteData: string, fonte: string,
 *   biometriaObrigatoriaDesde: string, mesesCicloRevisao: number,
 *   diaDoPrazo: number, ancoraAtualizacao: string, lembretesDias: number[] }} Regras
 */
/** @type {Readonly<Regras>} */
export const REGRAS_PADRAO = Object.freeze({
  versao: '2026-12-13.1',
  fonteData: '2026-12-13',
  fonte: 'Análise de mercado de 13/12/2026: biometria obrigatória no CadÚnico em 01/01/2027; revisão cadastral com prazo por grupo — 07/01/2027 para quem atualizou em maio/2024.',
  biometriaObrigatoriaDesde: '2027-01-01',
  mesesCicloRevisao: 32,
  diaDoPrazo: 7,
  ancoraAtualizacao: '2024-05',
  ancoraPrazo: '2027-01-07',
  lembretesDias: [90, 60, 30, 7, 1],
});

export const BIOMETRIA_STATUS = ['feita', 'pendente', 'nao-sabe'];
export const CANAIS_LEMBRETE = ['presencial', 'telefone', 'whatsapp', 'visita'];
export const LIMITE_FAMILIAS = 500;

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

// ---------- texto seguro / minimização ----------
export function textoSeguro(valor, max = 80) {
  if (typeof valor !== 'string') return '';
  return valor.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

/** Detecta documento/contato que NUNCA deve ser guardado (minimização). */
export function contemDadoProibido(texto) {
  if (typeof texto !== 'string') return false;
  const digitos = texto.replace(/\D/g, '');
  if (/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/.test(texto)) return true; // CPF formatado ou cru
  if (digitos.length >= 11) return true; // NIS/telefone longo
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(texto)) return true; // e-mail
  return false;
}

// ---------- datas (ISO yyyy-mm-dd, UTC, sem fuso) ----------
export function parseData(iso) {
  if (typeof iso !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const [ano, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return null;
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  if (d.getUTCFullYear() !== ano || d.getUTCMonth() !== mes - 1 || d.getUTCDate() !== dia) return null;
  return d;
}
export function paraISO(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}
export function formatarData(iso) {
  const d = parseData(iso);
  if (!d) return 'a definir';
  return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
}
export function diasEntre(deISO, ateISO) {
  const a = parseData(deISO); const b = parseData(ateISO);
  if (!a || !b) return null;
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}
export function addDias(iso, dias) {
  const d = parseData(iso);
  if (!d || !Number.isFinite(dias)) return null;
  d.setUTCDate(d.getUTCDate() + Math.trunc(dias));
  return paraISO(d);
}
/** Soma meses ao ano-mês e fixa o dia (clamp no último dia do mês). */
export function addMesesComDia(iso, meses, diaFixo) {
  const d = parseData(iso);
  if (!d || !Number.isFinite(meses) || !Number.isFinite(diaFixo)) return null;
  const total = d.getUTCFullYear() * 12 + d.getUTCMonth() + Math.trunc(meses);
  const ano = Math.floor(total / 12); const mes = total % 12;
  const ultimoDia = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
  const dia = Math.min(Math.max(1, Math.trunc(diaFixo)), ultimoDia);
  return paraISO(new Date(Date.UTC(ano, mes, dia)));
}
export function nomeMes(iso) {
  const d = parseData(iso);
  return d ? `${MESES[d.getUTCMonth()]}/${d.getUTCFullYear()}` : 'a definir';
}

// ---------- regras editáveis ----------
export function validarRegras(bruto) {
  const base = { ...REGRAS_PADRAO, lembretesDias: [...REGRAS_PADRAO.lembretesDias] };
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return base;
  const meses = Number(bruto.mesesCicloRevisao);
  if (Number.isInteger(meses) && meses >= 6 && meses <= 60) base.mesesCicloRevisao = meses;
  const dia = Number(bruto.diaDoPrazo);
  if (Number.isInteger(dia) && dia >= 1 && dia <= 28) base.diaDoPrazo = dia;
  if (parseData(bruto.biometriaObrigatoriaDesde)) base.biometriaObrigatoriaDesde = bruto.biometriaObrigatoriaDesde;
  if (Array.isArray(bruto.lembretesDias)) {
    const dias = [...new Set(bruto.lembretesDias.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 365))]
      .sort((a, b) => b - a).slice(0, 8);
    if (dias.length) base.lembretesDias = dias;
  }
  const versao = textoSeguro(bruto.versao, 30);
  if (versao) base.versao = versao;
  return base;
}

// ---------- grupo e prazo de revisão ----------
export function grupoRevisao(ultimaAtualizacao, regrasBrutas) {
  const regras = validarRegras(regrasBrutas);
  const atualizacao = parseData(ultimaAtualizacao);
  if (!atualizacao) return null;
  const prazo = addMesesComDia(ultimaAtualizacao, regras.mesesCicloRevisao, regras.diaDoPrazo);
  const dPrazo = parseData(prazo);
  const id = `grupo-${dPrazo.getUTCFullYear()}-${String(dPrazo.getUTCMonth() + 1).padStart(2, '0')}`;
  return {
    id,
    rotulo: `Grupo do prazo de ${nomeMes(prazo)}`,
    prazo,
    ultimaAtualizacao,
    faixa: `quem atualizou em ${nomeMes(ultimaAtualizacao)}`,
    regraVersao: regras.versao,
    explicacao: `Prazo calculado pela regra embarcada v${regras.versao}: mês da última atualização + ${regras.mesesCicloRevisao} meses, dia ${regras.diaDoPrazo} (âncora conhecida: maio/2024 → 07/01/2027). Confirme o calendário oficial no CRAS.`,
  };
}

export function nivelUrgencia(diasRestantes) {
  if (diasRestantes === null || diasRestantes === undefined) return 'sem-data';
  if (diasRestantes < 0) return 'vencido';
  if (diasRestantes <= 30) return 'urgente';
  if (diasRestantes <= 90) return 'atencao';
  return 'em-dia';
}
export const ROTULO_NIVEL = {
  vencido: 'Prazo vencido — risco de bloqueio',
  urgente: 'Urgente — até 30 dias',
  atencao: 'Atenção — até 90 dias',
  'em-dia': 'Em dia',
  'sem-data': 'Sem data de atualização',
};

export function situacaoFamilia(familia, hojeISO, regrasBrutas) {
  const regras = validarRegras(regrasBrutas);
  const hoje = parseData(hojeISO) ? hojeISO : paraISO(new Date());
  const grupo = familia ? grupoRevisao(familia.ultimaAtualizacao, regras) : null;
  const diasRestantes = grupo ? diasEntre(hoje, grupo.prazo) : null;
  const biometriaStatus = familia && BIOMETRIA_STATUS.includes(familia.biometria) ? familia.biometria : 'nao-sabe';
  const diasBiometria = diasEntre(hoje, regras.biometriaObrigatoriaDesde);
  return {
    grupo,
    prazo: grupo?.prazo ?? null,
    diasRestantes,
    nivel: nivelUrgencia(diasRestantes),
    biometria: {
      status: biometriaStatus,
      obrigatoriaDesde: regras.biometriaObrigatoriaDesde,
      jaObrigatoria: diasBiometria !== null && diasBiometria <= 0,
      diasParaObrigatoriedade: diasBiometria,
      pendente: biometriaStatus !== 'feita',
    },
  };
}

// ---------- família (minimização) ----------
function inteiroNaFaixa(valor, min, max, padrao) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return padrao;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}
export function normalizarComposicao(bruto) {
  const c = bruto && typeof bruto === 'object' ? bruto : {};
  return {
    adultos: inteiroNaFaixa(c.adultos, 1, 30, 1),
    criancas: inteiroNaFaixa(c.criancas, 0, 30, 0),
    adolescentes: inteiroNaFaixa(c.adolescentes, 0, 30, 0),
    idosos: inteiroNaFaixa(c.idosos, 0, 30, 0),
    criancaNaEscola: c.criancaNaEscola === true,
    temPcd: c.temPcd === true,
  };
}
export function totalPessoas(composicao) {
  const c = normalizarComposicao(composicao);
  return c.adultos + c.criancas + c.adolescentes + c.idosos;
}
/** Retorna a família normalizada ou null (apelido com CPF/NIS/e-mail é recusado). */
export function normalizarFamilia(bruto) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
  const apelido = textoSeguro(bruto.apelido, 60);
  if (!apelido || contemDadoProibido(apelido)) return null;
  const local = textoSeguro(bruto.local, 80);
  if (contemDadoProibido(local)) return null;
  const ultimaAtualizacao = parseData(bruto.ultimaAtualizacao) ? bruto.ultimaAtualizacao : null;
  if (!ultimaAtualizacao) return null;
  const idBruto = textoSeguro(bruto.id, 40);
  return {
    id: /^[a-zA-Z0-9-]{1,40}$/.test(idBruto) ? idBruto : `fam-${Math.abs(hashTexto(apelido + ultimaAtualizacao))}`,
    apelido,
    local,
    ultimaAtualizacao,
    biometria: BIOMETRIA_STATUS.includes(bruto.biometria) ? bruto.biometria : 'nao-sabe',
    canal: CANAIS_LEMBRETE.includes(bruto.canal) ? bruto.canal : 'presencial',
    composicao: normalizarComposicao(bruto.composicao),
    documentosConferidos: Array.isArray(bruto.documentosConferidos)
      ? [...new Set(bruto.documentosConferidos.filter((x) => typeof x === 'string').map((x) => textoSeguro(x, 40)))].slice(0, 30)
      : [],
  };
}
function hashTexto(s) {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

// ---------- documentos por composição ----------
export function documentosNecessarios(composicaoBruta) {
  const c = normalizarComposicao(composicaoBruta);
  const docs = [
    { id: 'doc-responsavel', titulo: 'Documento com foto da pessoa responsável pela família', detalhe: 'Levar o documento físico — aqui nunca se digita número de documento.' },
    { id: 'cpf-membros', titulo: 'CPF de todas as pessoas da família (documento físico)', detalhe: 'Confira se todos têm CPF; se alguém não tiver, pergunte no CRAS como regularizar antes do prazo.' },
    { id: 'comprovante-residencia', titulo: 'Comprovante de residência recente', detalhe: 'Conta de luz/água ou declaração aceita pelo CRAS do município — confirme a lista local.' },
    { id: 'comprovante-renda', titulo: 'Comprovantes de renda de quem trabalha', detalhe: 'Carteira de trabalho, contracheque ou declaração de renda informal, conforme o caso.' },
  ];
  if (c.criancas > 0) {
    docs.push({ id: 'certidao-criancas', titulo: `Certidão de nascimento das crianças (${c.criancas})`, detalhe: 'Uma para cada criança da composição.' });
  }
  if (c.adolescentes > 0) {
    docs.push({ id: 'doc-adolescentes', titulo: `Documento dos adolescentes (${c.adolescentes})`, detalhe: 'Certidão de nascimento ou documento com foto, se já tiver.' });
  }
  if (c.criancaNaEscola) {
    docs.push({ id: 'comprovante-escolar', titulo: 'Comprovante de matrícula/frequência escolar', detalhe: 'Para crianças e adolescentes em idade escolar.' });
  }
  if (c.idosos > 0) {
    docs.push({ id: 'doc-idosos', titulo: `Documento com foto das pessoas idosas (${c.idosos})`, detalhe: 'E comprovante de benefício/aposentadoria, se receber.' });
  }
  if (c.temPcd) {
    docs.push({ id: 'laudo-pcd', titulo: 'Laudo ou documento da pessoa com deficiência', detalhe: 'Leve o laudo que a família já tiver; não é preciso enviar cópia para este app.' });
  }
  docs.push({ id: 'biometria', titulo: 'Biometria da pessoa responsável', detalhe: 'Obrigatória a partir de 01/01/2027 (regra embarcada). Pergunte no CRAS onde coletar, se ainda não fez.' });
  return docs;
}
export function progressoDocumentos(familia) {
  const docs = documentosNecessarios(familia?.composicao);
  const conferidos = new Set(familia?.documentosConferidos ?? []);
  const feitos = docs.filter((d) => conferidos.has(d.id)).length;
  return { total: docs.length, feitos, faltam: docs.filter((d) => !conferidos.has(d.id)).map((d) => d.id) };
}

// ---------- roteiro presencial ----------
export function roteiroPresencial(familia, hojeISO, regrasBrutas) {
  const s = situacaoFamilia(familia, hojeISO, regrasBrutas);
  const docs = documentosNecessarios(familia?.composicao);
  const passos = [
    `Confira o prazo: ${s.prazo ? formatarData(s.prazo) : 'a definir'} (${s.grupo?.rotulo ?? 'grupo a definir'}). Não espere o bloqueio do benefício para agir.`,
    'Separe os documentos da lista e confira um por um antes de sair de casa.',
    `Vá ao CRAS${familia?.local ? ` (${familia.local})` : ' do seu município'} e peça a revisão/atualização do Cadastro Único da família.`,
    'Na hora, confirme: a data da revisão ficou registrada? Qual é o próximo prazo? Peça o comprovante/atendimento por escrito.',
  ];
  if (s.biometria.pendente) {
    passos.splice(3, 0, `Biometria: ${s.biometria.status === 'nao-sabe' ? 'pergunte se a biometria da pessoa responsável já está coletada' : 'faça a coleta da biometria'} — ela vira obrigatória em ${formatarData(s.biometria.obrigatoriaDesde)}.`);
  }
  passos.push('Guarde o comprovante em casa e anote aqui a nova data de atualização — o próximo prazo é recalculado na hora.');
  passos.push(`Documentos desta família: ${docs.length} itens (${docs.map((d) => d.titulo).join('; ')}).`);
  return passos;
}

// ---------- lembretes ----------
export function lembretesFamilia(familia, hojeISO, regrasBrutas) {
  const regras = validarRegras(regrasBrutas);
  const hoje = parseData(hojeISO) ? hojeISO : paraISO(new Date());
  const s = situacaoFamilia(familia, hoje, regras);
  const lista = [];
  if (s.prazo) {
    for (const dias of regras.lembretesDias) {
      const data = addDias(s.prazo, -dias);
      lista.push({
        data, tipo: 'revisao', diasAntes: dias,
        titulo: dias === 0 ? 'Prazo de revisão do CadÚnico é hoje' : `Faltam ${dias} dia(s) para o prazo de revisão do CadÚnico`,
        detalhe: `Prazo ${formatarData(s.prazo)} (${s.grupo.rotulo}). Canal preferido: ${familia?.canal ?? 'presencial'}.`,
        passado: diasEntre(hoje, data) < 0,
      });
    }
  }
  if (s.biometria.pendente) {
    for (const dias of [30, 7]) {
      const data = addDias(regras.biometriaObrigatoriaDesde, -dias);
      lista.push({
        data, tipo: 'biometria', diasAntes: dias,
        titulo: `Biometria obrigatória em ${dias} dia(s)`,
        detalhe: `A partir de ${formatarData(regras.biometriaObrigatoriaDesde)} a biometria é obrigatória. Situação registrada: ${s.biometria.status}.`,
        passado: diasEntre(hoje, data) < 0,
      });
    }
  }
  return lista.sort((a, b) => a.data.localeCompare(b.data));
}
export function proximosLembretes(familias, hojeISO, regrasBrutas, limite = 20) {
  const hoje = parseData(hojeISO) ? hojeISO : paraISO(new Date());
  const todos = [];
  for (const f of Array.isArray(familias) ? familias : []) {
    for (const l of lembretesFamilia(f, hoje, regrasBrutas)) {
      if (!l.passado) todos.push({ ...l, familiaId: f.id, apelido: f.apelido });
    }
  }
  return todos.sort((a, b) => a.data.localeCompare(b.data)).slice(0, Math.max(0, limite));
}

// ---------- fila / painel ----------
export function filaOrdenada(familias, hojeISO, regrasBrutas) {
  const hoje = parseData(hojeISO) ? hojeISO : paraISO(new Date());
  return (Array.isArray(familias) ? familias : [])
    .map((f) => ({ familia: f, situacao: situacaoFamilia(f, hoje, regrasBrutas) }))
    .sort((a, b) => (a.situacao.diasRestantes ?? 1e9) - (b.situacao.diasRestantes ?? 1e9));
}
export function resumoPainel(familias, hojeISO, regrasBrutas) {
  const fila = filaOrdenada(familias, hojeISO, regrasBrutas);
  const resumo = { total: fila.length, vencido: 0, urgente: 0, atencao: 0, 'em-dia': 0, biometriaPendente: 0, documentosFaltando: 0 };
  for (const item of fila) {
    if (resumo[item.situacao.nivel] !== undefined) resumo[item.situacao.nivel] += 1;
    if (item.situacao.biometria.pendente) resumo.biometriaPendente += 1;
    resumo.documentosFaltando += progressoDocumentos(item.familia).faltam.length;
  }
  return resumo;
}

// ---------- exportar / importar (sem dado sensível) ----------
export function exportarEstado(familias, regrasBrutas) {
  const regras = validarRegras(regrasBrutas);
  const limpas = (Array.isArray(familias) ? familias : []).map(normalizarFamilia).filter(Boolean).slice(0, LIMITE_FAMILIAS);
  return JSON.stringify({ app: 'cadunico-em-dia', versao: 1, regras, familias: limpas }, null, 2);
}
export function validarImportacao(bruto) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return { ok: false, erro: 'Arquivo inválido: esperado um objeto JSON do CadÚnico em Dia.' };
  if (!Array.isArray(bruto.familias)) return { ok: false, erro: 'Arquivo inválido: lista de famílias ausente.' };
  if (bruto.familias.length > LIMITE_FAMILIAS) return { ok: false, erro: `Limite de ${LIMITE_FAMILIAS} famílias por arquivo.` };
  const familias = [];
  for (const item of bruto.familias) {
    const f = normalizarFamilia(item);
    if (!f) return { ok: false, erro: 'Uma família foi recusada (apelido com documento/contato ou data inválida) — minimização LGPD.' };
    familias.push(f);
  }
  return { ok: true, familias, regras: validarRegras(bruto.regras) };
}
function celulaCSV(valor) {
  let s = textoSeguro(String(valor ?? ''), 200);
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // anti-injeção de fórmula
  return `"${s.replace(/"/g, '""')}"`;
}
export function filaCSV(familias, hojeISO, regrasBrutas) {
  const linhas = [['apelido', 'local_cras', 'ultima_atualizacao', 'grupo', 'prazo_revisao', 'dias_restantes', 'situacao', 'biometria', 'canal_lembrete', 'pessoas', 'documentos_faltando'].join(';')];
  for (const { familia: f, situacao: s } of filaOrdenada(familias, hojeISO, regrasBrutas)) {
    linhas.push([
      celulaCSV(f.apelido), celulaCSV(f.local), celulaCSV(formatarData(f.ultimaAtualizacao)),
      celulaCSV(s.grupo?.rotulo ?? ''), celulaCSV(formatarData(s.prazo)),
      celulaCSV(s.diasRestantes ?? ''), celulaCSV(ROTULO_NIVEL[s.nivel]),
      celulaCSV(f.biometria), celulaCSV(f.canal), celulaCSV(totalPessoas(f.composicao)),
      celulaCSV(progressoDocumentos(f).faltam.length),
    ].join(';'));
  }
  return linhas.join('\n');
}
export function relatorioMarkdown(familias, hojeISO, regrasBrutas) {
  const regras = validarRegras(regrasBrutas);
  const hoje = parseData(hojeISO) ? hojeISO : paraISO(new Date());
  const r = resumoPainel(familias, hoje, regras);
  const linhas = [
    '# CadÚnico em Dia — fila de revisão cadastral',
    '',
    `Gerado em ${formatarData(hoje)} · Regra embarcada v${regras.versao} (fonte-data ${formatarData(regras.fonteData)}) · Biometria obrigatória desde ${formatarData(regras.biometriaObrigatoriaDesde)}`,
    '',
    `Famílias: ${r.total} · vencidas: ${r.vencido} · urgentes (≤30d): ${r.urgente} · atenção (≤90d): ${r.atencao} · em dia: ${r['em-dia']} · biometria pendente: ${r.biometriaPendente}`,
    '',
    '> Sem CPF, NIS, nome completo ou contato — só apelido/código (minimização LGPD). Confirme o calendário oficial no CRAS.',
    '',
  ];
  for (const { familia: f, situacao: s } of filaOrdenada(familias, hoje, regras)) {
    linhas.push(`## ${f.apelido}${f.local ? ` — ${f.local}` : ''}`);
    linhas.push(`- Última atualização: ${formatarData(f.ultimaAtualizacao)} · ${s.grupo?.rotulo ?? 'grupo a definir'} · prazo: **${formatarData(s.prazo)}** (${s.diasRestantes} dia(s)) · ${ROTULO_NIVEL[s.nivel]}`);
    linhas.push(`- Biometria: ${f.biometria} · Canal de lembrete: ${f.canal} · Pessoas: ${totalPessoas(f.composicao)} · Documentos faltando: ${progressoDocumentos(f).faltam.length}`);
    linhas.push('');
  }
  return linhas.join('\n');
}
function escaparICS(texto) {
  return String(texto ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}
export function lembretesICS(familias, hojeISO, regrasBrutas) {
  const hoje = parseData(hojeISO) ? hojeISO : paraISO(new Date());
  const carimbo = `${hoje.replace(/-/g, '')}T120000Z`;
  const linhas = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CadUnico em Dia//Lembretes//PT-BR', 'CALSCALE:GREGORIAN'];
  for (const l of proximosLembretes(familias, hoje, regrasBrutas, 500)) {
    linhas.push('BEGIN:VEVENT',
      `UID:${l.familiaId}-${l.tipo}-${l.data}@cadunico-em-dia`,
      `DTSTAMP:${carimbo}`,
      `DTSTART;VALUE=DATE:${l.data.replace(/-/g, '')}`,
      `SUMMARY:${escaparICS(`${l.apelido}: ${l.titulo}`)}`,
      `DESCRIPTION:${escaparICS(l.detalhe)}`,
      'END:VEVENT');
  }
  linhas.push('END:VCALENDAR');
  return linhas.join('\r\n');
}

// ---------- demo fictícia ----------
export const FAMILIAS_DEMO = [
  { id: 'demo-1', apelido: 'Família Girassol (demo)', local: 'CRAS Centro (demo)', ultimaAtualizacao: '2024-05-15', biometria: 'pendente', canal: 'whatsapp', composicao: { adultos: 2, criancas: 2, adolescentes: 0, idosos: 0, criancaNaEscola: true, temPcd: false }, documentosConferidos: ['doc-responsavel'] },
  { id: 'demo-2', apelido: 'Família Rio Claro (demo)', local: 'CRAS Norte (demo)', ultimaAtualizacao: '2024-11-20', biometria: 'nao-sabe', canal: 'presencial', composicao: { adultos: 1, criancas: 0, adolescentes: 1, idosos: 1, criancaNaEscola: true, temPcd: false }, documentosConferidos: [] },
  { id: 'demo-3', apelido: 'Família Ipê Amarelo (demo)', local: 'ONG Parceira (demo)', ultimaAtualizacao: '2025-06-10', biometria: 'feita', canal: 'telefone', composicao: { adultos: 2, criancas: 1, adolescentes: 0, idosos: 0, criancaNaEscola: false, temPcd: true }, documentosConferidos: ['doc-responsavel', 'cpf-membros', 'comprovante-residencia'] },
  { id: 'demo-4', apelido: 'Família Serra Alta (demo)', local: 'CRAS Sul (demo)', ultimaAtualizacao: '2023-08-05', biometria: 'pendente', canal: 'visita', composicao: { adultos: 1, criancas: 3, adolescentes: 0, idosos: 0, criancaNaEscola: true, temPcd: false }, documentosConferidos: [] },
];
