import Boom from '@hapi/boom';
import { Request } from '@hapi/hapi';
import { AuthService } from '../services/auth.service';

export class AuthController {
  constructor(private readonly service: AuthService) {}

  token = (request: Request) => {
    const { clientId, clientSecret } = request.payload as { clientId: string; clientSecret: string };
    const token = this.service.issueToken(clientId, clientSecret);
    if (!token) throw Boom.unauthorized('Credenciales de cliente inválidas');
    return token;
  };
}
