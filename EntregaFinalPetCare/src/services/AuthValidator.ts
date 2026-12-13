import { PersonName, type PasswordResetData, type SignInCredentials } from '../types';

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** Datos tal como los captura el formulario "Registrarse" del prototipo. */
export interface RegisterFormValues {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

/**
 * Reglas de validación del lado del cliente (feedback inmediato, UX).
 * La validación definitiva la hace Clerk; esto evita viajes de red innecesarios.
 */
export class AuthValidator {
  static readonly MIN_PASSWORD_LENGTH = 8;
  static readonly CODE_LENGTH = 6;
  static readonly #EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  static readonly #PHONE_REGEX = /^\+?\d{7,15}$/;

  static isValidEmail(email: string): boolean {
    return AuthValidator.#EMAIL_REGEX.test(email.trim());
  }

  static isValidPhone(phone: string): boolean {
    return AuthValidator.#PHONE_REGEX.test(phone.replace(/[\s()-]/g, ''));
  }

  static passwordIssue(password: string): string | undefined {
    if (password.length < AuthValidator.MIN_PASSWORD_LENGTH) {
      return `La contraseña debe tener al menos ${AuthValidator.MIN_PASSWORD_LENGTH} caracteres.`;
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return 'Combina letras y números.';
    }
    return undefined;
  }

  static validateSignIn(data: SignInCredentials): FieldErrors<SignInCredentials> {
    const errors: FieldErrors<SignInCredentials> = {};
    if (!AuthValidator.isValidEmail(data.email)) errors.email = 'Ingresa un correo válido.';
    if (!data.password) errors.password = 'Ingresa tu contraseña.';
    return errors;
  }

  static validateRegister(data: RegisterFormValues): FieldErrors<RegisterFormValues> {
    const errors: FieldErrors<RegisterFormValues> = {};
    if (PersonName.parse(data.fullName).isEmpty) errors.fullName = 'Ingresa tu nombre completo.';
    if (!AuthValidator.isValidEmail(data.email)) errors.email = 'Ingresa un correo válido.';
    if (!AuthValidator.isValidPhone(data.phone)) errors.phone = 'Ingresa un teléfono válido (7 a 15 dígitos).';
    const passwordIssue = AuthValidator.passwordIssue(data.password);
    if (passwordIssue) errors.password = passwordIssue;
    return errors;
  }

  static validateCode(code: string): string | undefined {
    return new RegExp(`^\\d{${AuthValidator.CODE_LENGTH}}$`).test(code.trim())
      ? undefined
      : `El código tiene ${AuthValidator.CODE_LENGTH} dígitos.`;
  }

  static validatePasswordReset(data: PasswordResetData): FieldErrors<PasswordResetData> {
    const errors: FieldErrors<PasswordResetData> = {};
    const codeIssue = AuthValidator.validateCode(data.code);
    if (codeIssue) errors.code = codeIssue;
    const passwordIssue = AuthValidator.passwordIssue(data.newPassword);
    if (passwordIssue) errors.newPassword = passwordIssue;
    return errors;
  }

  static hasErrors(errors: object): boolean {
    return Object.values(errors).some(Boolean);
  }
}
