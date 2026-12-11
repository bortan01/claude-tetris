'use strict';

// Skins del juego. Se carga en <head>, antes que game.js.
// Cada skin define:
//   colors: color por tipo de pieza, alineado por índice con PIECES (0 = vacío)
//   drawBlock(context, px, py, size, color, alpha): pinta un bloque con su esquina
//     superior izquierda en (px, py). game.js ya fija globalAlpha = alpha y
//     envuelve la llamada en save()/restore(); alpha < 1 indica pieza fantasma.
// Los colores de página, fondo del tablero y rejilla están en style.css ([data-skin]).

// Textura de la skin Pixel art: # = píxel claro, x = píxel oscuro, . = color base
const PIXEL_TEXTURE = [
  '######.',
  '#.....x',
  '#.##..x',
  '#.#..xx',
  '#...x.x',
  '#..x.xx',
  '.xxxxxx',
];

// Traza un rectángulo redondeado con arcTo (roundRect falta en navegadores algo antiguos)
function roundedPath(context, x, y, w, h, r) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

const SKINS = {
  retro: {
    get colors() { return COLORS; }, // paleta original, definida en game.js
    drawBlock(context, px, py, size, color) {
      context.fillStyle = color;
      context.fillRect(px + 1, py + 1, size - 2, size - 2);
      // highlight
      context.fillStyle = highlightColor;
      context.fillRect(px + 1, py + 1, size - 2, 4);
    },
  },

  neon: {
    colors: [
      null,
      '#00f5ff', // I
      '#fff200', // O
      '#b44bff', // T
      '#39ff14', // S
      '#ff3ea5', // Z
      '#3d7bff', // J
      '#ff9f1c', // L
      '#d0d0e8', // Tuerca
      '#ff1030', // Bomba
    ],
    drawBlock(context, px, py, size, color, alpha) {
      // Sobre negro, el fantasma necesita algo más de intensidad
      const a = alpha < 1 ? alpha * 2.5 : alpha;
      context.fillStyle = color;
      context.globalAlpha = a * 0.3;
      context.fillRect(px + 3, py + 3, size - 6, size - 6);
      // Contorno brillante
      context.globalAlpha = a;
      context.shadowColor = color;
      context.shadowBlur = 12;
      context.strokeStyle = color;
      context.lineWidth = 2;
      context.strokeRect(px + 3, py + 3, size - 6, size - 6);
    },
  },

  pastel: {
    colors: [
      null,
      '#a8e6ef', // I
      '#fdeea3', // O
      '#d9bff0', // T
      '#bfe8c0', // S
      '#f9b9b7', // Z
      '#b5cff5', // J
      '#fdd2a5', // L
      '#cfcdd6', // Tuerca
      '#ff7b93', // Bomba
    ],
    drawBlock(context, px, py, size, color, alpha) {
      const ghost = alpha < 1;
      roundedPath(context, px + 1.5, py + 1.5, size - 3, size - 3, size * 0.27);
      context.fillStyle = color;
      // Los tonos suaves se pierden con alfa 0.2: se refuerza el fantasma
      if (ghost) context.globalAlpha = alpha * 2;
      context.fill();
      context.globalAlpha = ghost ? 0.6 : 0.4;
      context.strokeStyle = '#786091';
      context.lineWidth = 1;
      context.stroke();
      if (ghost) return;
      // Brillo superior
      context.globalAlpha = 0.5;
      context.fillStyle = '#ffffff';
      roundedPath(context, px + size * 0.25, py + size * 0.17, size * 0.5, size * 0.13, size * 0.065);
      context.fill();
    },
  },

  pixel: {
    colors: [
      null,
      '#00c8e8', // I
      '#f8c800', // O
      '#a83cf0', // T
      '#2cb82c', // S
      '#e84020', // Z
      '#2858f0', // J
      '#f88820', // L
      '#888898', // Tuerca
      '#ff2a8d', // Bomba
    ],
    drawBlock(context, px, py, size, color, alpha) {
      // Refuerza el fantasma, que apenas se distingue sobre el fondo oscuro
      if (alpha < 1) context.globalAlpha = alpha * 2;
      context.fillStyle = color;
      context.fillRect(px + 1, py + 1, size - 2, size - 2);
      const unit = (size - 2) / PIXEL_TEXTURE.length;
      PIXEL_TEXTURE.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          if (row[c] === '.') continue;
          context.fillStyle = row[c] === '#' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.35)';
          context.fillRect(px + 1 + c * unit, py + 1 + r * unit, unit, unit);
        }
      });
    },
  },
};

// Nombre de skin válido; cualquier valor desconocido equivale a retro
function validSkin(name) {
  return Object.prototype.hasOwnProperty.call(SKINS, name) ? name : 'retro';
}

// Aplica la skin guardada antes de pintar para evitar parpadeo
try {
  document.documentElement.dataset.skin = validSkin(localStorage.getItem('skin'));
} catch (e) {
  document.documentElement.dataset.skin = 'retro';
}
