/** Modelos del catálogo de servicios (HU 03, HU 04, HU 05). */

export type PriceLevel = 'economico' | 'premium';

export interface Veterinary {
  id: string;
  name: string;
  rating: number;
  distanceKm: number;
  /** Horario en formato HH:mm (24 h). */
  opensAt: string;
  closesAt: string;
  open24h: boolean;
  openWeekends: boolean;
  consultPrice: number;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  image: string;
}

export interface VeterinaryFilter {
  maxDistanceKm: number;
  openNow: boolean;
  open24h: boolean;
  weekends: boolean;
  priceLevels: PriceLevel[];
}

export type PetType = 'perro' | 'gato';
export type PriceOrder = 'desc' | 'asc';

export interface FoodProduct {
  id: string;
  name: string;
  description: string;
  petType: PetType;
  price: number;
  rating: number;
  image: string;
}

export interface FoodFilter {
  order: PriceOrder;
  petType: PetType | 'todos';
}

export interface TransportOption {
  id: string;
  driverName: string;
  vehicle: 'van' | 'moto';
  description: string;
  priceFrom: number;
  rating: number;
  amenities: string[];
  driverImage: string;
  vehicleImage: string;
}

/** Contrato de la fuente de datos del catálogo: hoy local (mock), mañana API REST FastAPI. */
export interface ICatalogApi {
  getVeterinaries(): Promise<Veterinary[]>;
  getFoods(): Promise<FoodProduct[]>;
  getTransportOptions(): Promise<TransportOption[]>;
}
