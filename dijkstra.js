// =============================================
// dijkstra.js - Algoritmo de Dijkstra con Cola de Prioridad (Min-Heap)
// Soporta criterio: 'distancia', 'tiempo' o 'transbordos'
// =============================================

class MinHeap {
  constructor() { this.heap = []; }

  push(item) {
    this.heap.push(item);
    this._subir(this.heap.length - 1);
  }

  pop() {
    const min = this.heap[0];
    const ultimo = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = ultimo;
      this._bajar(0);
    }
    return min;
  }

  get size() { return this.heap.length; }

  _subir(i) {
    while (i > 0) {
      const padre = Math.floor((i - 1) / 2);
      if (this.heap[padre].costo > this.heap[i].costo) {
        [this.heap[padre], this.heap[i]] = [this.heap[i], this.heap[padre]];
        i = padre;
      } else break;
    }
  }

  _bajar(i) {
    const n = this.heap.length;
    while (true) {
      let menor = i;
      const izq = 2 * i + 1;
      const der = 2 * i + 2;
      if (izq < n && this.heap[izq].costo < this.heap[menor].costo) menor = izq;
      if (der < n && this.heap[der].costo < this.heap[menor].costo) menor = der;
      if (menor !== i) {
        [this.heap[menor], this.heap[i]] = [this.heap[i], this.heap[menor]];
        i = menor;
      } else break;
    }
  }
}

// criterio: 'distancia' | 'tiempo' | 'transbordos'
function dijkstra(grafo, inicio, fin, criterio = 'distancia') {
  const cola = new MinHeap();
  cola.push({ costo: 0, nodo: inicio, camino: [] });

  const visitados = new Set();

  while (cola.size > 0) {
    const { costo, nodo, camino } = cola.pop();

    if (visitados.has(nodo)) continue;

    const nuevoCamino = [...camino, nodo];
    visitados.add(nodo);

    if (nodo === fin) {
      return { costo, camino: nuevoCamino };
    }

    const vecinos = grafo.getVecinos(nodo);
    for (const [vecino, pesos] of Object.entries(vecinos)) {
      if (!visitados.has(vecino)) {
        const pesoUsado = pesos[criterio] ?? pesos;
        cola.push({
          costo: costo + pesoUsado,
          nodo: vecino,
          camino: nuevoCamino
        });
      }
    }
  }

  return { costo: Infinity, camino: [] };
}