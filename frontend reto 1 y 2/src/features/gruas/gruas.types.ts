/** Grafo de distritos: distrito → { vecino: distancia }. */
export type Graph = Record<string, Record<string, number>>;

/** Entrada de POST /v1/routes/optimal. */
export interface RouteRequest {
  accidentLocation: string;
  depots: string[];
  graph: Graph;
}

/** Salida de POST /v1/routes/optimal cuando hay ruta. */
export interface RouteResponse {
  fromDepot: string;
  to: string;
  path: string[];
  distance: number;
}
