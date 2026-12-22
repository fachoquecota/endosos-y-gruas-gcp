import Jwt from '@hapi/jwt';
import { Plugin } from '@hapi/hapi';
import { AuthSettings } from '../services/auth.service';

/** Estrategia JWT por defecto: toda ruta exige Bearer salvo las marcadas con auth: false. */
export const authPlugin: Plugin<AuthSettings> = {
  name: 'auth-jwt',
  async register(server, settings) {
    await server.register(Jwt);
    server.auth.strategy('jwt', 'jwt', {
      keys: { key: settings.secret, algorithms: ['HS256'] },
      verify: { aud: settings.audience, iss: settings.issuer, sub: false, nbf: true, exp: true, maxAgeSec: settings.ttlSec, timeSkewSec: 15 },
      validate: (artifacts: any) => ({ isValid: true, credentials: { clientId: artifacts.decoded.payload.sub } })
    });
    server.auth.default('jwt');
  }
};
