import { ListServicesResponseSchema } from '@spl/contracts';
import { describe, expect, it, vi } from 'vitest';
import { createApiClient } from './client.js';
import { request, type RequestConfig } from './request.js';

const service = {
  id: 's1',
  name: 'Screen repair',
  description: 'Replace a cracked screen',
  priceCents: 4999,
  active: true,
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function setup(...responses: Array<Response | Error>) {
  const fetchImpl = vi.fn<typeof fetch>();
  for (const r of responses) {
    if (r instanceof Error) fetchImpl.mockRejectedValueOnce(r);
    else fetchImpl.mockResolvedValueOnce(r);
  }
  const sleep = vi.fn(async (_ms: number) => {});
  const config: RequestConfig = {
    baseUrl: 'http://api.test',
    fetchImpl,
    sleep,
    getToken: () => 'tkn',
  };
  return { fetchImpl, sleep, config, api: createApiClient(config) };
}

describe('request()', () => {
  it('returns typed data on success and sends the bearer token', async () => {
    const { api, fetchImpl } = setup(json(200, [service]));
    const result = await api.listServices();
    expect(result).toEqual({ ok: true, data: [service] });
    const init = fetchImpl.mock.calls[0]?.[1];
    expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer tkn');
  });

  it('returns a validation error when the response does not match the contract', async () => {
    const { api } = setup(json(200, [{ ...service, priceCents: 'free' }]));
    const result = await api.listServices();
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('validation');
  });

  it('does not retry a 404 and surfaces the API message', async () => {
    const { api, fetchImpl } = setup(json(404, { statusCode: 404, message: 'Booking not found' }));
    const result = await api.listMyBookings();
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      ok: false,
      error: { kind: 'http', status: 404, message: 'Booking not found', issues: undefined },
    });
  });

  it('retries a GET on 5xx with 300 ms then 600 ms backoff', async () => {
    const { api, fetchImpl, sleep } = setup(json(503, {}), json(500, {}), json(200, [service]));
    const result = await api.listServices();
    expect(result.ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(sleep.mock.calls.map((c) => c[0])).toEqual([300, 600]);
  });

  it('never retries a POST, even on 5xx or network failure', async () => {
    const { api, fetchImpl } = setup(json(500, {}));
    const result = await api.createBooking({
      serviceId: 's1',
      scheduledAt: '2026-12-20T10:00:00.000Z',
    });
    expect(result.ok).toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(1);

    const second = setup(new TypeError('fetch failed'));
    const r2 = await second.api.updateBookingStatus('b1', 'done');
    expect(r2.ok).toBe(false);
    if (!r2.ok) expect(r2.error.kind).toBe('network');
    expect(second.fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('times out with AbortController and reports a timeout error', async () => {
    const hanging: typeof fetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () =>
          reject(Object.assign(new Error('aborted'), { name: 'AbortError' })),
        );
      });
    const result = await request(
      { baseUrl: 'http://api.test', fetchImpl: hanging, timeoutMs: 20, retryDelaysMs: [] },
      { method: 'GET', path: '/services', schema: ListServicesResponseSchema },
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('timeout');
  });
});
