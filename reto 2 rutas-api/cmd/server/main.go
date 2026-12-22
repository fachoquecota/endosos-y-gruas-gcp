package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/reto-interseguro/rutas-api/internal/graphfile"
	"github.com/reto-interseguro/rutas-api/internal/httpapi"
	"github.com/reto-interseguro/rutas-api/internal/route"
)

func env(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}

func mustEnv(key string) string {
	v := os.Getenv(key)
	if v == "" {
		log.Fatalf("falta la variable de entorno %s", key)
	}
	return v
}

func main() {
	auth := httpapi.AuthConfig{
		Secret:       []byte(mustEnv("JWT_SECRET")),
		Issuer:       env("JWT_ISSUER", "rutas-api"),
		Audience:     env("JWT_AUDIENCE", "reto-interseguro"),
		TTL:          time.Hour,
		ClientID:     mustEnv("CLIENT_ID"),
		ClientSecret: mustEnv("CLIENT_SECRET"),
	}
	// Raíz de composición: aquí se conectan el adaptador de archivo, el caso de uso y el adaptador HTTP.
	defaultGraph, err := graphfile.Load(env("GRAPH_FILE", "graph.json"))
	if err != nil {
		log.Fatalf("grafo por defecto: %v", err)
	}
	if defaultGraph == nil {
		log.Print("sin grafo por defecto: cada solicitud debe traer su grafo")
	}
	svc := route.NewService(defaultGraph)
	srv := &http.Server{
		Addr:              ":" + env("PORT", "8080"),
		Handler:           httpapi.NewRouter(svc, auth, env("CORS_ORIGIN", "*")),
		ReadHeaderTimeout: 5 * time.Second,
	}

	go func() {
		log.Printf("rutas-api escuchando en %s", srv.Addr)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatal(err)
		}
	}()
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	_ = srv.Shutdown(ctx)
}
