'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Loading } from '@/components/State';
import { useAuth } from '@/lib/auth';

/** Wraps protected pages: waits for the stored session, redirects to the login picker if none. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !session) router.replace('/');
  }, [ready, session, router]);

  if (!ready || !session) return <Loading />;
  return <>{children}</>;
}
