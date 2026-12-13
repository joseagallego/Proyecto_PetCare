import type { IRepository, Reminder, ReminderInput } from '../types';
import { IdGenerator } from './IdGenerator';
import { LocalStorageRepository } from './LocalStorageRepository';

/** Recordatorios de citas, vacunas y servicios de la mascota (HU 06 / RQF 07). */
export class ReminderService {
  readonly #repository: IRepository<Reminder>;

  readonly #ids: IdGenerator;

  constructor(
    repository: IRepository<Reminder> = new LocalStorageRepository<Reminder>('reminders'),
    ids: IdGenerator = IdGenerator.default,
  ) {
    this.#repository = repository;
    this.#ids = ids;
  }

  async listByOwner(ownerId: string): Promise<Reminder[]> {
    const all = await this.#repository.list();
    return all
      .filter((r) => r.ownerId === ownerId)
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  }

  async add(ownerId: string, input: ReminderInput): Promise<Reminder> {
    if (!input.title.trim()) throw new Error('Describe el recordatorio.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw new Error('Selecciona un día del calendario.');
    if (!/^\d{2}:\d{2}$/.test(input.time)) throw new Error('Indica la hora.');
    return this.#repository.save({
      ...input,
      title: input.title.trim(),
      place: input.place?.trim() ?? '',
      id: this.#ids.next(),
      ownerId,
      createdAt: new Date().toISOString(),
    });
  }

  remove(id: string): Promise<void> {
    return this.#repository.remove(id);
  }
}
