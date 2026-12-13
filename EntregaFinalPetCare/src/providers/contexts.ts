import { createContext, useContext } from 'react';
import { ServiceRegistry, type AppServices } from '../services';
import type { AuthMode, AuthUser, IAuthService } from '../types';

/** Lo que cualquier pantalla necesita saber de la sesión, sin importar el proveedor (Clerk o demo). */
export interface SessionValue {
  isLoaded: boolean;
  isSignedIn: boolean;
  user: AuthUser | null;
  service: IAuthService;
  mode: AuthMode;
  /** Aviso del modo demostración (código "enviado al correo"); siempre null con Clerk. */
  notice: string | null;
}

export const SessionContext = createContext<SessionValue | null>(null);

/** Respaldo local cuando no hay proveedor (pruebas de componentes aislados). */
const fallbackServices = ServiceRegistry.local();
export const ServicesContext = createContext<AppServices>(fallbackServices);

/** Servicios de negocio activos (HTTP contra el backend o locales). */
export function useServices(): AppServices {
  return useContext(ServicesContext);
}
