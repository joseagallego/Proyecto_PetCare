// @ts-check
/**
 * Error HTTP controlado del backend simulado.
 * Los módulos lanzan HttpError y el Router lo traduce a una respuesta JSON uniforme:
 * `{ "detail": "<mensaje en español>", "code": "<código estable>" }` (mismo formato que FastAPI).
 */
export class HttpError extends Error {
  /**
   * @param {number} status Código de estado HTTP.
   * @param {string} code Código estable que la app puede interpretar.
   * @param {string} detail Mensaje legible para el usuario.
   */
  constructor(status, code, detail) {
    super(detail);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
  }

  /** @param {string} detail */
  static badRequest(detail, code = 'validation') {
    return new HttpError(400, code, detail);
  }

  static unauthorized(detail = 'Inicia sesión para continuar.') {
    return new HttpError(401, 'unauthorized', detail);
  }

  /** @param {string} detail */
  static notFound(detail = 'Recurso no encontrado.', code = 'not_found') {
    return new HttpError(404, code, detail);
  }

  /** @param {string} detail @param {string} code */
  static conflict(detail, code = 'conflict') {
    return new HttpError(409, code, detail);
  }
}
