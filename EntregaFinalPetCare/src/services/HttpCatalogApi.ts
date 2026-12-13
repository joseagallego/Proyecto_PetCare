import { IMAGES, type ImageKey } from '../styles/assets';
import type { FoodProduct, ICatalogApi, TransportOption, Veterinary } from '../types';
import type { ApiClient } from './ApiClient';

/** Traduce la clave de imagen que envía el backend (p. ej. "vetPerritos") a su ruta en assets.ts. */
const resolveImage = (key: string): string => (key in IMAGES ? IMAGES[key as ImageKey] : key);

/**
 * Catálogo de servicios leído desde el backend (HU 03, HU 04, HU 05).
 * Implementa el mismo contrato que LocalCatalogApi: los hooks no notan la diferencia (LSP).
 */
export class HttpCatalogApi implements ICatalogApi {
  readonly #api: ApiClient;

  constructor(api: ApiClient) {
    this.#api = api;
  }

  async getVeterinaries(): Promise<Veterinary[]> {
    const vets = await this.#api.get<Veterinary[]>('veterinarias');
    return vets.map((v) => ({ ...v, image: resolveImage(v.image) }));
  }

  async getFoods(): Promise<FoodProduct[]> {
    const foods = await this.#api.get<FoodProduct[]>('alimentos');
    return foods.map((f) => ({ ...f, image: resolveImage(f.image) }));
  }

  async getTransportOptions(): Promise<TransportOption[]> {
    const options = await this.#api.get<TransportOption[]>('transportadores');
    return options.map((t) => ({ ...t, amenities: [...t.amenities], driverImage: resolveImage(t.driverImage), vehicleImage: resolveImage(t.vehicleImage) }));
  }
}
