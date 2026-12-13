'use client';

import type { Result } from '@spl/api-client';
import { useCallback, useEffect, useState } from 'react';

export type AsyncState<T> =
  { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T };

/** Runs an API call on mount (and on `reload`), exposing loading / error / ready. */
export function useAsync<T>(load: () => Promise<Result<T>>, deps: readonly unknown[] = []) {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    load().then((result) => {
      if (cancelled) return;
      setState(
        result.ok
          ? { status: 'ready', data: result.data }
          : { status: 'error', message: result.error.message },
      );
    });
    return () => {
      cancelled = true;
    };
  }, [nonce, ...deps]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { state, reload };
}
