// Package route es la capa de aplicación (caso de uso «ruta óptima»): valida la solicitud,
// elige el grafo y delega el cálculo al dominio (paquete graph).
package route

import (
	"errors"
	"strings"

	"github.com/reto-interseguro/rutas-api/internal/graph"
)

// Request es lo que necesita el caso de uso. No sabe de JSON ni de HTTP:
// el adaptador httpapi traduce su propio contrato a este tipo.
type Request struct {
	AccidentLocation string
	Depots           []string
	Graph            graph.Graph // opcional: si viene vacío se usa el grafo por defecto
}

// Response es el resultado del caso de uso.
type Response struct {
	FromDepot string
	To        string
	Path      []string
	Distance  float64
}

var ErrInvalidRequest = errors.New("solicitud inválida")

// Service calcula la ruta óptima. Si la solicitud no trae grafo usa el grafo por defecto (graph.json),
// así el mapa de Lima puede cambiar sin tocar la lógica.
type Service struct {
	defaultGraph graph.Graph
}

func NewService(defaultGraph graph.Graph) *Service { return &Service{defaultGraph: defaultGraph} }

func (s *Service) Optimal(req Request) (Response, error) {
	req.AccidentLocation = strings.TrimSpace(req.AccidentLocation)
	if req.AccidentLocation == "" {
		return Response{}, errors.Join(ErrInvalidRequest, errors.New("accidentLocation es obligatorio"))
	}
	g := req.Graph
	if len(g) == 0 {
		g = s.defaultGraph
	}
	res, err := graph.NearestDepot(g, req.Depots, req.AccidentLocation)
	if err != nil {
		return Response{}, err
	}
	return Response{FromDepot: res.FromDepot, To: res.To, Path: res.Path, Distance: res.Distance}, nil
}
