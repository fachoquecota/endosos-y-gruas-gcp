import Hapi from '@hapi/hapi';
import { AuthController } from './controllers/auth.controller';
import { EndorseController } from './controllers/endorse.controller';
import { authPlugin } from './plugins/auth.plugin';
import { errorsPlugin } from './plugins/errors.plugin';
import { TemplateRepository } from './repositories/template.repository';
import { v1Routes } from './routes/v1.routes';
import { AuthService, AuthSettings } from './services/auth.service';
import { EndorseService } from './services/endorse.service';

export interface ServerDeps {
  port?: number;
  corsOrigin?: string[];
  auth: AuthSettings;
  templateRepository: TemplateRepository;
}

/** Composición: aquí se arman las dependencias (inyección manual, sin contenedor). */
export async function createServer(deps: ServerDeps) {
  const server = Hapi.server({
    port: deps.port ?? 3000,
    host: '0.0.0.0',
    routes: { cors: { origin: deps.corsOrigin ?? ['*'] } }
  });

  await server.register([{ plugin: authPlugin, options: deps.auth }, { plugin: errorsPlugin }]);

  const endorse = new EndorseController(new EndorseService(deps.templateRepository));
  const auth = new AuthController(new AuthService(deps.auth));

  server.route({ method: 'GET', path: '/health', options: { auth: false }, handler: () => ({ status: 'ok' }) });
  server.route(v1Routes(endorse, auth));
  return server;
}
