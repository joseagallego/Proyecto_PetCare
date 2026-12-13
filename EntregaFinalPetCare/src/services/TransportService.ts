import type { IRepository } from '../types';
import { IdGenerator } from './IdGenerator';
import { LocalStorageRepository } from './LocalStorageRepository';

export interface TransportRequest {
  id: string;
  ownerId: string;
  optionId: string;
  createdAt: string;
  status?: 'solicitado';
}

/** Solicitudes ("adquirir el servicio") de transporte de mascotas (HU 04 / RQF 04). */
export class TransportService {
  readonly #repository: IRepository<TransportRequest>;

  readonly #ids: IdGenerator;

  constructor(
    repository: IRepository<TransportRequest> = new LocalStorageRepository<TransportRequest>('transport-requests'),
    ids: IdGenerator = IdGenerator.default,
  ) {
    this.#repository = repository;
    this.#ids = ids;
  }

  async requestedOptionIds(ownerId: string): Promise<string[]> {
    const all = await this.#repository.list();
    return all.filter((r) => r.ownerId === ownerId).map((r) => r.optionId);
  }

  request(ownerId: string, optionId: string): Promise<TransportRequest> {
    return this.#repository.save({ id: this.#ids.next(), ownerId, optionId, createdAt: new Date().toISOString() });
  }
}
