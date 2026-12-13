import { createParamDecorator, SetMetadata, type ExecutionContext } from '@nestjs/common';
import type { AppScope, Role, TokenClaims } from '@spl/contracts';

export const IS_PUBLIC_KEY = 'spl:isPublic';
export const ACCESS_RULE_KEY = 'spl:accessRule';

export interface AccessRule {
  roles: Role[];
  /** The token must carry at least one of these app scopes. */
  apps: AppScope[];
}

/** Skip authentication (health, demo login). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

/** Shared identity, separate permissions per app: role AND app scope must match. */
export const Access = (rule: AccessRule) => SetMetadata(ACCESS_RULE_KEY, rule);

export const CUSTOMER_ACCESS: AccessRule = {
  roles: ['customer'],
  apps: ['customer-app', 'customer-portal'],
};
export const PARTNER_ACCESS: AccessRule = { roles: ['partner'], apps: ['partner-app'] };
export const ADMIN_ACCESS: AccessRule = { roles: ['admin'], apps: ['admin-portal'] };

export interface AuthedRequest {
  user: TokenClaims;
}

/** Injects the verified token claims of the caller. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): TokenClaims =>
    ctx.switchToHttp().getRequest<AuthedRequest>().user,
);
