import { useCallback } from 'react';
import { useServices } from '../providers/contexts';
import type { ReminderService } from '../services';
import type { ReminderInput } from '../types';
import { useOwnedCollection } from './useOwnedCollection';

/** Recordatorios del usuario actual (HU 06), persistidos en el backend. */
export function useReminders(ownerId: string | null, service?: ReminderService) {
  const fromContext = useServices().reminders;
  const reminders = service ?? fromContext;
  const load = useCallback((owner: string) => reminders.listByOwner(owner), [reminders]);
  const { items, isLoading, reload } = useOwnedCollection(ownerId, load);

  const addReminder = useCallback(
    async (input: ReminderInput) => {
      if (!ownerId) throw new Error('Inicia sesión para guardar recordatorios.');
      await reminders.add(ownerId, input);
      reload();
    },
    [ownerId, reminders, reload],
  );

  return { reminders: items, isLoading, addReminder };
}
