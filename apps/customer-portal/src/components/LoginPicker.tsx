'use client';

import type { AppScope, Role } from '@spl/contracts';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ErrorState, Loading, Empty } from '@/components/State';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useAsync } from '@/lib/useAsync';

const APP: AppScope = 'customer-portal' as AppScope;
const ROLE: Role = 'customer';

export function LoginPicker() {
  const { signIn } = useAuth();
  const router = useRouter();
  const { state, reload } = useAsync(() => api.listDemoUsers());
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(userId: string) {
    setPending(userId);
    setError(null);
    const result = await api.demoLogin(userId, APP);
    setPending(null);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    signIn({ token: result.data.token, user: result.data.user });
    router.push('/services');
  }

  if (state.status === 'loading') return <Loading label="Loading demo users…" />;
  if (state.status === 'error') return <ErrorState message={state.message} onRetry={reload} />;
  const users = state.data.filter((u) => u.role === ROLE);
  if (users.length === 0) return <Empty>No demo users available.</Empty>;

  return (
    <section aria-labelledby="login-heading">
      <h1 id="login-heading">Sign in (demo)</h1>
      <p className="muted">Pick a demo customer account to continue.</p>
      {error ? <ErrorState message={error} /> : null}
      <ul className="list">
        {users.map((user) => (
          <li key={user.id} className="card row">
            <span>
              <strong>{user.name}</strong> <span className="muted">({user.id})</span>
            </span>
            <button
              type="button"
              className="btn primary"
              disabled={pending !== null}
              onClick={() => choose(user.id)}
            >
              {pending === user.id ? 'Signing in…' : `Sign in as ${user.name}`}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
