// Elevação onda 11 (16/12/2026): guarda anti-innerHTML dinâmico,
// anti-monolito de UI em src (>800 linhas) e frescor de dados (A87/A88/A89).
// Pausa de design 10:26: nenhum arquivo de interface alterado nesta onda.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const RAIZ = process.cwd();
const SRC = join(RAIZ, "src");

function arquivos(dir) {
  const out = [];
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) out.push(...arquivos(caminho));
    else if (/\.(js|mjs|ts|tsx|jsx|html)$/.test(nome) && !/\.test\./.test(nome)) out.push(caminho);
  }
  return out;
}

describe("elevação — innerHTML seguro e monolito de UI", () => {
  it("nenhum innerHTML/outerHTML/document.write/dangerouslySetInnerHTML em src", () => {
    for (const arquivo of arquivos(SRC)) {
      const codigo = readFileSync(arquivo, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "");
      expect(codigo, arquivo).not.toMatch(/\.(innerHTML|outerHTML)\s*\+?=/);
      expect(codigo, arquivo).not.toMatch(/document\.write\s*\(/);
      expect(codigo, arquivo).not.toContain("dangerouslySetInnerHTML");
    }
  });

  it("nenhum arquivo de código em src acima de 800 linhas", () => {
    for (const arquivo of arquivos(SRC)) {
      const linhas = readFileSync(arquivo, "utf8").split("\n").length;
      expect(linhas, arquivo).toBeLessThanOrEqual(800);
    }
  });
});

describe("elevação — frescor de dados", () => {
  it("regras embarcadas têm fonteData dentro do teto de 180 dias", async () => {
    const mod = await import("../src/lib/cadunico.js");
    const regras = mod.REGRAS_PADRAO;
    const fonte = regras?.fonteData
      ?? readFileSync(join(SRC, "lib", "cadunico.js"), "utf8").match(/fonteData:\s*'(\d{4}-\d{2}-\d{2})'/)?.[1];
    expect(fonte).toBeTruthy();
    const idadeDias = (Date.now() - Date.parse(fonte)) / 86400000;
    expect(idadeDias).toBeGreaterThanOrEqual(0);
    expect(idadeDias).toBeLessThanOrEqual(180);
  });
});


describe("elevação — trava anti-dado-pessoal e data válida (mutantes onda 11)", () => {
  it("NIS/telefone longo é dado proibido; data inexistente é rejeitada", async () => {
    const { contemDadoProibido, parseData } = await import("../src/lib/cadunico.js");
    expect(contemDadoProibido("telefone 11 98765 4321")).toBe(true);
    expect(parseData("2026-02-30")).toBeNull();
    expect(parseData("2026-13-01")).toBeNull();
    expect(parseData("2026-12-16")).not.toBeNull();
  });
});
