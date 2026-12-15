import { describe, it, expect } from 'vitest';
import {
  REGRAS_PADRAO, FAMILIAS_DEMO, textoSeguro, contemDadoProibido, parseData,
  formatarData, diasEntre, addDias, addMesesComDia, nomeMes, validarRegras,
  grupoRevisao, nivelUrgencia, situacaoFamilia, normalizarComposicao,
  totalPessoas, normalizarFamilia, documentosNecessarios, progressoDocumentos,
  roteiroPresencial, lembretesFamilia, proximosLembretes, filaOrdenada,
  resumoPainel, exportarEstado, validarImportacao, filaCSV, relatorioMarkdown,
  lembretesICS,
} from '../src/lib/cadunico.js';

const HOJE = '2026-12-15';
const familia = (extra = {}) => normalizarFamilia({
  id: 'fam-teste', apelido: 'Família Teste', local: 'CRAS Centro',
  ultimaAtualizacao: '2024-05-15', biometria: 'pendente', canal: 'whatsapp',
  composicao: { adultos: 2, criancas: 2, adolescentes: 0, idosos: 0, criancaNaEscola: true, temPcd: false },
  documentosConferidos: [], ...extra,
});

describe('âncora da dor e grupo/prazo', () => {
  it('maio/2024 → prazo 07/01/2027 (fato da dor)', () => {
    expect(grupoRevisao('2024-05-15').prazo).toBe('2027-01-07');
    expect(grupoRevisao('2024-05-01').prazo).toBe('2027-01-07');
    expect(grupoRevisao('2024-05-31').prazo).toBe('2027-01-07');
  });
  it('grupo nomeado pelo mês do prazo', () => {
    const g = grupoRevisao('2024-05-15');
    expect(g.id).toBe('grupo-2027-01');
    expect(g.rotulo).toContain('janeiro/2027');
    expect(g.faixa).toContain('maio/2024');
  });
  it('mês seguinte desloca o prazo um mês', () => {
    expect(grupoRevisao('2024-06-10').prazo).toBe('2027-02-07');
    expect(grupoRevisao('2025-06-10').prazo).toBe('2028-02-07');
  });
  it('atualização antiga gera prazo vencido', () => {
    const s = situacaoFamilia(familia({ ultimaAtualizacao: '2023-08-05' }), HOJE);
    expect(s.prazo).toBe('2026-04-07');
    expect(s.nivel).toBe('vencido');
    expect(s.diasRestantes).toBeLessThan(0);
  });
  it('data inválida não gera grupo', () => {
    expect(grupoRevisao('2024-13-01')).toBeNull();
    expect(grupoRevisao('lixo')).toBeNull();
    expect(grupoRevisao(null)).toBeNull();
  });
  it('regra editável muda o prazo', () => {
    const g = grupoRevisao('2024-05-15', { mesesCicloRevisao: 24, diaDoPrazo: 10 });
    expect(g.prazo).toBe('2026-05-10');
  });
  it('explicação cita âncora e versão da regra', () => {
    const g = grupoRevisao('2024-05-15');
    expect(g.explicacao).toContain('maio/2024');
    expect(g.explicacao).toContain(REGRAS_PADRAO.versao);
    expect(g.explicacao).toContain('CRAS');
  });
});

describe('datas', () => {
  it('parseData aceita ISO e recusa lixo', () => {
    expect(parseData('2027-01-07')).not.toBeNull();
    expect(parseData('07/01/2027')).toBeNull();
    expect(parseData('2027-02-30')).toBeNull();
    expect(parseData(42)).toBeNull();
  });
  it('formatarData pt-BR', () => {
    expect(formatarData('2027-01-07')).toBe('07/01/2027');
    expect(formatarData('lixo')).toBe('a definir');
  });
  it('diasEntre e addDias', () => {
    expect(diasEntre('2026-12-15', '2027-01-07')).toBe(23);
    expect(addDias('2027-01-07', -7)).toBe('2026-12-31');
    expect(addDias('lixo', 1)).toBeNull();
  });
  it('addMesesComDia com clamp de fim de mês', () => {
    expect(addMesesComDia('2024-05-31', 32, 7)).toBe('2027-01-07');
    expect(addMesesComDia('2024-01-31', 1, 31)).toBe('2024-02-29');
  });
  it('nomeMes', () => {
    expect(nomeMes('2027-01-07')).toBe('janeiro/2027');
    expect(nomeMes('x')).toBe('a definir');
  });
});

describe('urgência e biometria', () => {
  it('níveis por dias restantes', () => {
    expect(nivelUrgencia(-1)).toBe('vencido');
    expect(nivelUrgencia(0)).toBe('urgente');
    expect(nivelUrgencia(30)).toBe('urgente');
    expect(nivelUrgencia(31)).toBe('atencao');
    expect(nivelUrgencia(90)).toBe('atencao');
    expect(nivelUrgencia(91)).toBe('em-dia');
    expect(nivelUrgencia(null)).toBe('sem-data');
  });
  it('família de maio/2024 está urgente em 15/12/2026', () => {
    const s = situacaoFamilia(familia(), HOJE);
    expect(s.diasRestantes).toBe(23);
    expect(s.nivel).toBe('urgente');
  });
  it('biometria pendente antes da obrigatoriedade', () => {
    const s = situacaoFamilia(familia(), HOJE);
    expect(s.biometria.pendente).toBe(true);
    expect(s.biometria.jaObrigatoria).toBe(false);
    expect(s.biometria.obrigatoriaDesde).toBe('2027-01-01');
  });
  it('biometria feita não está pendente', () => {
    expect(situacaoFamilia(familia({ biometria: 'feita' }), HOJE).biometria.pendente).toBe(false);
  });
  it('depois de 01/01/2027 a biometria já é obrigatória', () => {
    expect(situacaoFamilia(familia(), '2027-01-02').biometria.jaObrigatoria).toBe(true);
  });
});

describe('minimização LGPD', () => {
  it('recusa apelido com CPF formatado', () => {
    expect(normalizarFamilia({ apelido: '123.456.789-09', ultimaAtualizacao: '2024-05-15' })).toBeNull();
  });
  it('recusa apelido com 11 dígitos (NIS/telefone)', () => {
    expect(contemDadoProibido('11987654321')).toBe(true);
    expect(normalizarFamilia({ apelido: '11987654321', ultimaAtualizacao: '2024-05-15' })).toBeNull();
  });
  it('recusa e-mail no apelido ou local', () => {
    expect(normalizarFamilia({ apelido: 'a@b.com', ultimaAtualizacao: '2024-05-15' })).toBeNull();
    expect(normalizarFamilia({ apelido: 'Família X', local: 'a@b.com', ultimaAtualizacao: '2024-05-15' })).toBeNull();
  });
  it('aceita apelido/código comum', () => {
    expect(familia().apelido).toBe('Família Teste');
    expect(normalizarFamilia({ apelido: 'CRAS-042', ultimaAtualizacao: '2024-05-15' })).not.toBeNull();
  });
  it('textoSeguro remove controle e corta', () => {
    expect(textoSeguro('a\u0000b  c', 10)).toBe('a b c');
    expect(textoSeguro(null)).toBe('');
  });
  it('exportação não contém campos de documento/contato', () => {
    const json = exportarEstado([{ ...familia(), cpf: '123', nis: '456', telefone: '789' }], REGRAS_PADRAO);
    expect(json).not.toContain('"cpf"');
    expect(json).not.toContain('"nis"');
    expect(json).not.toContain('"telefone"');
  });
});

describe('composição e documentos', () => {
  it('normaliza contagens com clamp', () => {
    const c = normalizarComposicao({ adultos: 0, criancas: 99, idosos: -3 });
    expect(c.adultos).toBe(1);
    expect(c.criancas).toBe(30);
    expect(c.idosos).toBe(0);
  });
  it('totalPessoas soma a composição', () => {
    expect(totalPessoas({ adultos: 2, criancas: 2, adolescentes: 1, idosos: 1 })).toBe(6);
  });
  it('documentos base sempre presentes', () => {
    const ids = documentosNecessarios({ adultos: 1 }).map((d) => d.id);
    expect(ids).toContain('doc-responsavel');
    expect(ids).toContain('comprovante-residencia');
    expect(ids).toContain('biometria');
    expect(ids).not.toContain('certidao-criancas');
  });
  it('criança adiciona certidão; escola adiciona comprovante', () => {
    const ids = documentosNecessarios({ adultos: 1, criancas: 2, criancaNaEscola: true }).map((d) => d.id);
    expect(ids).toContain('certidao-criancas');
    expect(ids).toContain('comprovante-escolar');
  });
  it('idoso, adolescente e PcD adicionam documentos próprios', () => {
    const ids = documentosNecessarios({ adultos: 1, adolescentes: 1, idosos: 1, temPcd: true }).map((d) => d.id);
    expect(ids).toContain('doc-adolescentes');
    expect(ids).toContain('doc-idosos');
    expect(ids).toContain('laudo-pcd');
  });
  it('progresso conta conferidos e faltantes', () => {
    const f = familia({ documentosConferidos: ['doc-responsavel', 'inexistente'] });
    const p = progressoDocumentos(f);
    expect(p.feitos).toBe(1);
    expect(p.faltam.length).toBe(p.total - 1);
  });
});

describe('roteiro e lembretes', () => {
  it('roteiro cita prazo, CRAS e comprovante', () => {
    const passos = roteiroPresencial(familia(), HOJE).join(' ');
    expect(passos).toContain('07/01/2027');
    expect(passos).toContain('CRAS');
    expect(passos).toContain('comprovante');
  });
  it('roteiro inclui biometria quando pendente e omite quando feita', () => {
    expect(roteiroPresencial(familia(), HOJE).join(' ')).toContain('Biometria');
    const feita = roteiroPresencial(familia({ biometria: 'feita' }), HOJE).join(' ');
    expect(feita).not.toContain('coleta da biometria');
  });
  it('lembretes de revisão nos dias da regra', () => {
    const datas = lembretesFamilia(familia(), HOJE).filter((l) => l.tipo === 'revisao').map((l) => l.data);
    expect(datas).toContain('2026-12-08'); // 30 dias antes de 07/01/2027
    expect(datas).toContain('2026-12-31'); // 7 dias antes
    expect(datas).toContain('2027-01-06'); // 1 dia antes
  });
  it('lembretes de biometria só quando pendente', () => {
    expect(lembretesFamilia(familia(), HOJE).some((l) => l.tipo === 'biometria')).toBe(true);
    expect(lembretesFamilia(familia({ biometria: 'feita' }), HOJE).some((l) => l.tipo === 'biometria')).toBe(false);
  });
  it('próximos lembretes exclui passados e ordena', () => {
    const lista = proximosLembretes([familia()], HOJE);
    expect(lista.every((l) => !l.passado)).toBe(true);
    expect(lista[0].data <= lista[lista.length - 1].data).toBe(true);
  });
});

describe('fila, painel e exportações', () => {
  it('fila ordena por prazo mais perto', () => {
    const fila = filaOrdenada(FAMILIAS_DEMO.map(normalizarFamilia), HOJE);
    expect(fila[0].familia.apelido).toContain('Serra Alta');
    expect(fila[fila.length - 1].familia.apelido).toContain('Ipê');
  });
  it('resumo do painel conta níveis e biometria', () => {
    const r = resumoPainel(FAMILIAS_DEMO.map(normalizarFamilia), HOJE);
    expect(r.total).toBe(4);
    expect(r.vencido).toBe(1);
    expect(r.urgente).toBe(1);
    expect(r.biometriaPendente).toBe(3);
  });
  it('CSV tem cabeçalho, prazo e escapa fórmula', () => {
    const csv = filaCSV([familia({ apelido: '=2+2' })], HOJE);
    expect(csv).toContain('prazo_revisao');
    expect(csv).toContain('07/01/2027');
    expect(csv).toContain("'=2+2");
  });
  it('relatório Markdown cita regra e minimização', () => {
    const md = relatorioMarkdown([familia()], HOJE);
    expect(md).toContain(REGRAS_PADRAO.versao);
    expect(md).toContain('minimização LGPD');
    expect(md).toContain('07/01/2027');
  });
  it('ICS gera eventos com UID e DTSTART', () => {
    const ics = lembretesICS([familia()], HOJE);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('@cadunico-em-dia');
    expect(ics).toContain('\r\n');
  });
  it('importação válida ida e volta', () => {
    const v = validarImportacao(JSON.parse(exportarEstado([familia()], REGRAS_PADRAO)));
    expect(v.ok).toBe(true);
    expect(v.familias[0].apelido).toBe('Família Teste');
  });
  it('importação recusa família com CPF e lixo estrutural', () => {
    expect(validarImportacao(null).ok).toBe(false);
    expect(validarImportacao({ familias: 'x' }).ok).toBe(false);
    expect(validarImportacao({ familias: [{ apelido: '123.456.789-09', ultimaAtualizacao: '2024-05-15' }] }).ok).toBe(false);
  });
  it('validarRegras cai no padrão com lixo e aceita edição sã', () => {
    expect(validarRegras(null).mesesCicloRevisao).toBe(32);
    expect(validarRegras({ mesesCicloRevisao: 999 }).mesesCicloRevisao).toBe(32);
    expect(validarRegras({ mesesCicloRevisao: 24 }).mesesCicloRevisao).toBe(24);
    expect(validarRegras({ lembretesDias: [7, 7, -1, 'x'] }).lembretesDias).toEqual([7]);
  });
  it('demo é fictícia e normalizável', () => {
    for (const f of FAMILIAS_DEMO) {
      expect(f.apelido).toContain('(demo)');
      expect(normalizarFamilia(f)).not.toBeNull();
    }
  });
});
