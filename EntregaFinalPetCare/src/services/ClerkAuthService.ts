import type { LoadedClerk } from '@clerk/react/types';
import type {
  IAuthService,
  OAuthProvider,
  PasswordResetData,
  SignInCredentials,
  SignUpData,
  SignUpOutcome,
} from '../types';
import { AuthError } from './AuthError';

/** Subconjunto de Clerk que usa el servicio: facilita sustituirlo por un doble de pruebas. */
export type ClerkPort = Pick<LoadedClerk, 'loaded' | 'client' | 'setActive' | 'signOut' | 'session'>;
type SignUpResource = LoadedClerk['client']['signUp'];

/** Nombres en español de los campos que Clerk puede exigir para cerrar el registro. */
const FIELD_LABELS: Readonly<Record<string, string>> = {
  phone_number: 'número de teléfono',
  username: 'nombre de usuario',
  first_name: 'nombre',
  last_name: 'apellido',
  password: 'contraseña',
  email_address: 'correo verificado',
  legal_accepted: 'aceptación de términos',
};

export interface ClerkAuthServiceOptions {
  /** Ruta que procesa el retorno de OAuth (AuthenticateWithRedirectCallback). */
  ssoCallbackUrl: string;
  /** Ruta a la que se envía al usuario autenticado. */
  afterAuthUrl: string;
}

/**
 * Adaptador de Clerk que implementa el puerto IAuthService (RQF 01, RQNF 03).
 * Toda interacción con la API de identidades pasa por aquí: la UI nunca llama a Clerk directamente.
 */
export class ClerkAuthService implements IAuthService {
  readonly #clerk: ClerkPort;
  readonly #options: ClerkAuthServiceOptions;

  constructor(clerk: ClerkPort, options: ClerkAuthServiceOptions) {
    this.#clerk = clerk;
    this.#options = options;
  }

  async signIn({ email, password }: SignInCredentials): Promise<void> {
    await this.#run(async (client) => {
      const attempt = await client.signIn.create({ identifier: email.trim(), password });
      if (attempt.status !== 'complete' || !attempt.createdSessionId) {
        throw new AuthError('missing_requirements');
      }
      await this.#clerk.setActive({ session: attempt.createdSessionId });
    });
  }

  async signInWithOAuth(provider: OAuthProvider): Promise<void> {
    await this.#run(async (client) => {
      await client.signIn.authenticateWithRedirect({
        strategy: `oauth_${provider}`,
        redirectUrl: this.#options.ssoCallbackUrl,
        redirectUrlComplete: this.#options.afterAuthUrl,
      });
    });
  }

  async signUp(data: SignUpData): Promise<SignUpOutcome> {
    return this.#run(async (client) => {
      const attempt = await client.signUp.create({
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        emailAddress: data.email.trim(),
        password: data.password,
        // Teléfono de contacto como metadato de perfil (no es identificador de Clerk).
        unsafeMetadata: { phone: data.phone.trim() },
      });

      

      if (attempt.unverifiedFields.includes('email_address')) {
        await attempt.prepareEmailAddressVerification({ strategy: 'email_code' });
        return 'needs_email_verification';
      }

            await this.#completeSignUp(attempt);
      return 'complete';
    });
  }

  async verifyEmail(code: string): Promise<void> {
    await this.#run(async (client) => {
            // Si un intento previo ya verificó el correo (p. ej. doble clic o reintento tras un
      // requisito pendiente), no se reenvía el código: Clerk respondería "already verified".
      const current = client.signUp;
      const alreadyVerified = current.verifications?.emailAddress?.status === 'verified';
      const attempt = alreadyVerified
        ? current
        : await current.attemptEmailAddressVerification({ code: code.trim() });
      await this.#completeSignUp(attempt);
    });
  }

  async requestPasswordReset(email: string): Promise<void> {
    await this.#run(async (client) => {
      await client.signIn.create({ strategy: 'reset_password_email_code', identifier: email.trim() });
    });
  }

  async resetPassword({ code, newPassword }: PasswordResetData): Promise<void> {
    await this.#run(async (client) => {
      const attempt = await client.signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: code.trim(),
        password: newPassword,
      });
      if (attempt.status !== 'complete' || !attempt.createdSessionId) {
        throw new AuthError('missing_requirements');
      }
      await this.#clerk.setActive({ session: attempt.createdSessionId });
    });
  }

  async signOut(): Promise<void> {
    await this.#run(async () => {
      await this.#clerk.signOut();
    });
  }

  /** JWT de sesión para el header Authorization del backend FastAPI. */
  async getAccessToken(): Promise<string | null> {
    if (!this.#clerk.loaded || !this.#clerk.session) return null;
    return this.#clerk.session.getToken();
  }

    /** Cierra el registro activando la sesión, o explica qué campo exige aún la configuración de Clerk. */
  async #completeSignUp(attempt: SignUpResource): Promise<void> {
    if (attempt.status === 'complete' && attempt.createdSessionId) {
      await this.#clerk.setActive({ session: attempt.createdSessionId });
      return;
    }
    const pending = [...(attempt.missingFields ?? []), ...(attempt.unverifiedFields ?? [])]
      .map((field) => FIELD_LABELS[field] ?? field);
    if (pending.length === 0) throw new AuthError('missing_requirements');
    throw new AuthError(
      'missing_requirements',
      `Tu correo quedó verificado, pero la configuración de Clerk exige además: ${[...new Set(pending)].join(', ')}. ` +
        'Desactiva ese requisito en Clerk (Usuario y autenticación) y vuelve a pulsar Verificar.',
    );
  }


  /** Plantilla común: verifica que Clerk esté cargado y normaliza los errores. */
  async #run<T>(operation: (client: LoadedClerk['client']) => Promise<T>): Promise<T> {
    if (!this.#clerk.loaded || !this.#clerk.client) throw new AuthError('not_ready');
    try {
      return await operation(this.#clerk.client);
    } catch (error) {
      throw AuthError.from(error);
    }
  }
}
