package httpapi

import (
	"github.com/reto-interseguro/rutas-api/internal/graph"
	"github.com/reto-interseguro/rutas-api/internal/route"
)

// Contrato JSON de POST /v1/routes/optimal. Vive en el adaptador HTTP para que la capa
// de aplicación (route) no dependa del formato de transporte.

type optimalRouteRequest struct {
	AccidentLocation string      `json:"accidentLocation"`
	Depots           []string    `json:"depots"`
	Graph            graph.Graph `json:"graph,omitempty"`
}

func (r optimalRouteRequest) toUseCase() route.Request {
	return route.Request{AccidentLocation: r.AccidentLocation, Depots: r.Depots, Graph: r.Graph}
}

type optimalRouteResponse struct {
	FromDepot string   `json:"fromDepot"`
	To        string   `json:"to"`
	Path      []string `json:"path"`
	Distance  float64  `json:"distance"`
}

func newOptimalRouteResponse(r route.Response) optimalRouteResponse {
	return optimalRouteResponse{FromDepot: r.FromDepot, To: r.To, Path: r.Path, Distance: r.Distance}
}
