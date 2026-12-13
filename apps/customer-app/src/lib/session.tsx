import type { User } from '@spl/contracts';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { setApiToken } from './api';

interface Session {
  user: User | undefined;
  signIn: (user: User, token: string) => void;
  signOut: () => void;
}

const SessionContext = createContext<Session | undefined>(undefined);

/** In-memory session. Demo only: a real app would keep the token in expo-secure-store. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>();

  const value = useMemo<Session>(
    () => ({
      user,
      signIn: (nextUser, token) => {
        setApiToken(token);
        setUser(nextUser);
      },
      signOut: () => {
        setApiToken(undefined);
        setUser(undefined);
      },
    }),
    [user],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>');
  return ctx;
}
