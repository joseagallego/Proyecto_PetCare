import { Pet, type IRepository, type PetInput, type PetProps } from '../types';
import { IdGenerator } from './IdGenerator';
import { LocalStorageRepository } from './LocalStorageRepository';

export class PetValidationError extends Error {
  readonly errors: ReturnType<typeof Pet.validate>;

  constructor(errors: ReturnType<typeof Pet.validate>) {
    super('Datos de la mascota inválidos');
    this.name = 'PetValidationError';
    this.errors = errors;
  }
}

/** Registro de mascotas por propietario (HU 02). */
export class PetService {
  readonly #repository: IRepository<PetProps>;

  readonly #ids: IdGenerator;

  constructor(
    repository: IRepository<PetProps> = new LocalStorageRepository<PetProps>('pets'),
    ids: IdGenerator = IdGenerator.default,
  ) {
    this.#repository = repository;
    this.#ids = ids;
  }

  async listByOwner(ownerId: string): Promise<Pet[]> {
    const all = await this.#repository.list();
    return all.filter((p) => p.ownerId === ownerId).map((p) => new Pet(p));
  }

  async register(ownerId: string, input: PetInput): Promise<Pet> {
    const errors = Pet.validate(input);
    if (Object.keys(errors).length > 0) throw new PetValidationError(errors);
    const props: PetProps = {
      id: this.#ids.next(),
      ownerId,
      name: input.name.trim(),
      species: input.species.trim(),
      age: input.age.trim(),
      breed: input.breed.trim(),
      clinicalHistory: input.clinicalHistory.trim(),
      createdAt: new Date().toISOString(),
    };
    return new Pet(await this.#repository.save(props));
  }
}
