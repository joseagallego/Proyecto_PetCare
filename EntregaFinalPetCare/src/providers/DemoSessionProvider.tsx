import { useMemo, useSyncExternalStore, type ReactNode } from 'react';
import type { DemoAuthService } from '../services';
import { SessionContext, type SessionValue } from './contexts';

/** Expone la sesión del backend simulado con el mismo contrato que Clerk (modo demostración). */
export function DemoSessionProvider({ service, children }: { service: DemoAuthService; children: ReactNode }) {
  const state = useSyncExternalStore(service.subscribe, service.getSnapshot);
  const value = useMemo<SessionValue>(() => ({ ...state, service, mode: 'demo' }), [state, service]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
