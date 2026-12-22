import { ServerRoute } from '@hapi/hapi';
import { AuthController } from '../controllers/auth.controller';
import { EndorseController } from '../controllers/endorse.controller';
import { failAction, tokenPayload, translatePayload } from './validation';

/** Versión 1 del API: todas las rutas cuelgan de /v1. */
export function v1Routes(endorse: EndorseController, auth: AuthController): ServerRoute[] {
  return [
    {
      method: 'POST',
      path: '/v1/auth/token',
      options: { auth: false, validate: { payload: tokenPayload, failAction }, handler: auth.token }
    },
    {
      method: 'POST',
      path: '/v1/endorse/translate',
      options: { validate: { payload: translatePayload, failAction }, handler: endorse.translate }
    }
  ];
}
