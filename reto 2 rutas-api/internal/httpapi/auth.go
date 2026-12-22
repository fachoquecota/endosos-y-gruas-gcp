package httpapi

import (
	"crypto/subtle"
	"encoding/json"
	"net/http"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// AuthConfig: JWT HS256 con emisor, audiencia y credenciales de cliente (client credentials).
type AuthConfig struct {
	Secret       []byte
	Issuer       string
	Audience     string
	TTL          time.Duration
	ClientID     string
	ClientSecret string
}

func equal(a, b string) bool { return subtle.ConstantTimeCompare([]byte(a), []byte(b)) == 1 }

// tokenHandler: POST /v1/auth/token { clientId, clientSecret } → { access_token, token_type, expires_in }
func (a AuthConfig) tokenHandler(w http.ResponseWriter, r *http.Request) {
	var body struct {
		ClientID     string `json:"clientId"`
		ClientSecret string `json:"clientSecret"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "BAD_REQUEST", "JSON mal formado")
		return
	}
	if !equal(body.ClientID, a.ClientID) || !equal(body.ClientSecret, a.ClientSecret) {
		writeError(w, http.StatusUnauthorized, "UNAUTHORIZED", "credenciales de cliente inválidas")
		return
	}
	now := time.Now()
	token, err := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.RegisteredClaims{
		Issuer: a.Issuer, Audience: jwt.ClaimStrings{a.Audience}, Subject: body.ClientID,
		IssuedAt: jwt.NewNumericDate(now), ExpiresAt: jwt.NewNumericDate(now.Add(a.TTL)),
	}).SignedString(a.Secret)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "INTERNAL", "no se pudo firmar el token")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"access_token": token, "token_type": "Bearer", "expires_in": int(a.TTL.Seconds())})
}

// requireJWT valida firma (solo HS256), expiración, emisor y audiencia.
func (a AuthConfig) requireJWT(next http.Handler) http.Handler {
	parser := jwt.NewParser(jwt.WithValidMethods([]string{"HS256"}), jwt.WithIssuer(a.Issuer),
		jwt.WithAudience(a.Audience), jwt.WithExpirationRequired(), jwt.WithLeeway(15*time.Second))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		raw, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
		if !ok || raw == "" {
			writeError(w, http.StatusUnauthorized, "UNAUTHORIZED", "falta el token Bearer")
			return
		}
		if _, err := parser.Parse(raw, func(*jwt.Token) (any, error) { return a.Secret, nil }); err != nil {
			writeError(w, http.StatusUnauthorized, "UNAUTHORIZED", "token inválido o vencido")
			return
		}
		next.ServeHTTP(w, r)
	})
}
