import { Injectable, Logger } from '@nestjs/common';
import { TokenClaimsSchema, type TokenClaims } from '@spl/contracts';
import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * DEMO ONLY. Signs and verifies a small HS256 JWT with Node's crypto.
 * A real deployment would use a managed identity provider (e.g. Cognito/Auth0) instead.
 */
export const DEV_ONLY_TOKEN_SECRET = 'dev-only-insecure-secret-do-not-use-in-production';
const TOKEN_TTL_SECONDS = 8 * 60 * 60;

const b64url = (input: Buffer | string) => Buffer.from(input).toString('base64url');

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);
  private readonly secret: string;

  constructor() {
    const fromEnv = process.env.SPL_TOKEN_SECRET;
    if (!fromEnv) {
      this.logger.warn(
        'SPL_TOKEN_SECRET is not set: using the built-in DEV-ONLY secret. Never do this in production.',
      );
    }
    this.secret = fromEnv || DEV_ONLY_TOKEN_SECRET;
  }

  sign(claims: Omit<TokenClaims, 'exp'>): string {
    const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = b64url(
      JSON.stringify({ ...claims, exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS }),
    );
    return `${header}.${payload}.${this.signature(`${header}.${payload}`)}`;
  }

  /** Returns the claims, or undefined when the token is malformed, tampered with or expired. */
  verify(token: string): TokenClaims | undefined {
    const [header, payload, signature] = token.split('.');
    if (!header || !payload || !signature) return undefined;

    const expected = Buffer.from(this.signature(`${header}.${payload}`));
    const actual = Buffer.from(signature);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return undefined;

    try {
      const claims = TokenClaimsSchema.parse(
        JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')),
      );
      if (claims.exp < Math.floor(Date.now() / 1000)) return undefined;
      return claims;
    } catch {
      return undefined;
    }
  }

  private signature(data: string): string {
    return createHmac('sha256', this.secret).update(data).digest('base64url');
  }
}
