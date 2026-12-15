// Fuzzing (A46): entrada hostil nunca quebra nem fura a minimização LGPD.
import { normalizarFamilia, validarImportacao, exportarEstado, grupoRevisao,
  situacaoFamilia, documentosNecessarios, roteiroPresencial, lembretesFamilia,
  filaCSV, relatorioMarkdown, lembretesICS, validarRegras } from '../src/lib/cadunico.js';
let seed = 20261215; const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const ALF = 'abc019 .-/()@<>"\'\u0000áéç'; const lixo = (m = 80) => Array.from({ length: Math.floor(rand() * m) }, () => ALF[Math.floor(rand() * ALF.length)]).join('');
const valor = () => { const r = rand(); return r < .5 ? lixo() : r < .65 ? Math.floor(rand() * 1e9) : r < .75 ? null : r < .85 ? { apelido: lixo(8) } : [lixo(8)]; };
let falhas = 0;
for (let i = 0; i < 2000; i++) {
  try {
    const f = normalizarFamilia({
      apelido: rand() < .3 ? '123.456.789-09' : lixo(30),
      local: lixo(30), ultimaAtualizacao: rand() < .7 ? '2024-05-15' : lixo(12),
      biometria: lixo(10), canal: lixo(10),
      composicao: { adultos: rand() * 40 - 5, criancas: rand() * 40, adolescentes: valor(), idosos: valor(), criancaNaEscola: rand() < .5, temPcd: rand() < .5 },
      cpf: lixo(11), telefone: lixo(11),
    });
    if (f && /\d{11}/.test(f.apelido.replace(/\D/g, ''))) throw new Error('apelido com documento aceito');
    const familias = f ? [f] : [];
    const exp = exportarEstado(familias, valor());
    if (exp.includes('"cpf"') || exp.includes('"telefone"')) throw new Error('exportou campo proibido');
    grupoRevisao(lixo(12), valor());
    situacaoFamilia(f, lixo(12), valor());
    documentosNecessarios(valor());
    if (f) { roteiroPresencial(f, '2026-12-15', valor()); lembretesFamilia(f, '2026-12-15', valor()); }
    filaCSV(familias, '2026-12-15', valor());
    relatorioMarkdown(familias, '2026-12-15', valor());
    lembretesICS(familias, '2026-12-15', valor());
    validarImportacao(valor()); validarRegras(valor());
  } catch (e) { falhas++; console.error('FUZZ FALHOU:', e.message); }
}
if (falhas) { console.error(`FUZZ: ${falhas} falha(s)`); process.exit(1); }
console.log('FUZZ OK: 2000 iterações sem crash nem furo na minimização LGPD.');
