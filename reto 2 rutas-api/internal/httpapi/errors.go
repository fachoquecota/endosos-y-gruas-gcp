package httpapi

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/reto-interseguro/rutas-api/internal/graph"
	"github.com/reto-interseguro/rutas-api/internal/route"
)

type apiError struct {
	StatusCode int    `json:"statusCode"`
	Error      string `json:"error"`
	Message    string `json:"message"`
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func writeError(w http.ResponseWriter, status int, code, msg string) {
	writeJSON(w, status, apiError{StatusCode: status, Error: code, Message: msg})
}

// writeDomainError traduce los errores del dominio a códigos HTTP.
func writeDomainError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, graph.ErrUnreachable):
		writeError(w, http.StatusUnprocessableEntity, "UNREACHABLE", err.Error())
	case errors.Is(err, route.ErrInvalidRequest), errors.Is(err, graph.ErrEmptyGraph), errors.Is(err, graph.ErrNoDepots),
		errors.Is(err, graph.ErrUnknownNode), errors.Is(err, graph.ErrNegativeWeight):
		writeError(w, http.StatusBadRequest, "BAD_REQUEST", err.Error())
	default:
		writeError(w, http.StatusInternalServerError, "INTERNAL", "error interno")
	}
}
