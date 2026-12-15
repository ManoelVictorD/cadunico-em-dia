# Teste adversário — CadÚnico em Dia (15/12/2026)

Vetores tentados contra o núcleo puro e a UI (automatizados em `tests/` e `scripts/fuzz.mjs`, 2000 iterações com seed fixo):

- Apelido com CPF formatado/cru, NIS/telefone de 11 dígitos e e-mail → **recusado** (`normalizarFamilia` retorna null), inclusive na importação.
- Importação com lixo estrutural, família inválida e campos extras (`cpf`, `nis`, `telefone`) → recusa ou descarte; exportação nunca contém esses campos.
- Apelido começando com `=`, `+`, `-`, `@` → CSV prefixa apóstrofo (anti-fórmula); aspas escapadas.
- Texto com controle/NUL, datas impossíveis (30/02), contagens absurdas → normalização com clamp/recusa, sem crash (fuzz).
- HTML/script no apelido → UI usa só `textContent`; CSP sem `unsafe-inline` (console-check com Chromium real, 0 mensagens).
- Regra editada com valores absurdos → `validarRegras` cai no padrão seguro.

Resultado: nenhum vetor burlado sem correção nesta passada. Limite: nome completo digitado como apelido não é detectável sem coletar mais dado — mitigado por aviso e minimização declarada.
