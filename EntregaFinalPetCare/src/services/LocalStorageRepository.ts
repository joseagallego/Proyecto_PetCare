import type { IRepository } from '../types';

/** Almacenamiento mínimo requerido (permite inyectar un doble en las pruebas). */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

/**
 * Repositorio genérico sobre localStorage (implementación local del puerto IRepository).
 * Se usa en las pruebas y como respaldo si la app corre sin backend.
 */
export class LocalStorageRepository<T extends { id: string }> implements IRepository<T> {
  readonly #key: string;
  readonly #storage: KeyValueStorage;

  constructor(key: string, storage: KeyValueStorage = globalThis.localStorage) {
    this.#key = `petcare:${key}`;
    this.#storage = storage;
  }

  async list(): Promise<T[]> {
    return this.#read();
  }

  async save(item: T): Promise<T> {
    const items = this.#read().filter((existing) => existing.id !== item.id);
    items.push(item);
    this.#storage.setItem(this.#key, JSON.stringify(items));
    return item;
  }

  async remove(id: string): Promise<void> {
    this.#storage.setItem(this.#key, JSON.stringify(this.#read().filter((item) => item.id !== id)));
  }

  #read(): T[] {
    try {
      const raw = this.#storage.getItem(this.#key);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
}

