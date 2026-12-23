import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  contemDadoProibido, exportarEstado, filaCSV, lembretesICS,
  normalizarFamilia, relatorioMarkdown, roteiroPresencial,
  situacaoFamilia, validarImportacao,
} from "../src/lib/cadunico.js";

// ESP-14 (23/12/2026): fecha as camadas que a matriz ainda nomeava.
// Snapshot deterministico das saidas, jornada completa de uso em
// linguagem simples, sondas de pentest interno e compatibilidade.
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const HOJE = "2026-12-15";
const familia = () => normalizarFamilia({
  id: "fam-teste", apelido: "Familia Teste", local: "CRAS Centro",
  ultimaAtualizacao: "2024-05-15", biometria: "pendente", canal: "whatsapp",
  composicao: { adultos: 2, criancas: 2, adolescentes: 0, idosos: 0, criancaNaEscola: true, temPcd: false },
  documentosConferidos: [],
});

describe("ESP-14 snapshot das saidas", () => {
  it("CSV da fila e deterministico, linha a linha", () => {
    expect(filaCSV([familia()], HOJE)).toBe(
      "apelido;local_cras;ultima_atualizacao;grupo;prazo_revisao;dias_restantes;situacao;biometria;canal_lembrete;pessoas;documentos_faltando\n" +
      '\"Familia Teste\";\"CRAS Centro\";\"15/05/2024\";\"Grupo do prazo de janeiro/2027\";\"07/01/2027\";\"23\";\"Urgente — até 30 dias\";\"pendente\";\"whatsapp\";\"4\";\"7\"',
    );
  });

  it("Markdown e ICS carregam prazo, grupo e lembretes", () => {
    const md = relatorioMarkdown([familia()], HOJE);
    expect(md).toContain("prazo: **07/01/2027** (23 dia(s))");
    expect(md).toContain("Sem CPF, NIS, nome completo ou contato");
    const ics = lembretesICS([familia()], HOJE);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("UID:fam-teste-revisao-2027-01-06@cadunico-em-dia");
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
  });
});

describe("ESP-14 usabilidade: jornada completa em linguagem simples", () => {
  it("da familia cadastrada ao roteiro presencial, sem jargao solto", () => {
    const f = familia();
    const situacao = situacaoFamilia(f, HOJE);
    expect(situacao.prazo).toBe("2027-01-07");
    const roteiro = roteiroPresencial(f, HOJE);
    expect(roteiro.length).toBeGreaterThanOrEqual(6);
    expect(roteiro[0]).toContain("Confira o prazo: 07/01/2027");
    expect(roteiro.join(" ")).toContain("Vá ao CRAS");
    expect(roteiro.join(" ")).toContain("Guarde o comprovante");
    const estado = exportarEstado([f]);
    const volta = validarImportacao(JSON.parse(estado));
    expect(volta.ok).toBe(true);
  });
});

describe("ESP-14 pentest interno: entrada hostil nao passa", () => {
  it("dado proibido e importacao hostil sao recusados", () => {
    expect(contemDadoProibido("123.456.789-09")).toBe(true);
    expect(validarImportacao(null).ok).toBe(false);
    expect(validarImportacao({ versao: 99, familias: "x" }).ok).toBe(false);
    expect(validarImportacao({ versao: 1, familias: [{ apelido: "123.456.789-09" }] }).ok).toBe(false);
  });

  it("formula de planilha no apelido sai neutralizada no CSV", () => {
    const hostil = normalizarFamilia({ ...familia(), apelido: "=2+5+cmd" });
    expect(filaCSV([hostil], HOJE)).toContain("\"'=2+5+cmd\"");
  });
});

describe("ESP-14 compatibilidade e responsivo", () => {
  it("viewport, breakpoint movel e impressao no artefato", () => {
    const html = readFileSync(join(RAIZ, "index.html"), "utf8");
    expect(html).toContain('name="viewport"');
    expect(html).toContain("width=device-width");
    const css = readFileSync(join(RAIZ, "src/styles.css"), "utf8") + readFileSync(join(RAIZ, "elevacao-a11y.css"), "utf8");
    expect(css).toContain("@media(max-width:640px)");
    expect(css).toContain("@media print");
    expect(css).toContain("prefers-reduced-motion");
  });
});
