// @ts-check
import { randomInt, randomUUID } from 'node:crypto';
import { HttpError } from '../core/HttpError.mjs';
import { RequestBody } from '../core/RequestBody.mjs';
import { IdentityResolver } from '../auth/IdentityResolver.mjs';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\+?\d{7,15}$/;
const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_FAILED_LOGINS = 5;
const LOCK_MS = 60 * 1000;

/**
 * @typedef {object} UserRecord
 * @property {string} id
 * @property {string} email
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} phone
 * @property {string | null} passwordHash
 * @property {boolean} verified
 * @property {'email' | 'google'} provider
 * @property {string} createdAt
 */

/**
 * Autenticación del MODO DEMOSTRACIÓN (HU 01).
 *
 * Reproduce el comportamiento de Clerk (registro con verificación por código, inicio de sesión,
 * Google, recuperación de contraseña) para que la app pueda evaluarse sin cuenta de Clerk ni internet.
 * Como no hay servidor de correo, el código se imprime en la consola del servidor y se devuelve
 * en `codigoDemo` para que la app lo muestre en pantalla.
 */
export class AuthModule {
  #db;
  #hasher;
  #sessions;
  /** @type {Map<string, { code: string, purpose: 'verify' | 'reset', expiresAt: number }>} */
  #codes = new Map();
  /** @type {Map<string, { failures: number, lockedUntil: number }>} */
  #attempts = new Map();

  /**
   * @param {import('../core/JsonDatabase.mjs').JsonDatabase} db
   * @param {import('../auth/PasswordHasher.mjs').PasswordHasher} hasher
   * @param {import('../auth/IdentityResolver.mjs').DemoSessionResolver} sessions
   */
  constructor(db, hasher, sessions) {
    this.#db = db;
    this.#hasher = hasher;
    this.#sessions = sessions;
  }

  /** @param {import('../core/Router.mjs').Router} router */
  register(router) {
    router
      .add('POST', '/api/auth/registro', (ctx) => this.#signUp(ctx))
      .add('POST', '/api/auth/verificar', (ctx) => this.#verify(ctx))
      .add('POST', '/api/auth/login', (ctx) => this.#signIn(ctx))
      .add('POST', '/api/auth/google', () => this.#google())
      .add('POST', '/api/auth/recuperar', (ctx) => this.#requestReset(ctx))
      .add('POST', '/api/auth/restablecer', (ctx) => this.#reset(ctx))
      .add('POST', '/api/auth/logout', (ctx) => this.#signOut(ctx), { auth: true })
      .add('GET', '/api/auth/me', (ctx) => ({ body: this.#publicUser(this.#userById(ctx.identity?.userId ?? '')) }), { auth: true });
  }

  /** @param {import('../core/Router.mjs').RequestContext} ctx */
  async #signUp({ req }) {
    const body = await RequestBody.read(req);
    const firstName = body.requireText('firstName', 'Ingresa tu nombre.', 60);
    const lastName = body.string('lastName').trim().slice(0, 60);
    const email = AuthModule.#email(body);
    const phone = body.string('phone').replace(/[\s()-]/g, '');
    if (!PHONE_REGEX.test(phone)) throw HttpError.badRequest('Ingresa un teléfono válido (7 a 15 dígitos).');
    const password = AuthModule.#password(body, 'password');

    const existing = this.#db.find('users', (u) => u.email === email);
    if (existing?.verified) throw HttpError.conflict('Ya existe una cuenta con ese correo.', 'email_taken');

    /** @type {UserRecord} */
    const user = {
      id: existing?.id ?? `user_${randomUUID()}`,
      email,
      firstName,
      lastName,
      phone,
      passwordHash: this.#hasher.hash(password),
      verified: false,
      provider: 'email',
      createdAt: new Date().toISOString(),
    };
    this.#db.upsert('users', user);
    const code = this.#issueCode(email, 'verify');
    return { status: 201, body: { estado: 'verificacion_requerida', codigoDemo: code } };
  }

  /** @param {import('../core/Router.mjs').RequestContext} ctx */
  async #verify({ req }) {
    const body = await RequestBody.read(req);
    const email = AuthModule.#email(body);
    this.#consumeCode(email, String(body.value('code') ?? ''), 'verify');
    const user = this.#userByEmail(email);
    this.#db.upsert('users', { ...user, verified: true });
    return { body: this.#session(user) };
  }

  /** @param {import('../core/Router.mjs').RequestContext} ctx */
  async #signIn({ req }) {
    const body = await RequestBody.read(req);
    const email = AuthModule.#email(body);
    const password = body.string('password');
    this.#checkLock(email);
    const user = this.#db.find('users', (u) => u.email === email);
    if (!user) throw HttpError.notFound('No encontramos una cuenta con ese correo.', 'account_not_found');
    if (!user.passwordHash || !this.#hasher.verify(password, user.passwordHash)) {
      this.#registerFailure(email);
      throw new HttpError(401, 'invalid_credentials', 'El correo o la contraseña no son correctos.');
    }
    if (!user.verified) {
      const code = this.#issueCode(email, 'verify');
      throw new HttpError(403, "missing_requirements", `Tu correo aún no está verificado. Código de demostración: ${code}`);
    }
    this.#attempts.delete(email);
    return { body: this.#session(user) };
  }

  /** Simula "Continuar con Google" con una cuenta de demostración fija. */
  #google() {
    const email = 'demo.google@petcare.app';
    let user = this.#db.find('users', (u) => u.email === email);
    if (!user) {
      user = {
        id: `user_${randomUUID()}`,
        email,
        firstName: 'Usuario',
        lastName: 'Google',
        phone: '',
        passwordHash: null,
        verified: true,
        provider: 'google',
        createdAt: new Date().toISOString(),
      };
      this.#db.upsert('users', user);
    }
    return { body: this.#session(user) };
  }

  /** @param {import('../core/Router.mjs').RequestContext} ctx */
  async #requestReset({ req }) {
    const body = await RequestBody.read(req);
    const email = AuthModule.#email(body);
    const user = this.#userByEmail(email);
    if (user.provider === 'google') throw HttpError.badRequest('Esta cuenta usa Google: inicia sesión con "Continuar con Google".');
    return { body: { codigoDemo: this.#issueCode(email, 'reset') } };
  }

  /** @param {import('../core/Router.mjs').RequestContext} ctx */
  async #reset({ req }) {
    const body = await RequestBody.read(req);
    const email = AuthModule.#email(body);
    const password = AuthModule.#password(body, 'newPassword');
    this.#consumeCode(email, String(body.value('code') ?? ''), 'reset');
    const user = this.#userByEmail(email);
    const updated = { ...user, passwordHash: this.#hasher.hash(password), verified: true };
    this.#db.upsert('users', updated);
    this.#attempts.delete(email);
    return { body: this.#session(updated) };
  }

  /** @param {import('../core/Router.mjs').RequestContext} ctx */
  #signOut({ req }) {
    const token = IdentityResolver.bearer(req);
    if (token) this.#sessions.revoke(token);
    return { status: 204 };
  }

  // ---------- utilidades ----------

  /** @param {RequestBody} body */
  static #email(body) {
    const email = body.string('email').trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) throw HttpError.badRequest('Ingresa un correo válido.');
    return email;
  }

  /** @param {RequestBody} body @param {string} field */
  static #password(body, field) {
    const password = body.string(field);
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      throw HttpError.badRequest('La contraseña debe tener al menos 8 caracteres y combinar letras y números.', 'weak_password');
    }
    return password;
  }

  /** @param {string} email @param {'verify' | 'reset'} purpose */
  #issueCode(email, purpose) {
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    this.#codes.set(email, { code, purpose, expiresAt: Date.now() + CODE_TTL_MS });
    console.info(`[correo simulado] Para ${email}: tu código de ${purpose === 'verify' ? 'verificación' : 'recuperación'} es ${code}`);
    return code;
  }

  /** @param {string} email @param {string} code @param {'verify' | 'reset'} purpose */
  #consumeCode(email, code, purpose) {
    const entry = this.#codes.get(email);
    if (!entry || entry.purpose !== purpose || entry.code !== code.trim()) {
      throw HttpError.badRequest('El código no es válido. Revisa tu correo e inténtalo de nuevo.', 'invalid_code');
    }
    if (entry.expiresAt < Date.now()) {
      this.#codes.delete(email);
      throw HttpError.badRequest('El código expiró. Solicita uno nuevo.', 'expired_code');
    }
    this.#codes.delete(email);
  }

  /** @param {string} email */
  #checkLock(email) {
    const entry = this.#attempts.get(email);
    if (entry && entry.lockedUntil > Date.now()) {
      throw new HttpError(429, 'too_many_requests', 'Demasiados intentos. Espera un momento antes de volver a intentar.');
    }
  }

  /** @param {string} email */
  #registerFailure(email) {
    const entry = this.#attempts.get(email) ?? { failures: 0, lockedUntil: 0 };
    entry.failures += 1;
    if (entry.failures >= MAX_FAILED_LOGINS) {
      entry.failures = 0;
      entry.lockedUntil = Date.now() + LOCK_MS;
    }
    this.#attempts.set(email, entry);
  }

  /** @param {string} email @returns {UserRecord} */
  #userByEmail(email) {
    const user = this.#db.find('users', (u) => u.email === email);
    if (!user) throw HttpError.notFound('No encontramos una cuenta con ese correo.', 'account_not_found');
    return user;
  }

  /** @param {string} id @returns {UserRecord} */
  #userById(id) {
    const user = this.#db.find('users', (u) => u.id === id);
    if (!user) throw HttpError.unauthorized();
    return user;
  }

  /** @param {UserRecord} user */
  #session(user) {
    return { token: this.#sessions.issue(user.id), usuario: this.#publicUser(user) };
  }

  /** Datos públicos: nunca se devuelve el hash de la contraseña. @param {UserRecord} user */
  #publicUser(user) {
    return { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, phone: user.phone, provider: user.provider };
  }
}
