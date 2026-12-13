import type { ApiError, Result } from '@spl/api-client';
import { useCallback, useEffect, useState } from 'react';

export type AsyncState<T> =
  { status: 'loading' } | { status: 'error'; error: ApiError } | { status: 'success'; data: T };

/** Runs an api-client call on mount and exposes loading / error / success plus `reload`. */
export function useApi<T>(load: () => Promise<Result<T>>, deps: unknown[] = []) {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' });

  // `deps` controls when the request re-runs (e.g. a route param changing).
  const run = useCallback(load, deps);

  const reload = useCallback(async () => {
    setState({ status: 'loading' });
    const result = await run();
    setState(
      result.ok
        ? { status: 'success', data: result.data }
        : { status: 'error', error: result.error },
    );
  }, [run]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { state, reload };
}
