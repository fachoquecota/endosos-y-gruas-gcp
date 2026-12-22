import { useState } from 'react';
import type { ApiResult } from '@/shared/api/http-client';
import type { ExampleSet } from '@/shared/types/example';

interface JsonPanelProps {
  title: string;
  endpoint: string;
  examples: ExampleSet;
  onSend: (body: unknown) => Promise<ApiResult>;
  onResult?: (input: unknown, result: ApiResult) => void;
}

/** Editor de entrada, botón de envío y salida. Lo usan las dos pantallas. */
export function JsonPanel({ title, endpoint, examples, onSend, onResult }: JsonPanelProps) {
  const first = Object.keys(examples)[0];
  const [example, setExample] = useState(first);
  const [input, setInput] = useState(JSON.stringify(examples[first].data, null, 2));
  const [result, setResult] = useState<ApiResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const choose = (key: string) => {
    setExample(key);
    setInput(JSON.stringify(examples[key].data, null, 2));
    setResult(null);
    setError(null);
  };

  const send = async () => {
    setError(null);
    let body: unknown;
    try {
      body = JSON.parse(input);
    } catch {
      setError('El JSON de entrada está mal formado');
      return;
    }
    setLoading(true);
    try {
      const res = await onSend(body);
      setResult(res);
      onResult?.(body, res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error de red');
    } finally {
      setLoading(false);
    }
  };

  const ok = result && result.status >= 200 && result.status < 300;
  return (
    <div className="grid2">
      <div>
        <div className="row">
          <b>{title}</b>
          <select value={example} onChange={(e) => choose(e.target.value)}>
            {Object.entries(examples).map(([key, ex]) => (
              <option key={key} value={key}>{ex.label}</option>
            ))}
          </select>
        </div>
        <textarea className="code" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
        <div className="row">
          <button onClick={send} disabled={loading}>{loading ? 'Enviando…' : `POST ${endpoint}`}</button>
        </div>
        {error && <div className="msg err">{error}</div>}
      </div>
      <div>
        <div className="row">
          <b>Respuesta</b>
          {result && <span className={`badge ${ok ? 'ok' : 'err'}`}>HTTP {result.status}</span>}
        </div>
        <pre className="code">{result ? JSON.stringify(result.body, null, 2) : '// Envía la solicitud para ver la respuesta'}</pre>
      </div>
    </div>
  );
}
