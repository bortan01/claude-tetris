'use strict';

// Tabla de récords local y pantalla de inicio. Se carga antes que game.js,
// que es quien llama a los métodos de `Records`.
const Records = (() => {
  const KEY = 'tetris.records';
  const NAME_KEY = 'tetris.playerName';
  const MAX = 5;
  const MAX_NAME = 12;
  // Tiempo sin pulsar teclas antes de enfocar el campo de nombre
  const FOCUS_DELAY = 700;

  const startScreen = document.getElementById('start-screen');
  const block = document.getElementById('records');
  const body = document.getElementById('records-body');
  const table = document.getElementById('records-table');
  const empty = document.getElementById('records-empty');
  const slot = document.getElementById('game-over-records');
  const form = document.getElementById('record-form');
  const nameInput = document.getElementById('record-name');
  const status = document.getElementById('record-status');
  const resetBtn = document.getElementById('reset-records-btn');

  let pending = null; // récord de esta partida a la espera de nombre
  let focusTimer = null;

  function isValid(r) {
    return r !== null && typeof r === 'object' &&
      typeof r.name === 'string' && typeof r.date === 'string' &&
      Number.isFinite(r.score) && r.score > 0 &&
      Number.isFinite(r.lines) && Number.isFinite(r.level);
  }

  // El orden es estable: ante un empate, se queda delante el récord más antiguo
  function rank(list) {
    return list.sort((a, b) => b.score - a.score).slice(0, MAX);
  }

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(data) ? rank(data.filter(isValid)) : [];
    } catch (e) {
      return [];
    }
  }

  function render(list, highlighted) {
    body.replaceChildren(...list.map((r, i) => {
      const row = document.createElement('tr');
      if (r === highlighted) row.className = 'record-current';
      for (const value of [i + 1, r.name.slice(0, MAX_NAME), r.score.toLocaleString(), r.lines, r.level]) {
        row.insertCell().textContent = value;
      }
      return row;
    }));
    table.hidden = list.length === 0;
    empty.hidden = list.length > 0;
  }

  // Muestra la tabla con la puntuación pendiente ya colocada, si la hay
  function refresh() {
    const list = load();
    render(pending ? rank([...list, pending]) : list, pending);
  }

  function showStart() {
    startScreen.classList.remove('hidden');
    refresh();
  }

  function newGame() {
    pending = null;
    clearTimeout(focusTimer);
    slot.hidden = true;
    startScreen.classList.add('hidden');
    // Evita que Space (hard drop) reactive el botón con el que se empezó a jugar
    document.activeElement?.blur();
  }

  function focusName() {
    // No se roba el foco si el jugador ya lo ha llevado a otro control
    if (document.activeElement !== document.body) return;
    nameInput.focus({ preventScroll: true });
    nameInput.select();
  }

  // El campo solo recibe el foco cuando el teclado lleva un rato en reposo, para
  // que las últimas pulsaciones de la partida no se escriban en él.
  function scheduleFocus() {
    clearTimeout(focusTimer);
    if (pending) focusTimer = setTimeout(focusName, FOCUS_DELAY);
  }

  function showGameOver(score, lines, level) {
    const entry = { name: 'Tú', score, lines, level, date: new Date().toISOString() };
    pending = score > 0 && rank([...load(), entry]).includes(entry) ? entry : null;
    if (pending) {
      try { nameInput.value = (localStorage.getItem(NAME_KEY) || '').slice(0, MAX_NAME); } catch (e) {}
    }
    form.hidden = !pending;
    status.textContent = pending ? '¡Has entrado en el top 5!' : '';
    slot.append(block);
    slot.hidden = false;
    refresh();
    scheduleFocus();
  }

  function save() {
    if (!pending) return;
    const entry = pending;
    pending = null;
    clearTimeout(focusTimer);
    const typed = nameInput.value.trim().slice(0, MAX_NAME);
    entry.name = typed || 'Anónimo';
    const list = rank([...load(), entry]);
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
      // Otra pestaña puede haber llenado el top mientras se escribía el nombre
      status.textContent = list.includes(entry) ? 'Récord guardado' : 'La puntuación ya no entra en el top 5';
    } catch (e) {
      status.textContent = 'No se ha podido guardar el récord';
    }
    if (typed) {
      try { localStorage.setItem(NAME_KEY, typed); } catch (e) {}
    }
    nameInput.blur();
    form.hidden = true;
    render(list, entry);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    save();
  });

  resetBtn.addEventListener('click', () => {
    resetBtn.blur(); // evita que Space o Enter reactiven el botón
    if (!confirm('¿Seguro que quieres borrar todos los récords?')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    if (!pending) status.textContent = '';
    refresh();
    document.dispatchEvent(new CustomEvent('tetris:records-reset'));
  });

  for (const type of ['keydown', 'keyup']) document.addEventListener(type, scheduleFocus);

  return { showStart, newGame, showGameOver };
})();
