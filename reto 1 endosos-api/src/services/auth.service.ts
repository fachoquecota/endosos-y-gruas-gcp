import Jwt from '@hapi/jwt';
import { timingSafeEqual } from 'node:crypto';

export interface AuthSettings {
  secret: string;
  issuer: string;
  audience: string;
  ttlSec: number;
  clientId: string;
  clientSecret: string;
}

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Emite un JWT (client credentials) para las apps cliente. */
export class AuthService {
  constructor(private readonly settings: AuthSettings) {}

  issueToken(clientId: string, clientSecret: string): { access_token: string; token_type: 'Bearer'; expires_in: number } | null {
    if (!same(clientId, this.settings.clientId) || !same(clientSecret, this.settings.clientSecret)) return null;
    const token = Jwt.token.generate(
      { aud: this.settings.audience, iss: this.settings.issuer, sub: clientId },
      { key: this.settings.secret, algorithm: 'HS256' },
      { ttlSec: this.settings.ttlSec }
    );
    return { access_token: token, token_type: 'Bearer', expires_in: this.settings.ttlSec };
  }
}
