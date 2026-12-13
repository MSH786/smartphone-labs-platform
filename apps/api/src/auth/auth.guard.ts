import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ACCESS_RULE_KEY, IS_PUBLIC_KEY, type AccessRule } from './auth.decorators.js';
import { TokenService } from './token.service.js';

/**
 * Global guard. Every route needs a valid token unless marked @Public().
 * Routes with @Access() also need the right role AND app scope.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: TokenService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)) return true;

    const req = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
      user?: unknown;
    }>();
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    const claims = token ? this.tokens.verify(token) : undefined;
    if (!claims) throw new UnauthorizedException('Sign in first (missing or invalid token)');
    req.user = claims;

    const rule = this.reflector.getAllAndOverride<AccessRule | undefined>(ACCESS_RULE_KEY, targets);
    if (!rule) return true;

    if (!rule.roles.includes(claims.role)) {
      throw new ForbiddenException(`This action requires role: ${rule.roles.join(' or ')}`);
    }
    if (!claims.scopes.some((scope) => rule.apps.includes(scope))) {
      throw new ForbiddenException(`This action is only available in: ${rule.apps.join(', ')}`);
    }
    return true;
  }
}
