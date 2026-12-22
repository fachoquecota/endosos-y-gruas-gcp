package httpapi

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/reto-interseguro/rutas-api/internal/route"
)

const pdfRequest = `{"accidentLocation":"San Isidro","depots":["Miraflores","Ate"],"graph":{
 "Miraflores":{"San Isidro":7,"Barranco":3},"San Isidro":{"Miraflores":7,"Lince":4},"Barranco":{"Miraflores":3,"Surco":5},
 "Lince":{"San Isidro":4,"Surco":6},"Surco":{"Barranco":5,"Lince":6,"Ate":10},"Ate":{"Surco":10}}}`

func newTestServer(t *testing.T) (http.Handler, string) {
	auth := AuthConfig{Secret: []byte("secreto-de-pruebas-de-al-menos-32-caracteres"), Issuer: "rutas-api",
		Audience: "reto-interseguro", TTL: time.Hour, ClientID: "cliente", ClientSecret: "clave"}
	h := NewRouter(route.NewService(nil), auth, "*")
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/v1/auth/token", strings.NewReader(`{"clientId":"cliente","clientSecret":"clave"}`)))
	if rec.Code != http.StatusOK {
		t.Fatalf("token: %d", rec.Code)
	}
	var tok struct{ AccessToken string `json:"access_token"` }
	_ = json.Unmarshal(rec.Body.Bytes(), &tok)
	return h, tok.AccessToken
}

func call(h http.Handler, path, body, token string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodPost, path, strings.NewReader(body))
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func TestOptimalRoute(t *testing.T) {
	h, token := newTestServer(t)

	t.Run("200 con el ejemplo del PDF", func(t *testing.T) {
		rec := call(h, "/v1/routes/optimal", pdfRequest, token)
		want := `{"fromDepot":"Miraflores","to":"San Isidro","path":["Miraflores","San Isidro"],"distance":7}`
		if rec.Code != 200 || strings.TrimSpace(rec.Body.String()) != want {
			t.Fatalf("%d %s", rec.Code, rec.Body.String())
		}
	})
	t.Run("401 sin token", func(t *testing.T) {
		if rec := call(h, "/v1/routes/optimal", pdfRequest, ""); rec.Code != 401 {
			t.Fatalf("got %d", rec.Code)
		}
	})
	t.Run("401 token inválido", func(t *testing.T) {
		if rec := call(h, "/v1/routes/optimal", pdfRequest, token+"x"); rec.Code != 401 {
			t.Fatalf("got %d", rec.Code)
		}
	})
	t.Run("401 credenciales de cliente incorrectas", func(t *testing.T) {
		if rec := call(h, "/v1/auth/token", `{"clientId":"cliente","clientSecret":"otra"}`, ""); rec.Code != 401 {
			t.Fatalf("got %d", rec.Code)
		}
	})
	t.Run("400 JSON mal formado o campo desconocido", func(t *testing.T) {
		for _, body := range []string{`{`, `{"accidentLocation":"A","depots":["A"],"otro":1}`} {
			if rec := call(h, "/v1/routes/optimal", body, token); rec.Code != 400 {
				t.Fatalf("%s → %d", body, rec.Code)
			}
		}
	})
	t.Run("400 distrito inexistente", func(t *testing.T) {
		body := strings.Replace(pdfRequest, `"San Isidro","depots"`, `"Cusco","depots"`, 1)
		if rec := call(h, "/v1/routes/optimal", body, token); rec.Code != 400 {
			t.Fatalf("got %d %s", rec.Code, rec.Body.String())
		}
	})
	t.Run("422 UNREACHABLE", func(t *testing.T) {
		body := `{"accidentLocation":"Callao","depots":["Miraflores"],"graph":{"Miraflores":{"Barranco":3},"Callao":{}}}`
		rec := call(h, "/v1/routes/optimal", body, token)
		if rec.Code != 422 || !strings.Contains(rec.Body.String(), "UNREACHABLE") {
			t.Fatalf("%d %s", rec.Code, rec.Body.String())
		}
	})
	t.Run("versionamiento: sin /v1 no existe", func(t *testing.T) {
		if rec := call(h, "/routes/optimal", pdfRequest, token); rec.Code != 404 {
			t.Fatalf("got %d", rec.Code)
		}
	})
}

func TestCORSListaDeOrigenes(t *testing.T) {
	auth := AuthConfig{Secret: []byte("secreto-de-pruebas-de-al-menos-32-caracteres"), Issuer: "rutas-api",
		Audience: "reto-interseguro", TTL: time.Hour, ClientID: "cliente", ClientSecret: "clave"}
	h := NewRouter(route.NewService(nil), auth, "https://a.run.app, https://b.run.app")
	for origen, esperado := range map[string]string{
		"https://a.run.app":    "https://a.run.app",
		"https://b.run.app":    "https://b.run.app",
		"https://otro.example": "",
	} {
		req := httptest.NewRequest(http.MethodOptions, "/v1/routes/optimal", nil)
		req.Header.Set("Origin", origen)
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		if got := rec.Header().Get("Access-Control-Allow-Origin"); got != esperado {
			t.Errorf("origen %s: allow-origin = %q, se esperaba %q", origen, got, esperado)
		}
	}
}
