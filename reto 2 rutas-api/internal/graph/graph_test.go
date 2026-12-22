package graph

import (
	"errors"
	"fmt"
	"reflect"
	"testing"
)

func pdfGraph() Graph {
	return Graph{
		"Miraflores": {"San Isidro": 7, "Barranco": 3},
		"San Isidro": {"Miraflores": 7, "Lince": 4},
		"Barranco":   {"Miraflores": 3, "Surco": 5},
		"Lince":      {"San Isidro": 4, "Surco": 6},
		"Surco":      {"Barranco": 5, "Lince": 6, "Ate": 10},
		"Ate":        {"Surco": 10},
	}
}

func TestNearestDepot(t *testing.T) {
	tests := []struct {
		name     string
		g        Graph
		depots   []string
		target   string
		want     Result
		wantErr  error
	}{
		{name: "ejemplo del PDF", g: pdfGraph(), depots: []string{"Miraflores", "Ate"}, target: "San Isidro",
			want: Result{FromDepot: "Miraflores", To: "San Isidro", Path: []string{"Miraflores", "San Isidro"}, Distance: 7}},
		{name: "ruta indirecta más corta", g: pdfGraph(), depots: []string{"Miraflores", "Ate"}, target: "Surco",
			want: Result{FromDepot: "Miraflores", To: "Surco", Path: []string{"Miraflores", "Barranco", "Surco"}, Distance: 8}},
		{name: "gana la otra base si está más cerca", g: pdfGraph(), depots: []string{"Ate", "Barranco"}, target: "Lince",
			want: Result{FromDepot: "Barranco", To: "Lince", Path: []string{"Barranco", "Surco", "Lince"}, Distance: 11}},
		{name: "accidente en una base", g: pdfGraph(), depots: []string{"Miraflores", "Ate"}, target: "Ate",
			want: Result{FromDepot: "Ate", To: "Ate", Path: []string{"Ate"}, Distance: 0}},
		{name: "empate: gana el nombre menor", g: Graph{"A": {"X": 5}, "B": {"X": 5}}, depots: []string{"B", "A"}, target: "X",
			want: Result{FromDepot: "A", To: "X", Path: []string{"A", "X"}, Distance: 5}},
		{name: "distrito aislado", g: Graph{"Miraflores": {"Barranco": 3}, "Callao": {}}, depots: []string{"Miraflores"}, target: "Callao",
			wantErr: ErrUnreachable},
		{name: "aristas dirigidas: no hay vuelta", g: Graph{"A": {"B": 1}}, depots: []string{"B"}, target: "A",
			wantErr: ErrUnreachable},
		{name: "distrito inexistente", g: pdfGraph(), depots: []string{"Miraflores"}, target: "Cusco", wantErr: ErrUnknownNode},
		{name: "base inexistente", g: pdfGraph(), depots: []string{"Cusco"}, target: "Lince", wantErr: ErrUnknownNode},
		{name: "sin bases", g: pdfGraph(), depots: nil, target: "Lince", wantErr: ErrNoDepots},
		{name: "grafo vacío", g: Graph{}, depots: []string{"A"}, target: "A", wantErr: ErrEmptyGraph},
		{name: "peso negativo", g: Graph{"A": {"B": -1}}, depots: []string{"A"}, target: "B", wantErr: ErrNegativeWeight},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := NearestDepot(tt.g, tt.depots, tt.target)
			if tt.wantErr != nil {
				if !errors.Is(err, tt.wantErr) {
					t.Fatalf("error = %v, se esperaba %v", err, tt.wantErr)
				}
				return
			}
			if err != nil {
				t.Fatalf("error inesperado: %v", err)
			}
			if !reflect.DeepEqual(got, tt.want) {
				t.Fatalf("got %+v, want %+v", got, tt.want)
			}
		})
	}
}

// Cuadrícula de 100x100 distritos (10 000 nodos, ~40 000 aristas) con 5 bases.
func BenchmarkNearestDepotGrid(b *testing.B) {
	const n = 100
	g := Graph{}
	name := func(r, c int) string { return fmt.Sprintf("%d-%d", r, c) }
	for r := 0; r < n; r++ {
		for c := 0; c < n; c++ {
			edges := map[string]float64{}
			if r+1 < n {
				edges[name(r+1, c)] = float64(1 + (r+c)%7)
			}
			if c+1 < n {
				edges[name(r, c+1)] = float64(1 + (r*c)%5)
			}
			if r > 0 {
				edges[name(r-1, c)] = float64(1 + (r+c)%7)
			}
			if c > 0 {
				edges[name(r, c-1)] = float64(1 + (r*c)%5)
			}
			g[name(r, c)] = edges
		}
	}
	depots := []string{name(0, 0), name(0, 99), name(99, 0), name(50, 50), name(99, 99)}
	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		if _, err := NearestDepot(g, depots, name(25, 75)); err != nil {
			b.Fatal(err)
		}
	}
}
