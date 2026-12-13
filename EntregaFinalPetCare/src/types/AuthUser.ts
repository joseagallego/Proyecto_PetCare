import type { AuthUserProps } from './auth.types';

/**
 * Entidad de dominio del usuario autenticado.
 * Encapsula los datos de identidad y expone reglas de negocio (nombre visible, iniciales)
 * sin que los componentes dependan de la forma del objeto de Clerk.
 */
export class AuthUser {
  readonly #props: Readonly<AuthUserProps>;

  constructor(props: AuthUserProps) {
    if (!props.id) throw new Error('AuthUser requiere un id');
    this.#props = Object.freeze({ ...props });
  }

  get id(): string {
    return this.#props.id;
  }

  get email(): string {
    return this.#props.email;
  }

  get imageUrl(): string | undefined {
    return this.#props.imageUrl;
  }

  /** Nombre a mostrar en la UI; si el usuario entró con correo sin nombre, usa la parte local del email. */
  get displayName(): string {
    const full = `${this.#props.firstName} ${this.#props.lastName}`.trim();
    return full || this.#props.email.split('@')[0] || 'Usuario';
  }

  get initials(): string {
    return this.displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  toJSON(): AuthUserProps {
    return { ...this.#props };
  }
}
