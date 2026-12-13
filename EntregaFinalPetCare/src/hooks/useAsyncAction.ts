import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthError } from '../services';

export interface AsyncActionState<A extends unknown[], R> {
  run: (...args: A) => Promise<R | undefined>;
  isPending: boolean;
  error: AuthError | null;
  reset: () => void;
}

/**
 * Orquesta una acción asíncrona de la UI: estado de carga, error normalizado y protección
 * contra doble envío (evita crear dos intentos de sign-in si el usuario hace doble clic).
 */
export function useAsyncAction<A extends unknown[], R>(action: (...args: A) => Promise<R>): AsyncActionState<A, R> {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<AuthError | null>(null);
  const actionRef = useRef(action);
  const inFlight = useRef(false);

  useEffect(() => {
    actionRef.current = action;
  }, [action]);

  const run = useCallback(async (...args: A): Promise<R | undefined> => {
    if (inFlight.current) return undefined;
    inFlight.current = true;
    setIsPending(true);
    setError(null);
    try {
      return await actionRef.current(...args);
    } catch (err) {
      setError(AuthError.from(err));
      return undefined;
    } finally {
      inFlight.current = false;
      setIsPending(false);
    }
  }, []);

  const reset = useCallback(() => setError(null), []);

  return { run, isPending, error, reset };
}
