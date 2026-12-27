// Frame-buster (A39/A7): sem header CSP no Pages, este script clássico
// no <head> é a proteção contra framing, silencioso no console.
(function () {
  'use strict';
  try {
    if (window.top !== window.self) {
      window.top.location = window.self.location;
    }
  } catch (e) {
    // Origem cruzada: quebra o frame sem ler window.top.
    try {
      window.self.location = window.self.location.href;
    } catch (e2) {
      // Sem saída segura: o conteúdo fica no frame, mas nada vaza.
    }
  }
})();
