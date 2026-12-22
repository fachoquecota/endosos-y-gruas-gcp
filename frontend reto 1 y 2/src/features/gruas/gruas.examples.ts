import type { ExampleSet } from '@/shared/types/example';
import { limaGraph } from './data/lima';
import type { RouteRequest } from './gruas.types';

/** Casos del reto 2: el ejemplo del PDF, otro siniestro y un distrito sin conexión. */
export const rutaExamples: ExampleSet<RouteRequest> = {
  pdf: { label: 'Ejemplo del PDF', data: { accidentLocation: 'San Isidro', depots: ['Miraflores', 'Ate'], graph: limaGraph } },
  surco: { label: 'Accidente en Surco', data: { accidentLocation: 'Surco', depots: ['Miraflores', 'Ate'], graph: limaGraph } },
  aislado: {
    label: 'Distrito sin conexión (422)',
    data: { accidentLocation: 'Callao', depots: ['Miraflores', 'Ate'], graph: { ...limaGraph, Callao: {} } },
  },
};
