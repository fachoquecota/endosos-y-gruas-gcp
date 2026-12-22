import { useState } from 'react';
import { env } from '@/config/env';
import type { ApiResult } from '@/shared/api/http-client';
import { JsonPanel } from '@/shared/components/JsonPanel';
import { GraphView } from './components/GraphView';
import { OPTIMAL_ROUTE_PATH, findOptimalRoute } from './gruas.api';
import { rutaExamples } from './gruas.examples';
import type { RouteRequest, RouteResponse } from './gruas.types';

/** Reto 2: rutas óptimas de grúas, con el grafo dibujado y la ruta resaltada. */
export function GruasPage() {
  const [input, setInput] = useState<RouteRequest | null>(rutaExamples.pdf.data);
  const [path, setPath] = useState<string[]>([]);

  const onResult = (body: unknown, res: ApiResult) => {
    setInput(body as RouteRequest);
    setPath(res.status === 200 ? (res.body as RouteResponse).path : []);
  };

  return (
    <section>
      <h2>Rutas óptimas de grúas</h2>
      <p className="lead">
        Indica el distrito del siniestro, las bases y la red de distritos; el servicio devuelve la base más cercana y la ruta más corta. API: <code>{env.api.rutas}</code>
      </p>
      <JsonPanel title="Solicitud" endpoint={OPTIMAL_ROUTE_PATH} examples={rutaExamples} onSend={findOptimalRoute} onResult={onResult} />
      <div className="card">
        <GraphView input={input} path={path} />
        <p className="hint">Rojo: siniestro · Azul: bases · Verde: ruta elegida</p>
      </div>
    </section>
  );
}
