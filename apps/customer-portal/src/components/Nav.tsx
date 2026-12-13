'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export function Nav() {
  const { session, signOut } = useAuth();
  const router = useRouter();

  return (
    <nav className="nav" aria-label="Main">
      <span className="brand">SmartPhone Labs</span>
      {session ? (
        <>
          <Link href="/services">Services</Link>
          <Link href="/bookings">My bookings</Link>
        </>
      ) : null}
      {session ? (
        <>
          <span className="who">{session.user.name}</span>
          <button
            type="button"
            className="btn"
            onClick={() => {
              signOut();
              router.push('/');
            }}
          >
            Sign out
          </button>
        </>
      ) : null}
    </nav>
  );
}
