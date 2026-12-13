import { useMemo, type ReactNode } from 'react';
import { ServiceRegistry } from '../services';
import { ServicesContext } from './contexts';
import { useAuth } from '../hooks/useAuth';

/**
 * Crea los servicios HTTP una sola vez y les inyecta el proveedor de tokens de la sesión activa
 * (Clerk o demo). Todas las pantallas consumen los mismos servicios vía useServices().
 */
export function ServicesProvider({ baseUrl, children }: { baseUrl: string; children: ReactNode }) {
  const { service } = useAuth();
  const services = useMemo(() => ServiceRegistry.http(baseUrl, service), [baseUrl, service]);
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}
