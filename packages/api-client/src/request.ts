import { ApiErrorBodySchema } from '@spl/contracts';
import type { ZodType } from 'zod';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'validation';

export interface ApiError {
  kind: ApiErrorKind;
  /** HTTP status when the server answered; undefined for network/timeout. */
  status?: number;
  /** Message that is safe to show to a user. */
  message: string;
  /** Field-level problems from a 400 response, when the API sends them. */
  issues?: { path: string; message: string }[];
}

export type Result<T> = { ok: true; data: T } | { ok: false; error: ApiError };

export interface RequestConfig {
  baseUrl: string;
  /** Returns the current bearer token, if signed in. */
  getToken?: () => string | undefined | null;
  timeoutMs?: number;
  /** Delay before each retry. Length = number of retries. GET only. */
  retryDelaysMs?: readonly number[];
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
}

export interface RequestOptions<T> {
  method: HttpMethod;
  path: string;
  body?: unknown;
  query?: Record<string, string | undefined>;
  schema: ZodType<T>;
}

export const DEFAULT_TIMEOUT_MS = 10_000;
export const DEFAULT_RETRY_DELAYS_MS = [300, 600] as const;

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function buildUrl(baseUrl: string, path: string, query?: Record<string, string | undefined>) {
  const url = `${baseUrl.replace(/\/$/, '')}${path}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

/** Network errors, timeouts and 5xx are worth retrying, but only for idempotent GETs. */
function isRetryable(error: ApiError): boolean {
  if (error.kind === 'network' || error.kind === 'timeout') return true;
  return error.kind === 'http' && error.status !== undefined && error.status >= 500;
}

async function attempt<T>(config: RequestConfig, options: RequestOptions<T>): Promise<Result<T>> {
  const fetchImpl = config.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  const token = config.getToken?.();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetchImpl(buildUrl(config.baseUrl, options.path, options.query), {
      method: options.method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
    });
  } catch (err) {
    const aborted =
      controller.signal.aborted || (err instanceof Error && err.name === 'AbortError');
    return {
      ok: false,
      error: aborted
        ? { kind: 'timeout', message: 'The server took too long to respond. Please try again.' }
        : { kind: 'network', message: 'Could not reach the server. Check your connection.' },
    };
  } finally {
    clearTimeout(timer);
  }

  let json: unknown = undefined;
  const text = await response.text().catch(() => '');
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = undefined;
    }
  }

  if (!response.ok) {
    const parsed = ApiErrorBodySchema.safeParse(json);
    return {
      ok: false,
      error: {
        kind: 'http',
        status: response.status,
        message: parsed.success ? parsed.data.message : `Request failed (${response.status})`,
        issues: parsed.success ? parsed.data.issues : undefined,
      },
    };
  }

  const parsed = options.schema.safeParse(json);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        kind: 'validation',
        status: response.status,
        message: 'The server sent an unexpected response.',
      },
    };
  }
  return { ok: true, data: parsed.data };
}

/**
 * The single request helper every app uses.
 * - 10 s timeout via AbortController
 * - retries GET only, on network/timeout/5xx, with 300 ms then 600 ms backoff
 * - never retries POST/PUT/PATCH/DELETE (not idempotent here)
 * - validates every success body against its contract schema
 */
export async function request<T>(
  config: RequestConfig,
  options: RequestOptions<T>,
): Promise<Result<T>> {
  const delays = options.method === 'GET' ? (config.retryDelaysMs ?? DEFAULT_RETRY_DELAYS_MS) : [];
  const sleep = config.sleep ?? defaultSleep;

  let result = await attempt(config, options);
  for (const delay of delays) {
    if (result.ok || !isRetryable(result.error)) break;
    await sleep(delay);
    result = await attempt(config, options);
  }
  return result;
}
