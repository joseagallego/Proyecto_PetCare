/** Error HTTP normalizado del backend: conserva el status, el detalle y el código estable. */
export class ApiError extends Error {
  readonly status: number;
  readonly detail: unknown;
  /** Código estable enviado por el backend (`{ detail, code }`), p. ej. `invalid_code`. */
  readonly code?: string;

  constructor(status: number, message: string, detail?: unknown, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
    this.code = code;
  }
}