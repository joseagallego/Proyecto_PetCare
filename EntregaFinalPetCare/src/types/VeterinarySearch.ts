import type { PriceLevel, Veterinary, VeterinaryFilter } from './catalog.types';

/** Reglas de búsqueda del directorio de veterinarias (RQF 03: distancia, horario y precio). */
export class VeterinarySearch {
  /** Tarifa (COP) a partir de la cual la consulta se considera Premium. */
  static readonly PREMIUM_THRESHOLD = 60_000;

  static readonly DEFAULT_FILTER: VeterinaryFilter = {
    maxDistanceKm: 20,
    openNow: true,
    open24h: false,
    weekends: false,
    priceLevels: [],
  };

  static priceLevel(vet: Veterinary): PriceLevel {
    return vet.consultPrice >= VeterinarySearch.PREMIUM_THRESHOLD ? 'premium' : 'economico';
  }

  static isOpenAt(vet: Veterinary, date: Date): boolean {
    if (vet.open24h) return true;
    const day = date.getDay();
    if ((day === 0 || day === 6) && !vet.openWeekends) return false;
    const minutes = date.getHours() * 60 + date.getMinutes();
    return minutes >= VeterinarySearch.#toMinutes(vet.opensAt) && minutes < VeterinarySearch.#toMinutes(vet.closesAt);
  }

  static scheduleLabel(vet: Veterinary): string {
    return vet.open24h ? 'Abierto 24 horas' : `Abierto hasta las ${vet.closesAt}`;
  }

  /** Aplica los filtros y ordena por cercanía. */
  static filter(vets: Veterinary[], filter: VeterinaryFilter, now: Date = new Date()): Veterinary[] {
    return vets
      .filter((v) => v.distanceKm <= filter.maxDistanceKm)
      .filter((v) => !filter.openNow || VeterinarySearch.isOpenAt(v, now))
      .filter((v) => !filter.open24h || v.open24h)
      .filter((v) => !filter.weekends || v.openWeekends || v.open24h)
      .filter((v) => filter.priceLevels.length === 0 || filter.priceLevels.includes(VeterinarySearch.priceLevel(v)))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  static directionsUrl(vet: Veterinary): string {
    return `https://www.google.com/maps/dir/?api=1&destination=${vet.lat},${vet.lng}`;
  }

  static #toMinutes(hhmm: string): number {
    const [h = 0, m = 0] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }
}
