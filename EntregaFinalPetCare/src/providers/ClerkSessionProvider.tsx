import { useMemo, type ReactNode } from 'react';
import { useAuthService } from '../hooks/useAuthService';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { SessionContext, type SessionValue } from './contexts';

/** Expone la sesión de Clerk con el contrato común SessionValue (modo producción). */
export function ClerkSessionProvider({ children }: { children: ReactNode }) {
  const service = useAuthService();
  const { isLoaded, isSignedIn, user } = useCurrentUser();
  const value = useMemo<SessionValue>(() => ({ isLoaded, isSignedIn, user, service, mode: 'clerk', notice: null }), [isLoaded, isSignedIn, user, service]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
