import type { ICatalogApi, PetProps, Reminder, TokenProvider } from '../types';
import { ApiClient } from './ApiClient';
import { HttpCatalogApi } from './HttpCatalogApi';
import { HttpRepository } from './HttpRepository';
import { LocalCatalogApi } from './LocalCatalogApi';
import { PetService } from './PetService';
import { ReminderService } from './ReminderService';
import { TransportService, type TransportRequest } from './TransportService';

/** Conjunto de servicios de negocio que consume la app. */
export interface AppServices {
  catalog: ICatalogApi;
  pets: PetService;
  reminders: ReminderService;
  transport: TransportService;
}

/**
 * Fábrica de servicios (patrón Abstract Factory + raíz de composición).
 * Decide UNA sola vez de dónde salen los datos; el resto de la app solo conoce las interfaces.
 */
export class ServiceRegistry {
  /** Servicios conectados al backend (simulado en este repo o FastAPI en producción). */
  static http(baseUrl: string, tokens: TokenProvider, fetchImpl?: typeof fetch): AppServices {
    const api = new ApiClient(baseUrl, tokens, fetchImpl);
    return {
      catalog: new HttpCatalogApi(api),
      pets: new PetService(new HttpRepository<PetProps>(api, 'mascotas')),
      reminders: new ReminderService(new HttpRepository<Reminder>(api, 'recordatorios')),
      transport: new TransportService(new HttpRepository<TransportRequest>(api, 'transporte/solicitudes')),
    };
  }

  /** Servicios locales (localStorage + catálogo embebido): pruebas y uso sin servidor. */
  static local(): AppServices {
    return {
      catalog: new LocalCatalogApi(),
      pets: new PetService(),
      reminders: new ReminderService(),
      transport: new TransportService(),
    };
  }
}
