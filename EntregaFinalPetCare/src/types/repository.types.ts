/**
 * Puerto genérico de persistencia de los recursos del usuario (mascotas, recordatorios, solicitudes).
 * Implementaciones: `HttpRepository` (backend simulado / FastAPI) y `LocalStorageRepository`
 * (pruebas y uso sin servidor). Los servicios dependen solo de esta interfaz (DIP).
 */
export interface IRepository<T extends { id: string }> {
  list(): Promise<T[]>;
  /** Guarda el elemento y devuelve la versión persistida (el servidor puede asignar id y ownerId). */
  save(item: T): Promise<T>;
  remove(id: string): Promise<void>;
}

/** Modo de autenticación activo en la app. */
export type AuthMode = 'clerk' | 'demo';
