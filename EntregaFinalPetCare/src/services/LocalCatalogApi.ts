import type { FoodProduct, ICatalogApi, TransportOption, Veterinary } from '../types';
import { FOODS, TRANSPORT_OPTIONS, VETERINARIES } from './catalogData';

/**
 * Implementación local de ICatalogApi para el MVP sin backend.
 * Devuelve copias para que la UI nunca mute los datos de origen.
 */
export class LocalCatalogApi implements ICatalogApi {
  async getVeterinaries(): Promise<Veterinary[]> {
    return VETERINARIES.map((v) => ({ ...v }));
  }

  async getFoods(): Promise<FoodProduct[]> {
    return FOODS.map((f) => ({ ...f }));
  }

  async getTransportOptions(): Promise<TransportOption[]> {
    return TRANSPORT_OPTIONS.map((t) => ({ ...t, amenities: [...t.amenities] }));
  }
}
