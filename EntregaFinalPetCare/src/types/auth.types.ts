/**
 * Tipos del módulo de autenticación (RQF 01 / HU 01 / RQNF 03).
 * Contratos e interfaces que desacoplan la UI del proveedor de identidad (Clerk).
 */

export interface SignInCredentials {
  email: string;
  password: string;
}

export interface SignUpData {
  firstName: string;
  lastName: string;
  email: string;
  /** Teléfono de contacto del prototipo; se guarda como metadato (no como identificador de Clerk). */
  phone: string;
  password: string;
}

export interface PasswordResetData {
  code: string;
  newPassword: string;
}

/** Resultado de un registro: Clerk puede exigir verificar el correo antes de crear la sesión. */
export type SignUpOutcome = 'complete' | 'needs_email_verification';

/** Proveedores OAuth habilitados para el MVP (criterio de aceptación HU 01: Google/Email). */
export type OAuthProvider = 'google';

/** Errores de dominio normalizados que la UI sabe mostrar. */
export type AuthErrorCode =
  | 'invalid_credentials'
  | 'account_not_found'
  | 'email_taken'
  | 'weak_password'
  | 'invalid_code'
  | 'expired_code'
  | 'missing_requirements'
  | 'too_many_requests'
  | 'not_ready'
  | 'validation'
  | 'network'
  | 'unknown';

/** Datos de perfil mínimos que expone el dominio, sin filtrar el objeto de Clerk. */
export interface AuthUserProps {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  imageUrl?: string;
}

/**
 * Puerto (interfaz) del servicio de autenticación.
 * Cualquier proveedor (Clerk, Auth0, mock de pruebas) puede implementarlo: principio de inversión de dependencias.
 */
export interface IAuthService {
  signIn(credentials: SignInCredentials): Promise<void>;
  signInWithOAuth(provider: OAuthProvider): Promise<void>;
  signUp(data: SignUpData): Promise<SignUpOutcome>;
  verifyEmail(code: string): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  resetPassword(data: PasswordResetData): Promise<void>;
  signOut(): Promise<void>;
  getAccessToken(): Promise<string | null>;
}

/** Fuente de tokens que consume el cliente HTTP para hablar con el backend FastAPI. */
export interface TokenProvider {
  getAccessToken(): Promise<string | null>;
}
