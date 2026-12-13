import { createApiClient } from '@spl/api-client';

let token: string | undefined;

/** Called by the auth context whenever the session changes. */
export function setApiToken(value: string | undefined): void {
  token = value;
}

export const api = createApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000',
  getToken: () => token,
});
