// =============================================
// app.js - Lógica principal de la aplicación
// =============================================

const grafo = new Grafo();
window.grafoApp = grafo;

let criterioActual = 'distancia';

function cargarEjemplo() {
  grafo.agregarEstacion("Medellin");
  grafo.agregarEstacion("Bogota");
  grafo.agregarEstacion("Bucaramanga");
  grafo.agregarEstacion("Cali");

  grafo.agregarConexion("Medellin", "Bogota",      { distancia: 6, tiempo: 8,  transbordos: 1 });
  grafo.agregarConexion("Medellin", "Cali",         { distancia: 4, tiempo: 5,  transbordos: 0 });
  grafo.agregarConexion("Bogota",   "Bucaramanga",  { distancia: 5, tiempo: 6,  transbordos: 1 });
  grafo.agregarConexion("Cali",     "Bucaramanga",  { distancia: 2, tiempo: 3,  transbordos: 0 });
  grafo.agregarConexion("Bogota",   "Cali",         { distancia: 7, tiempo: 9,  transbordos: 2 });

  actualizarUI();
}

function actualizarUI() {
  actualizarListaEstaciones();
  actualizarSelects();
  dibujarGrafo(grafo, [], criterioActual);
}

function actualizarListaEstaciones() {
  const lista = document.getElementById('lista-estaciones');
  const estaciones = grafo.getEstaciones();
  if (estaciones.length === 0) {
    lista.innerHTML = '<p class="vacio">No hay estaciones aún.</p>';
    return;
  }
  lista.innerHTML = estaciones.map(e => `
    <div class="estacion-item">
      <span>🚉 ${e}</span>
      <button class="btn-eliminar" onclick="eliminarEstacion('${e}')">✕</button>
    </div>
  `).join('');
}

function actualizarSelects() {
  const estaciones = grafo.getEstaciones();
  ['conn-origen', 'conn-destino', 'ruta-origen', 'ruta-destino'].forEach(id => {
    const sel = document.getElementById(id);
    const val = sel.value;
    sel.innerHTML = estaciones.map(e => `<option value="${e}">${e}</option>`).join('');
    if (estaciones.includes(val)) sel.value = val;
  });
}

function agregarEstacion() {
  const input = document.getElementById('nueva-estacion');
  const nombre = input.value.trim();
  if (!nombre) return alert('Escribe un nombre para la estación.');
  if (!grafo.agregarEstacion(nombre)) return alert(`"${nombre}" ya existe.`);
  input.value = '';
  actualizarUI();
}

function eliminarEstacion(nombre) {
  grafo.eliminarEstacion(nombre);
  actualizarUI();
  ocultarResultado();
}

function agregarConexion() {
  const origen       = document.getElementById('conn-origen').value;
  const destino      = document.getElementById('conn-destino').value;
  const distancia    = parseInt(document.getElementById('conn-distancia').value);
  const tiempo       = parseInt(document.getElementById('conn-tiempo').value);
  const transbordos  = parseInt(document.getElementById('conn-transbordos').value);
  const bidireccional = document.getElementById('conn-bidireccional').checked;

  if (origen === destino) return alert('Origen y destino deben ser diferentes.');
  if (!distancia || distancia <= 0) return alert('Ingresa una distancia válida.');
  if (!tiempo || tiempo <= 0) return alert('Ingresa un tiempo válido.');
  if (isNaN(transbordos) || transbordos < 0) return alert('Ingresa un número de transbordos válido.');

  grafo.agregarConexion(origen, destino, { distancia, tiempo, transbordos }, bidireccional);
  document.getElementById('conn-distancia').value = '';
  document.getElementById('conn-tiempo').value = '';
  document.getElementById('conn-transbordos').value = '';
  actualizarUI();
}

function setCriterio(criterio) {
  criterioActual = criterio;
  document.querySelectorAll('.btn-criterio').forEach(b => b.classList.remove('active'));
  document.getElementById('btn-' + criterio).classList.add('active');
  dibujarGrafo(grafo, [], criterioActual);
}

function calcularRuta() {
  const origen  = document.getElementById('ruta-origen').value;
  const destino = document.getElementById('ruta-destino').value;

  if (origen === destino) return alert('Selecciona estaciones diferentes.');

  const { costo, camino } = dijkstra(grafo, origen, destino, criterioActual);

  const resultado  = document.getElementById('resultado');
  const contenido  = document.getElementById('resultado-contenido');
  resultado.style.display = 'block';

  const unidades = { distancia: 'km', tiempo: 'hrs', transbordos: 'transbordos' };

  if (camino.length === 0) {
    resultado.classList.add('sin-ruta');
    contenido.innerHTML = `<p>❌ No existe ruta entre <strong>${origen}</strong> y <strong>${destino}</strong>.</p>`;
    dibujarGrafo(grafo, [], criterioActual);
  } else {
    resultado.classList.remove('sin-ruta');

    // Calcular los 3 totales sobre el camino encontrado
    let totDist = 0, totTiempo = 0, totTransbordos = 0;
    for (let i = 0; i < camino.length - 1; i++) {
      const p = grafo.getVecinos(camino[i])[camino[i + 1]];
      if (p) { totDist += p.distancia; totTiempo += p.tiempo; totTransbordos += p.transbordos; }
    }

    const pasos = camino.map((e, i) => {
      if (i === 0) return `<span class="paso origen">🔴 ${e}</span>`;
      if (i === camino.length - 1) return `<span class="paso destino">🟣 ${e}</span>`;
      return `<span class="paso intermedio">🟢 ${e}</span>`;
    }).join(' → ');

    const criterioLabel = { distancia: 'Distancia', tiempo: 'Tiempo', transbordos: 'Transbordos' }[criterioActual];

    contenido.innerHTML = `
      <div class="ruta-pasos">${pasos}</div>
      <div class="metricas">
        <div class="metrica ${criterioActual === 'distancia' ? 'destacada' : ''}">
          📏 <span>${totDist} km</span><label>Distancia</label>
        </div>
        <div class="metrica ${criterioActual === 'tiempo' ? 'destacada' : ''}">
          ⏱️ <span>${totTiempo} hrs</span><label>Tiempo</label>
        </div>
        <div class="metrica ${criterioActual === 'transbordos' ? 'destacada' : ''}">
          🔄 <span>${totTransbordos}</span><label>Transbordos</label>
        </div>
      </div>
      <div class="criterio-usado">Optimizado por: <strong>${criterioLabel}</strong></div>
    `;
    animarRuta(grafo, camino, criterioActual);
  }
}

function ocultarResultado() {
  document.getElementById('resultado').style.display = 'none';
}

document.getElementById('nueva-estacion').addEventListener('keydown', e => {
  if (e.key === 'Enter') agregarEstacion();
});

cargarEjemplo();