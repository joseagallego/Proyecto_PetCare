import type { TokenProvider } from '../types';
import { ApiError } from './ApiError';

export { ApiError };

/**
 * Cliente HTTP del backend (simulado en `server/` o FastAPI en producción).
 * Adjunta el token de sesión (JWT de Clerk o token del modo demo) en cada petición
 * para que el backend identifique al usuario (dependencia get_current_user).
 */
export class ApiClient {
  readonly #baseUrl: string;
  readonly #tokens: TokenProvider;
  readonly #fetch: typeof fetch;

  constructor(baseUrl: string, tokens: TokenProvider, fetchImpl: typeof fetch = fetch.bind(globalThis)) {
    this.#baseUrl = baseUrl.replace(/\/+$/, '');
    this.#tokens = tokens;
    this.#fetch = fetchImpl;
  }

  get<T>(path: string): Promise<T> {
    return this.#request<T>('GET', path);
  }

  post<T>(path: string, body?: unknown): Promise<T> {
    return this.#request<T>('POST', path, body);
  }

  put<T>(path: string, body?: unknown): Promise<T> {
    return this.#request<T>('PUT', path, body);
  }

  delete<T>(path: string): Promise<T> {
    return this.#request<T>('DELETE', path);
  }

  async #request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers = new Headers({ Accept: 'application/json' });
    const token = await this.#tokens.getAccessToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (body !== undefined) headers.set('Content-Type', 'application/json');

    const response = await this.#fetch(`${this.#baseUrl}/${path.replace(/^\/+/, '')}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    const payload: unknown = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
      const { detail, code } = (payload ?? {}) as { detail?: unknown; code?: unknown };
      throw new ApiError(response.status, typeof detail === 'string' ? detail : response.statusText, detail, typeof code === 'string' ? code : undefined);
    }
    return payload as T;
  }
}
