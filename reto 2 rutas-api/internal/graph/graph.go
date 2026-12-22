// Package graph contiene el grafo de distritos y el cálculo de camino mínimo (Dijkstra).
// No conoce HTTP ni JSON de la API: solo nodos, pesos y rutas.
package graph

import (
	"container/heap"
	"errors"
	"fmt"
)

// Graph es una lista de adyacencia: distrito -> vecino -> distancia (peso).
type Graph map[string]map[string]float64

var (
	ErrEmptyGraph     = errors.New("el grafo está vacío")
	ErrNoDepots       = errors.New("se necesita al menos una base de grúas")
	ErrUnknownNode    = errors.New("el distrito no existe en el grafo")
	ErrNegativeWeight = errors.New("las distancias no pueden ser negativas")
	ErrUnreachable    = errors.New("ninguna base puede llegar al lugar del accidente")
)

// Result es la ruta más corta desde la base más cercana.
type Result struct {
	FromDepot string
	To        string
	Path      []string
	Distance  float64
}

// HasNode indica si el distrito aparece como origen o destino de alguna arista.
func (g Graph) HasNode(name string) bool {
	if _, ok := g[name]; ok {
		return true
	}
	for _, edges := range g {
		if _, ok := edges[name]; ok {
			return true
		}
	}
	return false
}

// Validate revisa que el grafo no esté vacío y que no tenga pesos negativos (Dijkstra no los admite).
func (g Graph) Validate() error {
	if len(g) == 0 {
		return ErrEmptyGraph
	}
	for from, edges := range g {
		for to, w := range edges {
			if w < 0 {
				return fmt.Errorf("%w: %s -> %s = %v", ErrNegativeWeight, from, to, w)
			}
		}
	}
	return nil
}

// NearestDepot corre Dijkstra multi-origen: todas las bases entran a la cola con distancia 0
// y se hace UNA sola pasada. El primer momento en que se saca el destino de la cola,
// su distancia es mínima y la base de origen es la más cercana. Costo: O((V+E) log V).
func NearestDepot(g Graph, depots []string, target string) (Result, error) {
	if err := g.Validate(); err != nil {
		return Result{}, err
	}
	if len(depots) == 0 {
		return Result{}, ErrNoDepots
	}
	if !g.HasNode(target) {
		return Result{}, fmt.Errorf("%w: %s", ErrUnknownNode, target)
	}
	for _, d := range depots {
		if !g.HasNode(d) {
			return Result{}, fmt.Errorf("%w: %s", ErrUnknownNode, d)
		}
	}

	dist := map[string]float64{} // mejor distancia conocida
	prev := map[string]string{}  // nodo anterior en la ruta
	src := map[string]string{}   // base desde la que se llegó
	pq := &queue{}

	for _, d := range depots {
		if _, seen := dist[d]; seen {
			continue // base repetida
		}
		dist[d], src[d] = 0, d
		heap.Push(pq, item{node: d, dist: 0, src: d})
	}

	for pq.Len() > 0 {
		cur := heap.Pop(pq).(item)
		if cur.dist > dist[cur.node] || cur.src != src[cur.node] {
			continue // entrada vieja: ya se encontró algo mejor
		}
		if cur.node == target {
			return Result{FromDepot: cur.src, To: target, Path: buildPath(prev, target), Distance: cur.dist}, nil
		}
		for next, w := range g[cur.node] {
			nd := cur.dist + w
			best, seen := dist[next]
			// empate: gana la base con nombre menor, para que la respuesta sea determinista
			if !seen || nd < best || (nd == best && cur.src < src[next]) {
				dist[next], prev[next], src[next] = nd, cur.node, cur.src
				heap.Push(pq, item{node: next, dist: nd, src: cur.src})
			}
		}
	}
	return Result{}, ErrUnreachable
}

func buildPath(prev map[string]string, target string) []string {
	path := []string{target}
	for node, ok := prev[target]; ok; node, ok = prev[node] {
		path = append([]string{node}, path...)
	}
	return path
}

// queue es una cola de prioridad mínima (montículo binario) sobre container/heap.
type item struct {
	node string
	dist float64
	src  string
}

type queue []item

func (q queue) Len() int { return len(q) }
func (q queue) Less(i, j int) bool {
	if q[i].dist != q[j].dist {
		return q[i].dist < q[j].dist
	}
	return q[i].src < q[j].src
}
func (q queue) Swap(i, j int) { q[i], q[j] = q[j], q[i] }
func (q *queue) Push(x any)   { *q = append(*q, x.(item)) }
func (q *queue) Pop() any {
	old := *q
	it := old[len(old)-1]
	*q = old[:len(old)-1]
	return it
}
