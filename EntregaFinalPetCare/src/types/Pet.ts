import type { PetInput, PetProps } from './pet.types';

export type PetFieldErrors = Partial<Record<keyof PetInput, string>>;

/** Entidad Mascota: encapsula sus datos y las reglas de validación del registro. */
export class Pet {
  readonly #props: Readonly<PetProps>;

  constructor(props: PetProps) {
    this.#props = Object.freeze({ ...props });
  }

  static validate(input: PetInput): PetFieldErrors {
    const errors: PetFieldErrors = {};
    if (!input.name.trim()) errors.name = 'Ingresa el nombre.';
    if (!input.species.trim()) errors.species = 'Ingresa el tipo de mascota.';
    const age = Number(input.age);
    if (!input.age.trim() || Number.isNaN(age) || age < 0 || age > 40) errors.age = 'Edad en años (0 a 40).';
    if (!input.breed.trim()) errors.breed = 'Ingresa la raza.';
    if (input.clinicalHistory.length > 500) errors.clinicalHistory = 'Máximo 500 caracteres.';
    return errors;
  }

  get id(): string {
    return this.#props.id;
  }

  get ownerId(): string {
    return this.#props.ownerId;
  }

  get name(): string {
    return this.#props.name;
  }

  get summary(): string {
    return `${this.#props.name} · ${this.#props.species} · ${this.#props.breed} · ${this.#props.age} años`;
  }

  toJSON(): PetProps {
    return { ...this.#props };
  }
}
