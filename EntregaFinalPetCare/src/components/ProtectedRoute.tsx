import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { StatusScreen } from './StatusScreen';

export interface ProtectedRouteProps {
  isLoaded: boolean;
  isSignedIn: boolean;
  redirectTo: string;
  children: ReactNode;
}

/** Guardia de rutas privadas: solo usuarios autenticados acceden; recuerda la ruta de origen. */
export function ProtectedRoute({ isLoaded, isSignedIn, redirectTo, children }: ProtectedRouteProps) {
  const location = useLocation();
  if (!isLoaded) return <StatusScreen loading title="Cargando tu sesión…" />;
  if (!isSignedIn) return <Navigate to={redirectTo} replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
