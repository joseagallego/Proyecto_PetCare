import type { IRepository } from '../types';
import type { ApiClient } from './ApiClient';

/**
 * Implementación HTTP del puerto IRepository: habla con el backend (simulado hoy, FastAPI mañana).
 * El servidor identifica al usuario por el token Bearer y solo devuelve sus propios registros.
 */
export class HttpRepository<T extends { id: string }> implements IRepository<T> {
  readonly #api: ApiClient;
  readonly #resource: string;

  /** @param resource Ruta del recurso relativa a `/api`, p. ej. `mascotas`. */
  constructor(api: ApiClient, resource: string) {
    this.#api = api;
    this.#resource = resource.replace(/^\/+|\/+$/g, '');
  }

  list(): Promise<T[]> {
    return this.#api.get<T[]>(this.#resource);
  }

  save(item: T): Promise<T> {
    return this.#api.post<T>(this.#resource, item);
  }

  async remove(id: string): Promise<void> {
    await this.#api.delete<null>(`${this.#resource}/${encodeURIComponent(id)}`);
  }
}
