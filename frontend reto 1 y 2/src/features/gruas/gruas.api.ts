import { env } from '@/config/env';
import { postJson } from '@/shared/api/http-client';
import type { RouteResponse } from './gruas.types';

export const OPTIMAL_ROUTE_PATH = '/v1/routes/optimal';

/** Pide la base más cercana al siniestro y la ruta más corta. */
export const findOptimalRoute = (body: unknown) => postJson<RouteResponse>(env.api.rutas, OPTIMAL_ROUTE_PATH, body);
