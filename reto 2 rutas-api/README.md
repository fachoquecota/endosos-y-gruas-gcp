# rutas-api · Reto 2

Servicio en Go 1.24 que elige la base de grúas más cercana a un siniestro y devuelve la ruta más corta (Dijkstra multi-origen). Solo usa la librería estándar, más golang-jwt para el token.

| Endpoint | Qué hace |
|---|---|
| `GET /health` | Salud (sin token) |
| `POST /v1/auth/token` | Entrega un JWT a un cliente registrado |
| `POST /v1/routes/optimal` | Ruta óptima (con JWT) |

## Arquitectura

### Hexagonal, a la manera de Go

En Go no se crean carpetas `domain/`, `application/` ni `adapters/`: cada capa es un paquete dentro de `internal/`. Las dependencias apuntan siempre hacia el dominio:

```
cmd/server (raíz de composición)
   │ conecta
   ▼
internal/httpapi  ──►  internal/route  ──►  internal/graph  ◄──  internal/graphfile
 adaptador de           aplicación          dominio             adaptador de salida
 entrada (HTTP)         (caso de uso)       (Dijkstra puro)     (grafo desde archivo)
```

| Paquete | Rol | Qué contiene | Depende de |
|---|---|---|---|
| `internal/graph` | **Dominio** | `Graph`, `NearestDepot` (Dijkstra multi-origen en una pasada, O((V+E) log V)) y los errores del dominio (`ErrUnreachable`, etc.) | nada (solo la librería estándar) |
| `internal/route` | **Aplicación** | Caso de uso «ruta óptima»: valida la solicitud y elige el grafo (el de la solicitud o el de por defecto) | `graph` |
| `internal/httpapi` | **Adaptador de entrada** | Rutas `/v1`, JWT, CORS, el contrato JSON (`dto.go`) y la traducción de errores a códigos HTTP | `route` (por el puerto `Optimizer`) y `graph` (sus errores) |
| `internal/graphfile` | **Adaptador de salida** | Lee y valida el mapa por defecto (`graph.json`) | `graph` |
| `cmd/server` | **Raíz de composición** | Lee la configuración y conecta archivo → caso de uso → HTTP | todos |

Decisiones:

- **El dominio es puro.** `graph` no sabe de HTTP, JSON, archivos ni variables de entorno. Por eso se prueba con tablas de casos y un benchmark.
- **El contrato JSON vive en el adaptador.** `route.Request` y `route.Response` no llevan etiquetas JSON. `httpapi/dto.go` define el formato de transporte y lo traduce. Cambiar el formato de la API no toca el caso de uso.
- **Puerto de entrada.** El router recibe un `Optimizer` (interfaz), no el servicio concreto.
- **Mapa intercambiable.** Cambiar el mapa de Lima es cambiar `graph.json` (o `GRAPH_FILE`). Además, cada solicitud puede traer su propio grafo.

### SOLID

| Principio | Dónde |
|---|---|
| **S** · Responsabilidad única | Algoritmo (`graph`), reglas del caso de uso (`route`), transporte (`httpapi`) y carga del mapa (`graphfile`) en paquetes separados |
| **O** · Abierto/cerrado | Un mapa nuevo o una fuente nueva de mapas (otro adaptador) no cambia el dominio ni el caso de uso |
| **L** · Sustitución de Liskov | Cualquier implementación de `Optimizer` sirve al router. Las pruebas pueden usar una falsa |
| **I** · Segregación de interfaces | `Optimizer` tiene un solo método: `Optimal` |
| **D** · Inversión de dependencias | `httpapi` depende de la interfaz `Optimizer`. Las piezas concretas se conectan en `cmd/server` |

### DDD (en su justa medida)

- **Contexto acotado:** «asistencia vehicular: grúas», con su propio lenguaje: siniestro (`accidentLocation`), bases (`depots`), distritos y distancias.
- **Dominio puro y sin estado:** un servicio de dominio (`NearestDepot`) sobre el grafo.
- No hay agregados ni repositorios, porque no hay nada que persistir.

## Pruebas

```bash
go test ./... -cover
go test ./internal/graph -bench .   # ~5,7 ms con 10 000 distritos
```

| Paquete | Casos | Cobertura |
|---|---|---|
| `graph` | 12 (ejemplo del PDF, empate, base en el mismo distrito, inalcanzable, pesos negativos, grafo vacío…) | 98,3 % |
| `route` | 8 (grafo por defecto o de la solicitud, accidente vacío, sin bases, inalcanzable…) | 100 % |
| `httpapi` | 9 (token, 401, 400, 422, 404, CORS con lista de orígenes) | 91,2 % |
| `graphfile` | 7 (archivo del repo, inexistente, mal formado, vacío, peso negativo, válido) | 92,3 % |

En total son 36 casos.
