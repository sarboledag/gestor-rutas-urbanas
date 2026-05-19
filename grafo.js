// =============================================
// grafo.js - Estructura de datos: Grafo dirigido ponderado
// Cada arista tiene 3 pesos: distancia, tiempo, transbordos
// =============================================

class Grafo {
  constructor() {
    // Lista de adyacencia: { estacion: { vecino: { distancia, tiempo, transbordos }, ... }, ... }
    this.listaAdyacencia = {};
  }

  agregarEstacion(nombre) {
    if (!this.listaAdyacencia[nombre]) {
      this.listaAdyacencia[nombre] = {};
      return true;
    }
    return false;
  }

  eliminarEstacion(nombre) {
    delete this.listaAdyacencia[nombre];
    for (let nodo in this.listaAdyacencia) {
      delete this.listaAdyacencia[nodo][nombre];
    }
  }

  // pesos = { distancia, tiempo, transbordos }
  agregarConexion(origen, destino, pesos, bidireccional = true) {
    if (!this.listaAdyacencia[origen] || !this.listaAdyacencia[destino]) return false;
    this.listaAdyacencia[origen][destino] = pesos;
    if (bidireccional) {
      this.listaAdyacencia[destino][origen] = pesos;
    }
    return true;
  }

  eliminarConexion(origen, destino) {
    if (this.listaAdyacencia[origen]) {
      delete this.listaAdyacencia[origen][destino];
    }
  }

  getEstaciones() {
    return Object.keys(this.listaAdyacencia);
  }

  getVecinos(estacion) {
    return this.listaAdyacencia[estacion] || {};
  }

  // criterio: 'distancia' | 'tiempo' | 'transbordos'
  getAristas(criterio = 'distancia') {
    const aristas = [];
    const vistas = new Set();
    for (let origen in this.listaAdyacencia) {
      for (let destino in this.listaAdyacencia[origen]) {
        const clave = [origen, destino].sort().join('-');
        if (!vistas.has(clave)) {
          const pesos = this.listaAdyacencia[origen][destino];
          aristas.push({
            origen,
            destino,
            peso: pesos[criterio],
            pesos
          });
          vistas.add(clave);
        }
      }
    }
    return aristas;
  }
}