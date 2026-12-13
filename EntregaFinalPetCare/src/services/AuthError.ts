import { isClerkAPIResponseError } from '@clerk/react/errors';
import type { AuthErrorCode } from '../types';
import { ApiError } from './ApiError';

/** Mensajes de negocio en español para cada error normalizado. */
const MESSAGES: Readonly<Record<AuthErrorCode, string>> = {
  invalid_credentials: 'El correo o la contraseña no son correctos.',
  account_not_found: 'No encontramos una cuenta con ese correo. ¿Quieres registrarte?',
  email_taken: 'Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.',
  weak_password: 'La contraseña no es segura. Usa al menos 8 caracteres combinando letras y números.',
  invalid_code: 'El código no es válido. Revisa tu correo e inténtalo de nuevo.',
  expired_code: 'El código expiró. Solicita uno nuevo.',
  missing_requirements: 'Tu cuenta necesita un paso adicional de verificación.',
  too_many_requests: 'Demasiados intentos. Espera un momento antes de volver a intentar.',
  not_ready: 'El servicio de autenticación aún se está cargando. Intenta de nuevo en unos segundos.',
  validation: 'Revisa los datos del formulario.',
  network: 'No hay conexión con el servidor. Verifica tu internet.',
  unknown: 'Ocurrió un error inesperado. Inténtalo de nuevo.',
};

/** Traducción de códigos de error de Clerk a códigos de dominio. */
const CLERK_CODE_MAP: Readonly<Record<string, AuthErrorCode>> = {
  form_password_incorrect: 'invalid_credentials',
  form_identifier_not_found: 'account_not_found',
  form_identifier_exists: 'email_taken',
  form_password_pwned: 'weak_password',
  form_password_length_too_short: 'weak_password',
  form_password_validation_failed: 'weak_password',
  form_password_not_strong_enough: 'weak_password',
  form_code_incorrect: 'invalid_code',
  verification_failed: 'invalid_code',
  verification_expired: 'expired_code',
  too_many_requests: 'too_many_requests',
  user_locked: 'too_many_requests',
};

/**
 * Error de dominio de autenticación.
 * Aísla a la UI de los errores propios de Clerk (Adapter + traducción de mensajes).
 */
export class AuthError extends Error {
  readonly code: AuthErrorCode;
  /** Campo del formulario asociado al error, cuando el proveedor lo indica. */
  readonly field?: string;

  constructor(code: AuthErrorCode, message?: string, field?: string) {
    super(message ?? MESSAGES[code]);
    this.name = 'AuthError';
    this.code = code;
    this.field = field;
  }

  static messageFor(code: AuthErrorCode): string {
    return MESSAGES[code];
  }

  /** Normaliza cualquier excepción (Clerk, red, desconocida) a un AuthError. */
  static from(error: unknown): AuthError {
    if (error instanceof AuthError) return error;

    if (isClerkAPIResponseError(error)) {
      const first = error.errors[0];
      const code = (first && CLERK_CODE_MAP[first.code]) ?? 'unknown';
      const message = code === 'unknown' ? (first?.longMessage ?? first?.message) : undefined;
      return new AuthError(code, message, first?.meta?.paramName);
    }

    if (error instanceof ApiError) {
      const code = error.code && error.code in MESSAGES ? (error.code as AuthErrorCode) : 'unknown';
      // Los mensajes de validación y de pasos pendientes del backend son más específicos: se conservan.
      const keepServerMessage = code === 'validation' || code === 'missing_requirements' || code === 'unknown';
      return new AuthError(code, keepServerMessage ? error.message : undefined);
    }

    if (error instanceof TypeError && /fetch|network/i.test(error.message)) {
      return new AuthError('network');
    }

    return new AuthError('unknown');
  }
}
