/**
 * Value object para el campo "Nombre completo" del prototipo.
 * Clerk guarda nombre y apellido por separado: la primera palabra es el nombre y el resto el apellido.
 */
export class PersonName {
  readonly firstName: string;
  readonly lastName: string;

  private constructor(firstName: string, lastName: string) {
    this.firstName = firstName;
    this.lastName = lastName;
  }

  static parse(fullName: string): PersonName {
    const [first = '', ...rest] = fullName.trim().split(/\s+/).filter(Boolean);
    return new PersonName(first, rest.join(' '));
  }

  get isEmpty(): boolean {
    return this.firstName.length === 0;
  }

  toString(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }
}
