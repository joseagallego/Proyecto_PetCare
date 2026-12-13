// @ts-check

/**
 * Respuesta HTTP en formato JSON (objeto valor).
 *
 * Encapsula el código de estado y el cuerpo, y sabe escribirse sobre la respuesta de Node
 * con las cabeceras de seguridad y caché adecuadas. Un 204 se envía sin cuerpo.
 */
export class JsonResponse {
  #status;
  #body;

  /**
   * @param {number} status
   * @param {unknown} [body]
   */
  constructor(status, body) {
    this.#status = status;
    this.#body = body;
  }

  /** @param {string} detail @param {string} code */
  static notFound(detail, code = 'not_found') {
    return new JsonResponse(404, { detail, code });
  }

  get status() {
    return this.#status;
  }

  /**
   * Escribe la respuesta en el socket HTTP.
   * @param {import('node:http').ServerResponse} res
   */
  writeTo(res) {
    if (this.#status === 204 || this.#body === undefined) {
      res.writeHead(204).end();
      return;
    }
    const payload = JSON.stringify(this.#body);
    res.writeHead(this.#status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(payload),
      'Cache-Control': 'no-store',
    });
    res.end(payload);
  }
}
