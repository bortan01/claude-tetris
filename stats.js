'use strict';

// Mejores marcas locales: mejor combo y máximo de líneas en una partida.
// Se carga antes que game.js, que avisa de cada partida nueva y cada fijación.
const gameStats = (() => {
  const STORAGE_KEY = 'tetris.stats';
  let combo = 0; // fijaciones consecutivas que han limpiado línea
  let best = load();

  function load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (e) {}
    const valid = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
    return { bestCombo: valid(saved?.bestCombo), maxLines: valid(saved?.maxLines) };
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(best)); } catch (e) {}
  }

  function render() {
    document.querySelectorAll('.best-stats').forEach(el => {
      el.innerHTML =
        `<span>Mejor combo</span><strong>${best.bestCombo}</strong>` +
        `<span>Líneas máximas</span><strong>${best.maxLines}</strong>`;
    });
  }

  function startGame() {
    combo = 0;
    render();
  }

  // cleared: líneas limpiadas por esta fijación; total: líneas de la partida.
  // Las bombas no deben pasar por aquí: no alteran el combo.
  function registerLock(cleared, total) {
    combo = cleared > 0 ? combo + 1 : 0;
    if (combo <= best.bestCombo && total <= best.maxLines) return;
    best.bestCombo = Math.max(best.bestCombo, combo);
    best.maxLines = Math.max(best.maxLines, total);
    save();
    render();
  }

  document.addEventListener('tetris:records-reset', () => {
    best = { bestCombo: 0, maxLines: 0 };
    save();
    render();
  });

  // Otra pestaña ha cambiado las marcas: no pisarlas al guardar (key es null con clear())
  window.addEventListener('storage', e => {
    if (e.key !== STORAGE_KEY && e.key !== null) return;
    best = load();
    render();
  });

  render();
  return { startGame, registerLock };
})();
