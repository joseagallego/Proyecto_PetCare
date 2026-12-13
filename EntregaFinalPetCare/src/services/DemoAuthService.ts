import { AuthUser, type AuthUserProps, type IAuthService, type OAuthProvider, type PasswordResetData, type SignInCredentials, type SignUpData, type SignUpOutcome } from '../types';
import { ApiClient } from './ApiClient';
import { AuthError } from './AuthError';
import type { KeyValueStorage } from './LocalStorageRepository';

/** Estado observable de la sesión del modo demostración. */
export interface DemoSessionState {
  isLoaded: boolean;
  isSignedIn: boolean;
  user: AuthUser | null;
  /** Aviso visible (p. ej. el código que "llegó al correo"), ya que el modo demo no envía correos. */
  notice: string | null;
}

interface SessionPayload {
  token: string;
  usuario: AuthUserProps;
}

const STORAGE_KEY = 'petcare:demo-session';

/**
 * Implementación del puerto IAuthService contra el backend simulado (modo demostración).
 *
 * Permite evaluar la HU 01 completa (registro + código, login, Google, recuperar contraseña)
 * sin cuenta de Clerk ni conexión a internet. Es intercambiable con ClerkAuthService porque
 * ambos cumplen el mismo contrato (polimorfismo / principio de sustitución de Liskov).
 * Además es observable: React se suscribe con useSyncExternalStore.
 */
export class DemoAuthService implements IAuthService {
  readonly #api: ApiClient;
  readonly #storage: KeyValueStorage;
  readonly #listeners = new Set<() => void>();
  #token: string | null = null;
  #pendingEmail: string | null = null;
  #state: DemoSessionState = { isLoaded: true, isSignedIn: false, user: null, notice: null };

  constructor(baseUrl: string, storage: KeyValueStorage = globalThis.localStorage, fetchImpl?: typeof fetch) {
    this.#storage = storage;
    this.#api = new ApiClient(baseUrl, this, fetchImpl);
    this.#restore();
  }

  // ---------- Observable (para React) ----------

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  getSnapshot = (): DemoSessionState => this.#state;

  // ---------- IAuthService ----------

  async signIn({ email, password }: SignInCredentials): Promise<void> {
    const session = await this.#call(() => this.#api.post<SessionPayload>('auth/login', { email: email.trim(), password }));
    this.#startSession(session);
  }

  async signInWithOAuth(provider: OAuthProvider): Promise<void> {
    const session = await this.#call(() => this.#api.post<SessionPayload>(`auth/${provider}`));
    this.#startSession(session);
  }

  async signUp(data: SignUpData): Promise<SignUpOutcome> {
    const email = data.email.trim().toLowerCase();
    const result = await this.#call(() =>
      this.#api.post<{ codigoDemo: string }>('auth/registro', {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email,
        phone: data.phone.trim(),
        password: data.password,
      }),
    );
    this.#pendingEmail = email;
    this.#setNotice(`Modo demostración: el código enviado a ${email} es ${result.codigoDemo}`);
    return 'needs_email_verification';
  }

  async verifyEmail(code: string): Promise<void> {
    const email = this.#requirePendingEmail();
    const session = await this.#call(() => this.#api.post<SessionPayload>('auth/verificar', { email, code: code.trim() }));
    this.#startSession(session);
  }

  async requestPasswordReset(email: string): Promise<void> {
    const normalized = email.trim().toLowerCase();
    const result = await this.#call(() => this.#api.post<{ codigoDemo: string }>('auth/recuperar', { email: normalized }));
    this.#pendingEmail = normalized;
    this.#setNotice(`Modo demostración: el código de recuperación para ${normalized} es ${result.codigoDemo}`);
  }

  async resetPassword({ code, newPassword }: PasswordResetData): Promise<void> {
    const email = this.#requirePendingEmail();
    const session = await this.#call(() => this.#api.post<SessionPayload>('auth/restablecer', { email, code: code.trim(), newPassword }));
    this.#startSession(session);
  }

  async signOut(): Promise<void> {
    if (this.#token) await this.#api.post('auth/logout').catch(() => undefined);
    this.#token = null;
    this.#storage.setItem(STORAGE_KEY, '');
    this.#update({ isSignedIn: false, user: null, notice: null });
  }

  async getAccessToken(): Promise<string | null> {
    return this.#token;
  }

  // ---------- internos ----------

  async #call<T>(action: () => Promise<T>): Promise<T> {
    try {
      return await action();
    } catch (error) {
      throw AuthError.from(error);
    }
  }

  #startSession({ token, usuario }: SessionPayload): void {
    this.#token = token;
    this.#pendingEmail = null;
    this.#storage.setItem(STORAGE_KEY, JSON.stringify({ token, usuario }));
    this.#update({ isSignedIn: true, user: new AuthUser(usuario), notice: null });
  }

  /** Recupera la sesión guardada; si el servidor se reinició, el primer 401 la invalida. */
  #restore(): void {
    try {
      const raw = this.#storage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as SessionPayload;
      this.#token = saved.token;
      this.#state = { ...this.#state, isSignedIn: true, user: new AuthUser(saved.usuario) };
      void this.#api.get('auth/me').catch(() => this.signOut());
    } catch {
      this.#storage.setItem(STORAGE_KEY, '');
    }
  }

  #requirePendingEmail(): string {
    if (!this.#pendingEmail) throw new AuthError('validation', 'Vuelve a ingresar tu correo para solicitar un nuevo código.');
    return this.#pendingEmail;
  }

  #setNotice(notice: string): void {
    this.#update({ notice });
  }

  #update(patch: Partial<DemoSessionState>): void {
    this.#state = { ...this.#state, ...patch };
    this.#listeners.forEach((notify) => notify());
  }
}
