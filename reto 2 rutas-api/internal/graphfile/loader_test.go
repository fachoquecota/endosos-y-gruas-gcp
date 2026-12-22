package graphfile

import (
	"errors"
	"os"
	"path/filepath"
	"testing"

	"github.com/reto-interseguro/rutas-api/internal/graph"
)

func write(t *testing.T, content string) string {
	t.Helper()
	p := filepath.Join(t.TempDir(), "graph.json")
	if err := os.WriteFile(p, []byte(content), 0o600); err != nil {
		t.Fatal(err)
	}
	return p
}

func TestLoadArchivoDelRepositorio(t *testing.T) {
	g, err := Load("../../graph.json")
	if err != nil {
		t.Fatalf("graph.json del repo: %v", err)
	}
	if !g.HasNode("San Isidro") || g["Miraflores"]["San Isidro"] != 7 {
		t.Fatalf("grafo inesperado: %v", g)
	}
}

func TestLoad(t *testing.T) {
	cases := []struct {
		name    string
		path    string
		wantNil bool
		wantErr error // nil = sin error; errAny = cualquier error
	}{
		{name: "ruta vacía", path: "", wantNil: true},
		{name: "archivo que no existe", path: filepath.Join(t.TempDir(), "no-existe.json"), wantNil: true},
		{name: "JSON mal formado", path: write(t, "{ mal"), wantErr: errAny},
		{name: "grafo vacío", path: write(t, "{}"), wantErr: graph.ErrEmptyGraph},
		{name: "peso negativo", path: write(t, `{"A":{"B":-1}}`), wantErr: graph.ErrNegativeWeight},
		{name: "válido", path: write(t, `{"A":{"B":2}}`)},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			g, err := Load(c.path)
			switch {
			case c.wantErr == errAny && err == nil:
				t.Fatal("se esperaba un error")
			case c.wantErr != nil && c.wantErr != errAny && !errors.Is(err, c.wantErr):
				t.Fatalf("error = %v, se esperaba %v", err, c.wantErr)
			case c.wantErr == nil && err != nil:
				t.Fatalf("error inesperado: %v", err)
			}
			if c.wantNil && g != nil {
				t.Fatalf("se esperaba grafo nil, llegó %v", g)
			}
		})
	}
}

var errAny = errors.New("cualquier error")
