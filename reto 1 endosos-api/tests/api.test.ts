import { Server } from '@hapi/hapi';
import { createServer } from '../src/server';
import { InMemoryTemplateRepository } from './fixtures/in-memory.repository';
import { pdfInput, pdfOutput } from './fixtures/pdf-example';
import { rumboTemplate } from './fixtures/rumbo.template';

const auth = {
  secret: 'secreto-de-pruebas-de-al-menos-32-caracteres',
  issuer: 'endosos-api', audience: 'reto-interseguro', ttlSec: 3600,
  clientId: 'cliente', clientSecret: 'clave'
};

describe('API /v1', () => {
  let server: Server;
  let token: string;

  beforeAll(async () => {
    server = await createServer({ auth, templateRepository: new InMemoryTemplateRepository([rumboTemplate]) });
    const res = await server.inject({ method: 'POST', url: '/v1/auth/token', payload: { clientId: 'cliente', clientSecret: 'clave' } });
    token = (res.result as any).access_token;
  });

  const translate = (payload: object, bearer: string | null = token) =>
    server.inject({ method: 'POST', url: '/v1/endorse/translate', payload, headers: bearer ? { authorization: `Bearer ${bearer}` } : {} });

  it('GET /health no requiere token', async () => {
    expect((await server.inject('/health')).statusCode).toBe(200);
  });

  it('emite token solo con credenciales válidas', async () => {
    const bad = await server.inject({ method: 'POST', url: '/v1/auth/token', payload: { clientId: 'cliente', clientSecret: 'otra' } });
    expect(bad.statusCode).toBe(401);
    expect(token).toMatch(/^ey/);
  });

  it('200: traduce el ejemplo del PDF', async () => {
    const res = await translate(pdfInput);
    expect(res.statusCode).toBe(200);
    expect(res.result).toEqual(pdfOutput);
  });

  it('401: sin token o con token inválido', async () => {
    expect((await translate(pdfInput, null)).statusCode).toBe(401);
    expect((await translate(pdfInput, 'token.falso.x')).statusCode).toBe(401);
  });

  it('400: falta producto o tipoEndoso, o llega un objeto anidado', async () => {
    const { producto, ...sinProducto } = pdfInput;
    expect((await translate(sinProducto)).statusCode).toBe(400);
    expect((await translate({ ...pdfInput, plan: { x: 1 } })).statusCode).toBe(400);
  });

  it('404: no hay plantilla para el producto', async () => {
    const res = await translate({ ...pdfInput, producto: 'RentaTotal' });
    expect(res.statusCode).toBe(404);
  });

  it('422: devuelve la lista de campos faltantes', async () => {
    const { fechaEfectiva, ...incompleto } = pdfInput;
    const res = await translate(incompleto);
    expect(res.statusCode).toBe(422);
    expect((res.result as any).missing).toEqual(['fechaEfectiva']);
  });

  it('versionamiento: la ruta sin /v1 no existe', async () => {
    const res = await server.inject({ method: 'POST', url: '/endorse/translate', payload: pdfInput, headers: { authorization: `Bearer ${token}` } });
    expect(res.statusCode).toBe(404);
  });
});
