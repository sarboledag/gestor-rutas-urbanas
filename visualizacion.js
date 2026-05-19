// =============================================
// visualizacion.js - Visualización del grafo en Canvas
// Permite arrastrar nodos y resalta la ruta óptima con animación
// =============================================

const canvas = document.getElementById('grafo-canvas');
const ctx = canvas.getContext('2d');

let posiciones = {};
let rutaActual = [];
let dragging = null;
let offsetX, offsetY;
let animacionId = null;

const RADIO = 28;
const COLORES = {
  nodo: '#1e3a5f',
  nodoRuta: '#16a34a',
  nodoOrigen: '#dc2626',
  nodoDestino: '#7c3aed',
  arista: '#94a3b8',
  aristaRuta: '#16a34a',
  texto: '#ffffff',
  peso: '#334155',
};

function resizeCanvas() {
  const panel = canvas.parentElement;
  canvas.width = panel.clientWidth - 32;
  canvas.height = panel.clientHeight - 60;
  dibujarGrafo(window.grafoApp, rutaActual);
}

function posicionAleatoria() {
  const margen = 80;
  return {
    x: margen + Math.random() * (canvas.width - margen * 2),
    y: margen + Math.random() * (canvas.height - margen * 2)
  };
}

function asegurarPosicion(estacion) {
  if (!posiciones[estacion]) {
    posiciones[estacion] = posicionAleatoria();
  }
}

function limpiarPosicionesHuerfanas(grafo) {
  const estaciones = new Set(grafo.getEstaciones());
  for (const key of Object.keys(posiciones)) {
    if (!estaciones.has(key)) delete posiciones[key];
  }
}

function _dibujarFrame(grafo, rutaVisible, criterio = 'distancia') {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  limpiarPosicionesHuerfanas(grafo);
  grafo.getEstaciones().forEach(e => asegurarPosicion(e));

  const rutaSet = new Set();
  for (let i = 0; i < rutaVisible.length - 1; i++) {
    rutaSet.add(`${rutaVisible[i]}-${rutaVisible[i + 1]}`);
    rutaSet.add(`${rutaVisible[i + 1]}-${rutaVisible[i]}`);
  }

  // Dibujar aristas
  grafo.getAristas(criterio).forEach(({ origen, destino, peso }) => {
    const p1 = posiciones[origen];
    const p2 = posiciones[destino];
    if (!p1 || !p2) return;

    const enRuta = rutaSet.has(`${origen}-${destino}`);

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.strokeStyle = enRuta ? COLORES.aristaRuta : COLORES.arista;
    ctx.lineWidth = enRuta ? 4 : 2;
    ctx.stroke();

    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(mx - 14, my - 10, 28, 20);
    ctx.fillStyle = enRuta ? COLORES.aristaRuta : COLORES.peso;
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(peso, mx, my);
  });

  // Dibujar nodos
  grafo.getEstaciones().forEach(estacion => {
    const pos = posiciones[estacion];
    if (!pos) return;

    const esOrigen  = rutaVisible[0] === estacion;
    const esDestino = rutaVisible[rutaVisible.length - 1] === estacion;
    const enRuta    = rutaVisible.includes(estacion);

    let color = COLORES.nodo;
    if (esOrigen) color = COLORES.nodoOrigen;
    else if (esDestino) color = COLORES.nodoDestino;
    else if (enRuta) color = COLORES.nodoRuta;

    ctx.shadowColor = 'rgba(0,0,0,0.2)';
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.arc(pos.x, pos.y, RADIO, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = enRuta ? '#fff' : '#cbd5e1';
    ctx.lineWidth = enRuta ? 3 : 1.5;
    ctx.stroke();

    ctx.shadowBlur = 0;

    ctx.fillStyle = COLORES.texto;
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const nombre = estacion.length > 10 ? estacion.substring(0, 9) + '…' : estacion;
    ctx.fillText(nombre, pos.x, pos.y);
  });
}

// Dibuja el grafo completo de una vez (sin animación)
function dibujarGrafo(grafo, ruta = [], criterio = 'distancia') {
  if (!grafo) return;
  if (animacionId) { clearTimeout(animacionId); animacionId = null; }
  rutaActual = ruta;
  _dibujarFrame(grafo, ruta, criterio);
}

// Anima la ruta paso a paso
function animarRuta(grafo, camino, criterio = 'distancia') {
  if (!grafo || camino.length === 0) return;
  if (animacionId) { clearTimeout(animacionId); animacionId = null; }

  rutaActual = camino;
  let paso = 0;

  function siguiente() {
    paso++;
    const rutaVisible = camino.slice(0, paso);
    _dibujarFrame(grafo, rutaVisible, criterio);

    if (paso < camino.length) {
      animacionId = setTimeout(siguiente, 600);
    }
  }

  // Empieza mostrando solo el nodo origen
  _dibujarFrame(grafo, [camino[0]], criterio);
  animacionId = setTimeout(siguiente, 600);
}

// --- Drag & Drop ---
canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  for (const [nombre, pos] of Object.entries(posiciones)) {
    const dx = mx - pos.x;
    const dy = my - pos.y;
    if (Math.sqrt(dx * dx + dy * dy) < RADIO) {
      dragging = nombre;
      offsetX = dx;
      offsetY = dy;
      break;
    }
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (!dragging) return;
  const rect = canvas.getBoundingClientRect();
  posiciones[dragging] = {
    x: e.clientX - rect.left - offsetX,
    y: e.clientY - rect.top - offsetY
  };
  if (window.grafoApp) _dibujarFrame(window.grafoApp, rutaActual);
});

canvas.addEventListener('mouseup', () => { dragging = null; });
canvas.addEventListener('mouseleave', () => { dragging = null; });

window.addEventListener('resize', resizeCanvas);
window.addEventListener('load', resizeCanvas);