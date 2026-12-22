import { limaPositions } from '../data/lima';
import type { RouteRequest } from '../gruas.types';

const COLOR = { accident: '#b42318', depot: '#0b5cad', route: '#127a46', edge: '#b9c3d3', node: '#fff' };

/** Dibuja el grafo y resalta la ruta devuelta por el API. Los distritos sin posición conocida van en círculo. */
export function GraphView({ input, path }: { input: RouteRequest | null; path: string[] }) {
  if (!input?.graph) return null;

  const names = [...new Set([...Object.keys(input.graph), ...Object.values(input.graph).flatMap(Object.keys)])];
  const others = names.filter((n) => !limaPositions[n]);
  const pos: Record<string, [number, number]> = Object.fromEntries(
    names.map((n) => {
      if (limaPositions[n]) return [n, limaPositions[n]];
      const angle = (others.indexOf(n) / others.length) * 2 * Math.PI - Math.PI / 2;
      return [n, [260 + 190 * Math.cos(angle), 220 + 170 * Math.sin(angle)]];
    }),
  );

  const inPath = (a: string, b: string) => {
    const i = path.indexOf(a);
    return i >= 0 && (path[i + 1] === b || path[i - 1] === b);
  };

  // Una sola línea por par de distritos, aunque el grafo traiga ambos sentidos.
  const edges = new Map<string, [string, string, number]>();
  Object.entries(input.graph).forEach(([a, neighbors]) =>
    Object.entries(neighbors).forEach(([b, w]) => {
      const key = [a, b].sort().join('|');
      if (!edges.has(key)) edges.set(key, [a, b, w]);
    }),
  );

  const fillOf = (n: string) =>
    n === input.accidentLocation ? COLOR.accident : input.depots?.includes(n) ? COLOR.depot : path.includes(n) ? COLOR.route : COLOR.node;

  return (
    <svg viewBox="0 0 520 450" className="graph">
      {[...edges.values()].map(([a, b, w]) => {
        const [x1, y1] = pos[a];
        const [x2, y2] = pos[b];
        const hot = inPath(a, b);
        return (
          <g key={a + b}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={hot ? COLOR.route : COLOR.edge} strokeWidth={hot ? 6 : 2} />
            <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 4} textAnchor="middle" fontSize="12">{w}</text>
          </g>
        );
      })}
      {names.map((n) => {
        const [x, y] = pos[n];
        return (
          <g key={n}>
            <circle cx={x} cy={y} r={18} fill={fillOf(n)} stroke="#5b6578" />
            <text x={x} y={y + 34} textAnchor="middle" fontSize="13" fontWeight={600}>{n}</text>
          </g>
        );
      })}
    </svg>
  );
}
