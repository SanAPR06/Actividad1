// ---- Configuración del juego ----
const NUM_COLUMNAS = 4;
const MAX_CARTAS_POR_COLUMNA = 8;
const VALORES_INICIALES = [2, 4, 8, 16, 32];
const RUTA_CARTAS = 'assets/cartas/';
const CLAVE_MEJOR_PUNTAJE = 'solitario2048-mejor-puntaje';

// ---- Estado del juego ----
let columnas = [];
let puntaje = 0;
let mejorPuntaje = Number(localStorage.getItem(CLAVE_MEJOR_PUNTAJE)) || 0;
let cartaActual = null;
let juegoTerminado = false;

// ---- Referencias al DOM ----
const scoreEl = document.getElementById('score');
const bestScoreEl = document.getElementById('best-score');
const deckImgEl = document.getElementById('deck-card-img');
const boardEl = document.getElementById('board');
const overlayEl = document.getElementById('game-over-overlay');
const finalScoreEl = document.getElementById('final-score');
const newBestLineEl = document.getElementById('new-best-line');
const restartBtn = document.getElementById('restart-btn');
const overlayRestartBtn = document.getElementById('overlay-restart-btn');

const stackEls = [];
const columnEls = [];
for (let i = 0; i < NUM_COLUMNAS; i++) {
  stackEls.push(document.getElementById(`stack-${i}`));
  columnEls.push(document.querySelector(`.column[data-col="${i}"]`));
}

// ---- Utilidades ----
function rutaImagenCarta(valor) {
  const indice = Math.log2(valor); // 2 -> carta1, 4 -> carta2, ... 2048 -> carta11
  return `${RUTA_CARTAS}carta${indice}.png`;
}

function valorAleatorio() {
  return VALORES_INICIALES[Math.floor(Math.random() * VALORES_INICIALES.length)];
}

/**
 * Intenta fusionar `valor` con la carta superior de la columna.
 * Si hay coincidencia, se fusiona y se vuelve a llamar recursivamente
 * con el nuevo valor para permitir la reacción en cadena.
 */
function fusionarEnColumna(columna, valor) {
  if (columna.length === 0) {
    columna.push(valor);
    return { valorFinal: valor, limpiada: false };
  }

  const superior = columna[columna.length - 1];

  if (superior !== valor) {
    columna.push(valor);
    return { valorFinal: valor, limpiada: false };
  }

  // Fusión: se elimina la carta superior y se duplica el valor
  columna.pop();
  const nuevoValor = valor * 2;
  puntaje += nuevoValor;

  if (nuevoValor === 2048) {
    return { valorFinal: nuevoValor, limpiada: true };
  }

  // Reacción en cadena: seguir fusionando con lo que quede debajo
  return fusionarEnColumna(columna, nuevoValor);
}

// ---- Renderizado ----
function renderTablero() {
  for (let i = 0; i < NUM_COLUMNAS; i++) {
    const stackEl = stackEls[i];
    stackEl.innerHTML = '';

    columnas[i].forEach((valor) => {
      const cardEl = document.createElement('div');
      cardEl.className = 'card';
      const img = document.createElement('img');
      img.src = rutaImagenCarta(valor);
      img.alt = String(valor);
      cardEl.appendChild(img);
      stackEl.appendChild(cardEl);
    });
  }
  scoreEl.textContent = puntaje;
  bestScoreEl.textContent = mejorPuntaje;
}

function mostrarCartaEnMazo() {
  deckImgEl.src = rutaImagenCarta(cartaActual);
  deckImgEl.alt = `Carta actual: ${cartaActual}`;
}

function destellarLimpieza(indiceColumna) {
  const columnEl = columnEls[indiceColumna];
  columnEl.classList.add('clearing');
  setTimeout(() => columnEl.classList.remove('clearing'), 500);
}

// ---- Lógica principal ----
function soltarCarta(indiceColumna) {
  if (juegoTerminado) return;

  const columna = columnas[indiceColumna];
  const resultado = fusionarEnColumna(columna, cartaActual);

  if (resultado.limpiada) {
    destellarLimpieza(indiceColumna);
    columna.length = 0;
  }

  renderTablero();

  if (columna.length > MAX_CARTAS_POR_COLUMNA) {
    terminarJuego();
    return;
  }

  cartaActual = valorAleatorio();
  mostrarCartaEnMazo();
}

function terminarJuego() {
  juegoTerminado = true;
  finalScoreEl.textContent = puntaje;

  const esNuevoRecord = puntaje > mejorPuntaje;
  if (esNuevoRecord) {
    mejorPuntaje = puntaje;
    localStorage.setItem(CLAVE_MEJOR_PUNTAJE, String(mejorPuntaje));
    bestScoreEl.textContent = mejorPuntaje;
  }
  newBestLineEl.classList.toggle('hidden', !esNuevoRecord);

  overlayEl.classList.remove('hidden');
}

function reiniciarJuego() {
  columnas = Array.from({ length: NUM_COLUMNAS }, () => []);
  puntaje = 0;
  juegoTerminado = false;
  cartaActual = valorAleatorio();
  overlayEl.classList.add('hidden');
  mostrarCartaEnMazo();
  renderTablero();
}

// ---- Eventos ----
columnEls.forEach((columnEl, indice) => {
  columnEl.addEventListener('click', () => soltarCarta(indice));
});

document.addEventListener('keydown', (evento) => {
  const numero = parseInt(evento.key, 10);
  if (numero >= 1 && numero <= NUM_COLUMNAS) {
    soltarCarta(numero - 1);
  }
});

restartBtn.addEventListener('click', reiniciarJuego);
overlayRestartBtn.addEventListener('click', reiniciarJuego);

// ---- Inicio ----
reiniciarJuego();
