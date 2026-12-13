import { useCallback } from 'react';
import { useServices } from '../providers/contexts';
import type { TransportService } from '../services';
import { useOwnedCollection } from './useOwnedCollection';

/** Solicitudes de transporte del usuario actual (HU 04). */
export function useTransport(ownerId: string | null, service?: TransportService) {
  const fromContext = useServices().transport;
  const transport = service ?? fromContext;
  const load = useCallback((owner: string) => transport.requestedOptionIds(owner), [transport]);
  const { items, reload } = useOwnedCollection(ownerId, load);

  const request = useCallback(
    async (optionId: string) => {
      if (!ownerId) return;
      await transport.request(ownerId, optionId);
      reload();
    },
    [ownerId, transport, reload],
  );

  return { requestedIds: items, request };
}
