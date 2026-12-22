import type { Graph } from '../gruas.types';

/** Mapa de distritos del enunciado del reto 2. */
export const limaGraph: Graph = {
  Miraflores: { 'San Isidro': 7, Barranco: 3 },
  'San Isidro': { Miraflores: 7, Lince: 4 },
  Barranco: { Miraflores: 3, Surco: 5 },
  Lince: { 'San Isidro': 4, Surco: 6 },
  Surco: { Barranco: 5, Lince: 6, Ate: 10 },
  Ate: { Surco: 10 },
};

/** Posición aproximada de cada distrito en el dibujo (viewBox 520 × 450). */
export const limaPositions: Record<string, [number, number]> = {
  Miraflores: [140, 320],
  'San Isidro': [120, 140],
  Barranco: [200, 410],
  Lince: [290, 80],
  Surco: [340, 300],
  Ate: [480, 210],
  Callao: [40, 50],
};
