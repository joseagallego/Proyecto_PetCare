import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { StatusScreen } from './StatusScreen';

export interface PublicOnlyRouteProps {
  isLoaded: boolean;
  isSignedIn: boolean;
  redirectTo: string;
  children: ReactNode;
}

/** Evita que un usuario con sesión activa vuelva a ver Login/Registro. */
export function PublicOnlyRoute({ isLoaded, isSignedIn, redirectTo, children }: PublicOnlyRouteProps) {
  if (!isLoaded) return <StatusScreen loading title="Cargando…" />;
  if (isSignedIn) return <Navigate to={redirectTo} replace />;
  return <>{children}</>;
}
