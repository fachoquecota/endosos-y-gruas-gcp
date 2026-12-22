import { env } from '@/config/env';

/** Respuesta HTTP tal cual: el código y el cuerpo JSON. */
export interface ApiResult<T = unknown> {
  status: number;
  body: T;
}

interface CachedToken {
  value: string;
  expiresAt: number;
}

/** Un token JWT por API, reutilizado hasta 30 s antes de que venza. */
const tokens = new Map<string, CachedToken>();

async function getToken(baseUrl: string): Promise<string> {
  const cached = tokens.get(baseUrl);
  if (cached && cached.expiresAt > Date.now() + 30_000) return cached.value;

  const res = await fetch(`${baseUrl}/v1/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(env.client),
  });
  if (!res.ok) throw new Error(`No se pudo obtener el token (${res.status})`);

  const data: { access_token: string; expires_in: number } = await res.json();
  tokens.set(baseUrl, { value: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 });
  return data.access_token;
}

/** POST con JSON y el JWT de esa API. Devuelve el código y el cuerpo, también en errores 4xx. */
export async function postJson<T>(baseUrl: string, path: string, body: unknown): Promise<ApiResult<T>> {
  const token = await getToken(baseUrl);
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}
