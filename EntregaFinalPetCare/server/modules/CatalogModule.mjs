// @ts-check
import { HttpError } from '../core/HttpError.mjs';

/** Tarifa (COP) a partir de la cual la consulta se considera Premium (igual que el frontend). */
export const PREMIUM_THRESHOLD = 60_000;

/**
 * Catálogo público de servicios: veterinarias (HU 03), alimentos (HU 05) y transportadores (HU 04).
 * Los filtros también se aplican en el servidor para cumplir el criterio de la HU 03
 * ("endpoint que retorne el listado de veterinarias con filtro de distancia, horario y precio").
 */
export class CatalogModule {
  #db;

  /** @param {import('../core/JsonDatabase.mjs').JsonDatabase} db */
  constructor(db) {
    this.#db = db;
  }

  /** @param {import('../core/Router.mjs').Router} router */
  register(router) {
    router
      .add('GET', '/api/veterinarias', ({ url }) => ({ body: this.searchVeterinaries(url.searchParams) }))
      .add('GET', '/api/veterinarias/:id', ({ params }) => ({ body: this.#byId('veterinaries', params.id ?? '') }))
      .add('GET', '/api/alimentos', ({ url }) => ({ body: this.listFoods(url.searchParams) }))
      .add('GET', '/api/transportadores', () => ({ body: this.#db.all('transportOptions') }));
  }

  /**
   * Filtros (todos opcionales):
   * `distanciaMax` (km), `abiertoAhora` (true/false), `hora` (HH:mm, para pruebas), `dia` (0-6),
   * `abierto24h`, `finDeSemana`, `precio` (`economico`, `premium` o ambos separados por coma).
   * @param {URLSearchParams} query
   */
  searchVeterinaries(query) {
    const maxKm = query.has('distanciaMax') ? Number(query.get('distanciaMax')) : Infinity;
    if (Number.isNaN(maxKm) || maxKm < 0) throw HttpError.badRequest('distanciaMax debe ser un número positivo.');
    const levels = (query.get('precio') ?? '').split(',').filter(Boolean);
    if (levels.some((l) => l !== 'economico' && l !== 'premium')) throw HttpError.badRequest('precio admite "economico" o "premium".');
    const now = new Date();
    const minutes = query.has('hora') ? CatalogModule.#toMinutes(query.get('hora') ?? '') : now.getHours() * 60 + now.getMinutes();
    const day = query.has('dia') ? Number(query.get('dia')) : now.getDay();
    const flag = (/** @type {string} */ name) => query.get(name) === 'true';

    return this.#db
      .all('veterinaries')
      .filter((v) => v.distanceKm <= maxKm)
      .filter((v) => !flag('abiertoAhora') || CatalogModule.isOpenAt(v, day, minutes))
      .filter((v) => !flag('abierto24h') || v.open24h)
      .filter((v) => !flag('finDeSemana') || v.openWeekends || v.open24h)
      .filter((v) => levels.length === 0 || levels.includes(v.consultPrice >= PREMIUM_THRESHOLD ? 'premium' : 'economico'))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  /**
   * HU 05: ordena por precio (`orden=desc` por defecto: de mayor a menor) y filtra por `tipo`.
   * @param {URLSearchParams} query
   */
  listFoods(query) {
    const order = query.get('orden') ?? 'desc';
    if (order !== 'desc' && order !== 'asc') throw HttpError.badRequest('orden admite "desc" o "asc".');
    const type = query.get('tipo') ?? 'todos';
    const direction = order === 'desc' ? -1 : 1;
    return this.#db
      .all('foods')
      .filter((f) => type === 'todos' || f.petType === type)
      .sort((a, b) => (a.price - b.price) * direction);
  }

  /**
   * @param {{ open24h: boolean, openWeekends: boolean, opensAt: string, closesAt: string }} vet
   * @param {number} day 0 = domingo … 6 = sábado
   * @param {number} minutes Minutos desde la medianoche.
   */
  static isOpenAt(vet, day, minutes) {
    if (vet.open24h) return true;
    if ((day === 0 || day === 6) && !vet.openWeekends) return false;
    return minutes >= CatalogModule.#toMinutes(vet.opensAt) && minutes < CatalogModule.#toMinutes(vet.closesAt);
  }

  /** @param {string} hhmm */
  static #toMinutes(hhmm) {
    if (!/^\d{2}:\d{2}$/.test(hhmm)) throw HttpError.badRequest('La hora debe tener el formato HH:mm.');
    const [h = 0, m = 0] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  /** @param {string} collection @param {string} id */
  #byId(collection, id) {
    const item = this.#db.find(collection, (x) => x.id === id);
    if (!item) throw HttpError.notFound();
    return item;
  }
}
