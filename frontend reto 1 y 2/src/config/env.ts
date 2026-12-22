/**
 * Configuración que Vite inyecta al compilar (variables VITE_*).
 * En la nube las pone cloudbuild.yaml; en local, docker-compose.yml o un .env.
 */
export const env = {
  api: {
    endosos: import.meta.env.VITE_ENDOSOS_URL ?? 'http://localhost:3000',
    rutas: import.meta.env.VITE_RUTAS_URL ?? 'http://localhost:8080',
  },
  client: {
    clientId: import.meta.env.VITE_CLIENT_ID ?? 'reto-frontend',
    clientSecret: import.meta.env.VITE_CLIENT_SECRET ?? 'reto-frontend-secreto',
  },
} as const;
