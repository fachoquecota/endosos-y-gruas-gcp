// Package httpapi es el adaptador de entrada HTTP: rutas versionadas, JWT, CORS,
// contrato JSON (dto.go) y traducción de errores del dominio a códigos HTTP.
package httpapi

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/reto-interseguro/rutas-api/internal/route"
)

// Optimizer es el puerto de entrada: el router depende de esta interfaz, no del servicio concreto.
type Optimizer interface {
	Optimal(route.Request) (route.Response, error)
}

const maxBody = 1 << 20 // 1 MB

func NewRouter(svc Optimizer, auth AuthConfig, corsOrigin string) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("POST /v1/auth/token", auth.tokenHandler)
	mux.Handle("POST /v1/routes/optimal", auth.requireJWT(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var req optimalRouteRequest
		dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody))
		dec.DisallowUnknownFields()
		if err := dec.Decode(&req); err != nil {
			writeError(w, http.StatusBadRequest, "BAD_REQUEST", "JSON inválido: "+err.Error())
			return
		}
		res, err := svc.Optimal(req.toUseCase())
		if err != nil {
			writeDomainError(w, err)
			return
		}
		writeJSON(w, http.StatusOK, newOptimalRouteResponse(res))
	})))
	return cors(corsOrigin, mux)
}

// cors acepta "*" o una lista de orígenes separados por comas; con lista, responde solo al origen que coincide.
func cors(origins string, next http.Handler) http.Handler {
	permitidos := map[string]bool{}
	for _, o := range strings.Split(origins, ",") {
		if o = strings.TrimSpace(o); o != "" {
			permitidos[o] = true
		}
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if permitidos["*"] {
			w.Header().Set("Access-Control-Allow-Origin", "*")
		} else {
			w.Header().Add("Vary", "Origin")
			if o := r.Header.Get("Origin"); permitidos[o] {
				w.Header().Set("Access-Control-Allow-Origin", o)
			}
		}
		w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
