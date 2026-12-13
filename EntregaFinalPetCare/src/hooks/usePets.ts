import { useCallback } from 'react';
import { useServices } from '../providers/contexts';
import type { PetService } from '../services';
import type { PetInput } from '../types';
import { useOwnedCollection } from './useOwnedCollection';

/** Mascotas del propietario actual y registro de nuevas (HU 02). */
export function usePets(ownerId: string | null, service?: PetService) {
  const pets$ = useServices().pets;
  const pets = service ?? pets$;
  const load = useCallback((owner: string) => pets.listByOwner(owner), [pets]);
  const { items, isLoading, reload } = useOwnedCollection(ownerId, load);

  const registerPet = useCallback(
    async (input: PetInput) => {
      if (!ownerId) throw new Error('Inicia sesión para registrar tu mascota.');
      await pets.register(ownerId, input);
      reload();
    },
    [ownerId, pets, reload],
  );

  return { pets: items, isLoading, registerPet };
}
