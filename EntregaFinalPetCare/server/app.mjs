// @ts-check
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { CompositeIdentityResolver, ClerkJwtResolver, DemoSessionResolver, IdentityResolver } from './auth/IdentityResolver.mjs';
import { PasswordHasher } from './auth/PasswordHasher.mjs';
import { JsonDatabase } from './core/JsonDatabase.mjs';
import { JsonResponse } from './core/JsonResponse.mjs';
import { Router } from './core/Router.mjs';
import { StaticFiles } from './core/StaticFiles.mjs';
import { AuthModule } from './modules/AuthModule.mjs';
import { CatalogModule } from './modules/CatalogModule.mjs';
import { PetsModule, RemindersModule, TransportRequestsModule } from './modules/OwnedResourceModule.mjs';

/**
 * @typedef {object} AppOptions
 * @property {string | null} [dataFile]  Archivo JSON de datos (`null` = solo memoria, para pruebas).
 * @property {string | null} [staticDir] Carpeta del build (`dist/`) a servir; `null` = solo API.
 */

/**
 * Aplicación del backend simulado de PetCare (raíz de composición).
 *
 * Construye e inyecta las dependencias (base de datos, resolución de identidad, módulos por dominio)
 * y expone un servidor HTTP listo para escuchar. Los módulos dependen de abstracciones (Router,
 * JsonDatabase, IdentityResolver), no de esta clase: principio de inversión de dependencias.
 */
export class PetCareApp {
  static #SEED_URL = new URL('./data/seed.json', import.meta.url);

  /** @type {JsonDatabase} */
  #db;
  /** @type {Router} */
  #router = new Router();
  /** @type {IdentityResolver} */
  #identities;
  /** @type {StaticFiles | null} */
  #staticFiles;
  /** @type {import('node:http').Server} */
  #server;

  /** @param {AppOptions} [options] */
  constructor(options = {}) {
    const seed = JSON.parse(readFileSync(PetCareApp.#SEED_URL, 'utf8'));
    this.#db = new JsonDatabase(options.dataFile ?? null, seed);
    const demoSessions = new DemoSessionResolver();
    this.#identities = new CompositeIdentityResolver([demoSessions, new ClerkJwtResolver()]);
    this.#staticFiles = options.staticDir ? new StaticFiles(options.staticDir) : null;

    this.#router.add('GET', '/api/salud', () => ({ body: { estado: 'ok', servicio: 'PetCare API simulada', version: '1.0.0' } }));
    new AuthModule(this.#db, new PasswordHasher(), demoSessions).register(this.#router);
    new CatalogModule(this.#db).register(this.#router);
    new PetsModule(this.#db).register(this.#router);
    new RemindersModule(this.#db).register(this.#router);
    new TransportRequestsModule(this.#db).register(this.#router);

    this.#server = createServer((req, res) => this.#dispatch(req, res));
  }

  /** Servidor HTTP de Node (para `listen`, `close`, eventos). */
  get server() {
    return this.#server;
  }

  /** Base de datos de la aplicación (útil en pruebas). */
  get db() {
    return this.#db;
  }

  /**
   * Obtiene la identidad del usuario a partir del encabezado Authorization.
   * @param {import('node:http').IncomingMessage} req
   */
  async #resolveIdentity(req) {
    const token = IdentityResolver.bearer(req);
    return token ? this.#identities.resolve(token) : null;
  }

  /**
   * Despacha cada petición: `/api/*` al enrutador; el resto, a los archivos estáticos del build.
   * @param {import('node:http').IncomingMessage} req
   * @param {import('node:http').ServerResponse} res
   */
  async #dispatch(req, res) {
    const url = new URL(req.url ?? '/', 'http://localhost');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (url.pathname.startsWith('/api/')) {
      const handled = await this.#router.handle(req, res, url, (r) => this.#resolveIdentity(r));
      if (!handled) JsonResponse.notFound('Ruta no encontrada.').writeTo(res);
      return;
    }
    if (this.#staticFiles?.available && (req.method === 'GET' || req.method === 'HEAD')) {
      this.#staticFiles.serve(res, url.pathname);
      return;
    }
    JsonResponse.notFound('Ejecuta "npm run build" para servir la aplicación.').writeTo(res);
  }
}
