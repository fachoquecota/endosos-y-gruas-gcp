package route

import (
	"errors"
	"reflect"
	"testing"

	"github.com/reto-interseguro/rutas-api/internal/graph"
)

var lima = graph.Graph{
	"Miraflores": {"San Isidro": 7, "Barranco": 3},
	"San Isidro": {"Miraflores": 7, "Lince": 4},
	"Barranco":   {"Miraflores": 3, "Surco": 5},
	"Lince":      {"San Isidro": 4, "Surco": 6},
	"Surco":      {"Barranco": 5, "Lince": 6, "Ate": 10},
	"Ate":        {"Surco": 10},
}

func TestOptimal(t *testing.T) {
	cases := []struct {
		name    string
		def     graph.Graph // grafo por defecto del servicio
		req     Request
		want    Response
		wantErr error
	}{
		{
			name: "ejemplo del PDF con el grafo en la solicitud",
			req:  Request{AccidentLocation: "San Isidro", Depots: []string{"Miraflores", "Ate"}, Graph: lima},
			want: Response{FromDepot: "Miraflores", To: "San Isidro", Path: []string{"Miraflores", "San Isidro"}, Distance: 7},
		},
		{
			name: "sin grafo en la solicitud usa el grafo por defecto",
			def:  lima,
			req:  Request{AccidentLocation: "Surco", Depots: []string{"Miraflores", "Ate"}},
			want: Response{FromDepot: "Miraflores", To: "Surco", Path: []string{"Miraflores", "Barranco", "Surco"}, Distance: 8},
		},
		{
			name: "el grafo de la solicitud manda sobre el de por defecto",
			def:  graph.Graph{"X": {"Y": 1}},
			req:  Request{AccidentLocation: "Lince", Depots: []string{"Ate"}, Graph: lima},
			want: Response{FromDepot: "Ate", To: "Lince", Path: []string{"Ate", "Surco", "Lince"}, Distance: 16},
		},
		{
			name: "quita espacios del lugar del accidente",
			req:  Request{AccidentLocation: "  San Isidro ", Depots: []string{"Miraflores"}, Graph: lima},
			want: Response{FromDepot: "Miraflores", To: "San Isidro", Path: []string{"Miraflores", "San Isidro"}, Distance: 7},
		},
		{name: "accidente vacío", req: Request{AccidentLocation: "  ", Depots: []string{"Ate"}, Graph: lima}, wantErr: ErrInvalidRequest},
		{name: "sin grafo en ningún lado", req: Request{AccidentLocation: "Surco", Depots: []string{"Ate"}}, wantErr: graph.ErrEmptyGraph},
		{name: "sin bases", req: Request{AccidentLocation: "Surco", Graph: lima}, wantErr: graph.ErrNoDepots},
		{
			name:    "distrito inalcanzable",
			req:     Request{AccidentLocation: "Callao", Depots: []string{"Ate"}, Graph: graph.Graph{"Ate": {"Surco": 1}, "Callao": {}}},
			wantErr: graph.ErrUnreachable,
		},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			got, err := NewService(c.def).Optimal(c.req)
			if c.wantErr != nil {
				if !errors.Is(err, c.wantErr) {
					t.Fatalf("error = %v, se esperaba %v", err, c.wantErr)
				}
				return
			}
			if err != nil {
				t.Fatalf("error inesperado: %v", err)
			}
			if !reflect.DeepEqual(got, c.want) {
				t.Fatalf("got %+v, want %+v", got, c.want)
			}
		})
	}
}
