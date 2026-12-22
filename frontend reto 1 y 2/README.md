# Frontend · Retos 1 y 2

Web en React 19 + Vite + TypeScript con una pestaña por reto. Llama a las dos APIs con JWT. En producción la sirve nginx desde Cloud Run.

## Estructura

Organizada por funcionalidad (*feature*): cada reto tiene su página, su llamada al API, sus ejemplos y sus tipos. Lo que usan los dos está en `shared/`.

```
src/
├── main.tsx                      Punto de entrada
├── app/
│   └── App.tsx                   Cabecera y pestañas (una por reto)
├── config/
│   └── env.ts                    URLs de las APIs y cliente (variables VITE_*)
├── shared/
│   ├── api/http-client.ts        Token JWT por API (con caché) y postJson
│   ├── components/JsonPanel.tsx  Editor de entrada, envío y respuesta
│   └── types/example.ts          Tipo de los ejemplos precargados
├── features/
│   ├── endosos/                  Reto 1
│   │   ├── EndososPage.tsx
│   │   ├── endosos.api.ts        POST /v1/endorse/translate
│   │   ├── endosos.examples.ts   PDF, producto nuevo, 422 y 404
│   │   └── index.ts
│   └── gruas/                    Reto 2
│       ├── GruasPage.tsx
│       ├── gruas.api.ts          POST /v1/routes/optimal
│       ├── gruas.examples.ts     PDF, Surco y distrito sin conexión
│       ├── gruas.types.ts        Graph, RouteRequest, RouteResponse
│       ├── components/GraphView.tsx   Dibujo del grafo con la ruta resaltada
│       ├── data/lima.ts          Mapa del enunciado y posición de cada distrito
│       └── index.ts
└── styles/
    └── index.css
```

Reglas:

- Las páginas solo arman la pantalla; la llamada HTTP vive en `*.api.ts`.
- Una funcionalidad no importa de otra. Lo común va a `shared/`.
- Cada funcionalidad expone su página por `index.ts`.
- El alias `@/` apunta a `src/`. Está configurado en `tsconfig.app.json` y en `vite.config.ts`.

## Variables (se fijan al compilar)

| Variable | Para qué | Valor local por defecto |
|---|---|---|
| `VITE_ENDOSOS_URL` | URL de endosos-api | `http://localhost:3000` |
| `VITE_RUTAS_URL` | URL de rutas-api | `http://localhost:8080` |
| `VITE_CLIENT_ID` | Cliente que pide el token | `reto-frontend` |
| `VITE_CLIENT_SECRET` | Clave de ese cliente | la de `docker-compose.yml` |

En la nube las pone `cloudbuild.yaml`. La clave sale de Secret Manager.

## Comandos

```bash
npm ci
npm run dev      # desarrollo en http://localhost:5173
npm run build    # comprobación de tipos + compilación en dist/
npm run lint     # oxlint
```
