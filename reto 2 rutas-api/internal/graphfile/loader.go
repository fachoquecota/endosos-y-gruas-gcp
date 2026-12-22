// Package graphfile es un adaptador de salida: lee el grafo por defecto (el mapa de Lima)
// desde un archivo JSON. Cambiar el mapa es cambiar el archivo, sin tocar la lógica.
package graphfile

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"

	"github.com/reto-interseguro/rutas-api/internal/graph"
)

// Load lee y valida el grafo del archivo.
// Si path está vacío o el archivo no existe devuelve (nil, nil): el servicio funcionará solo con
// los grafos que lleguen en cada solicitud. Un archivo ilegible, mal formado o inválido es un error.
func Load(path string) (graph.Graph, error) {
	if path == "" {
		return nil, nil
	}
	data, err := os.ReadFile(path)
	if errors.Is(err, fs.ErrNotExist) {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("leer %s: %w", path, err)
	}
	var g graph.Graph
	if err := json.Unmarshal(data, &g); err != nil {
		return nil, fmt.Errorf("%s no es un JSON válido: %w", path, err)
	}
	if err := g.Validate(); err != nil {
		return nil, fmt.Errorf("%s: %w", path, err)
	}
	return g, nil
}
