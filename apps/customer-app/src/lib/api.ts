import { createApiClient } from '@spl/api-client';
import { API_URL } from './config';

let token: string | undefined;

/** Called by the session provider on sign-in / sign-out. */
export function setApiToken(next: string | undefined) {
  token = next;
}

/** The one typed client this app uses for every request. */
export const api = createApiClient({ baseUrl: API_URL, getToken: () => token });
