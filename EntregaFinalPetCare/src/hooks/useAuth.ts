import { useContext } from 'react';
import { SessionContext, type SessionValue } from '../providers/contexts';

export type UseAuthResult = SessionValue;

/**
 * Fachada del módulo de autenticación para la capa de página (App.tsx).
 * Devuelve la sesión del proveedor activo (Clerk o modo demostración) con un contrato único.
 */
export function useAuth(): UseAuthResult {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useAuth debe usarse dentro de ClerkSessionProvider o DemoSessionProvider.');
  return session;
}
