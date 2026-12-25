// ESP-14 (2026-12-25): tabela de decisao do nivel de urgencia do prazo
// de revisao cadastral. Condicoes: dias restantes ausente, vencido,
// ate 30, de 31 a 90, acima de 90. Colunas viaveis: 5, incluindo as
// fronteiras 0, 30, 31, 90 e 91. Todas exercidas. Cobertura: 5 de 5.
import { describe, expect, it } from "vitest";
import { nivelUrgencia } from "../src/lib/cadunico.js";

describe("tabela de decisao: nivelUrgencia", () => {
  const colunas = [
    [null, "sem-data"], [undefined, "sem-data"],
    [-1, "vencido"], [0, "urgente"], [30, "urgente"],
    [31, "atencao"], [90, "atencao"], [91, "em-dia"], [365, "em-dia"],
  ];
  for (const [dias, esperado] of colunas) {
    it(`${String(dias)} dias da ${esperado}`, () => {
      expect(nivelUrgencia(dias)).toBe(esperado);
    });
  }
});
