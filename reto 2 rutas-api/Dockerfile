# --- build ---
FROM golang:1.24-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/rutas-api ./cmd/server

# --- runtime: imagen mínima, sin shell, usuario no root ---
FROM gcr.io/distroless/static-debian12:nonroot
WORKDIR /app
COPY --from=build /out/rutas-api /app/rutas-api
COPY graph.json /app/graph.json
ENV PORT=8080 GRAPH_FILE=/app/graph.json
EXPOSE 8080
ENTRYPOINT ["/app/rutas-api"]
