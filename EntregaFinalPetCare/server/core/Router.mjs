// @ts-check
import { HttpError } from './HttpError.mjs';
import { JsonResponse } from './JsonResponse.mjs';

/**
 * @typedef {object} RequestContext
 * @property {import('node:http').IncomingMessage} req
 * @property {URL} url
 * @property {Record<string, string>} params  Parámetros de la ruta (p. ej. `:id`).
 * @property {import('../auth/IdentityResolver.mjs').Identity | null} identity  Usuario autenticado (si hay token).
 */

/**
 * @callback Handler
 * @param {RequestContext} ctx
 * @returns {Promise<{ status?: number, body?: unknown }> | { status?: number, body?: unknown }}
 */

/**
 * Enrutador mínimo (sin dependencias) con parámetros de ruta y rutas protegidas.
 * Equivale al APIRouter de FastAPI del backend real.
 */
export class Router {
  /** @type {{ method: string, pattern: RegExp, keys: string[], handler: Handler, auth: boolean }[]} */
  #routes = [];

  /**
   * Registra una ruta.
   * @param {string} method GET | POST | PUT | DELETE
   * @param {string} path Ruta con parámetros, p. ej. `/api/mascotas/:id`
   * @param {Handler} handler
   * @param {{ auth?: boolean }} [options] `auth: true` exige un token válido (401 si falta).
   */
  add(method, path, handler, options = {}) {
    const keys = [];
    const source = path.replace(/:([a-zA-Z]+)/g, (_, key) => {
      keys.push(key);
      return '([^/]+)';
    });
    this.#routes.push({ method, pattern: new RegExp(`^${source}/?$`), keys, handler, auth: options.auth ?? false });
    return this;
  }

  /**
   * Atiende la petición si alguna ruta coincide.
   * @param {import('node:http').IncomingMessage} req
   * @param {import('node:http').ServerResponse} res
   * @param {URL} url
   * @param {(req: import('node:http').IncomingMessage) => Promise<import('../auth/IdentityResolver.mjs').Identity | null>} resolveIdentity
   * @returns {Promise<boolean>} `true` si la ruta existía.
   */
  async handle(req, res, url, resolveIdentity) {
    const sameMethod = this.#routes.filter((r) => r.method === req.method);
    for (const route of sameMethod) {
      const match = route.pattern.exec(url.pathname);
      if (!match) continue;
      const params = Object.fromEntries(route.keys.map((key, i) => [key, decodeURIComponent(match[i + 1] ?? '')]));
      try {
        const identity = await resolveIdentity(req);
        if (route.auth && !identity) throw HttpError.unauthorized();
        const result = await route.handler({ req, url, params, identity });
        new JsonResponse(result.status ?? 200, result.body).writeTo(res);
      } catch (error) {
        Router.sendError(res, error);
      }
      return true;
    }
    const pathExists = this.#routes.some((r) => r.pattern.test(url.pathname));
    if (pathExists) {
      Router.sendError(res, new HttpError(405, 'method_not_allowed', 'Método no permitido.'));
      return true;
    }
    return false;
  }

  /**
   * Convierte cualquier excepción en una respuesta JSON; los errores inesperados no filtran detalles internos.
   * @param {import('node:http').ServerResponse} res
   * @param {unknown} error
   */
  static sendError(res, error) {
    if (error instanceof HttpError) {
      new JsonResponse(error.status, { detail: error.message, code: error.code }).writeTo(res);
      return;
    }
    console.error('[petcare-api] Error inesperado:', error);
    new JsonResponse(500, { detail: 'Error interno del servidor simulado.', code: 'internal' }).writeTo(res);
  }
}
