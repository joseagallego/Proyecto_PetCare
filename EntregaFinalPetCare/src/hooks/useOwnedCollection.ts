import { useCallback, useEffect, useState } from 'react';

/**
 * Carga asíncrona de una colección del usuario (mascotas, recordatorios, solicitudes)
 * con recarga explícita después de escribir. Evita condiciones de carrera al cambiar de usuario.
 */
export function useOwnedCollection<T>(ownerId: string | null, load: (ownerId: string) => Promise<T[]>) {
  const [items, setItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    queueMicrotask(() => active && setIsLoading(true));
    load(ownerId)
      .then((result) => active && (setItems(result), setError(null)))
      .catch((reason: unknown) => active && setError(reason instanceof Error ? reason : new Error(String(reason))))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, [ownerId, load, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  // Sin sesión no se exponen datos de un usuario anterior.
  return { items: ownerId ? items : [], isLoading: ownerId ? isLoading : false, error, reload };
}
