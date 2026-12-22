export interface AppConfig {
  port: number;
  databaseUrl: string;
  dbSsl: boolean;
  jwt: { secret: string; issuer: string; audience: string; ttlSec: number };
  client: { id: string; secret: string };
  corsOrigin: string[];
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable de entorno ${name}`);
  return value;
}

export function loadConfig(): AppConfig {
  return {
    port: Number(process.env.PORT ?? 3000),
    databaseUrl: required('DATABASE_URL'),
    dbSsl: process.env.DB_SSL === 'true',
    jwt: {
      secret: required('JWT_SECRET'),
      issuer: process.env.JWT_ISSUER ?? 'endosos-api',
      audience: process.env.JWT_AUDIENCE ?? 'reto-interseguro',
      ttlSec: Number(process.env.JWT_TTL_SEC ?? 3600)
    },
    client: { id: required('CLIENT_ID'), secret: required('CLIENT_SECRET') },
    corsOrigin: (process.env.CORS_ORIGIN ?? '*').split(',').map((o) => o.trim())
  };
}
