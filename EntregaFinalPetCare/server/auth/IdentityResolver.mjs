// @ts-check
import { randomBytes } from 'node:crypto';

/**
 * @typedef {object} Identity
 * @property {string} userId   Identificador del propietario de los datos.
 * @property {'demo' | 'clerk'} source  Origen del token.
 */

/**
 * Clase base (abstracta) de los resolvedores de identidad.
 * Cada subclase sabe interpretar un tipo de token Bearer (polimorfismo).
 */
export class IdentityResolver {
  /**
   * @param {string} _token
   * @returns {Identity | null}
   */
  resolve(_token) {
    throw new Error('IdentityResolver.resolve() es abstracto');
  }

  /**
   * Extrae el token de la cabecera `Authorization: Bearer <token>`.
   * @param {import('node:http').IncomingMessage} req
   */
  static bearer(req) {
    const header = req.headers.authorization ?? '';
    const [scheme, token] = header.split(' ');
    return scheme?.toLowerCase() === 'bearer' && token ? token : null;
  }
}

/**
 * Sesiones del modo demostración: tokens opacos aleatorios emitidos por el propio backend.
 */
export class DemoSessionResolver extends IdentityResolver {
  static PREFIX = 'demo_';
  /** @type {Map<string, string>} token → userId */
  #sessions = new Map();

  /** @param {string} userId */
  issue(userId) {
    const token = `${DemoSessionResolver.PREFIX}${randomBytes(24).toString('hex')}`;
    this.#sessions.set(token, userId);
    return token;
  }

  /** @param {string} token */
  revoke(token) {
    this.#sessions.delete(token);
  }

  /** @param {string} token @returns {Identity | null} */
  resolve(token) {
    if (!token.startsWith(DemoSessionResolver.PREFIX)) return null;
    const userId = this.#sessions.get(token);
    return userId ? { userId, source: 'demo' } : null;
  }
}

/**
 * Tokens de sesión de Clerk (JWT). En este backend SIMULADO solo se decodifica el payload
 * para obtener el `sub` (id del usuario) y se valida la expiración.
 * El backend real (FastAPI) DEBE verificar además la firma RS256 con el JWKS de Clerk.
 */
export class ClerkJwtResolver extends IdentityResolver {
  /** @param {string} token @returns {Identity | null} */
  resolve(token) {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
      const payload = JSON.parse(Buffer.from(parts[1] ?? '', 'base64url').toString('utf8'));
      if (typeof payload.sub !== 'string' || !payload.sub) return null;
      if (typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()) return null;
      return { userId: payload.sub, source: 'clerk' };
    } catch {
      return null;
    }
  }
}

/** Prueba varios resolvedores en orden (patrón Composite / cadena de responsabilidad). */
export class CompositeIdentityResolver extends IdentityResolver {
  #resolvers;

  /** @param {IdentityResolver[]} resolvers */
  constructor(resolvers) {
    super();
    this.#resolvers = resolvers;
  }

  /** @param {string} token @returns {Identity | null} */
  resolve(token) {
    for (const resolver of this.#resolvers) {
      const identity = resolver.resolve(token);
      if (identity) return identity;
    }
    return null;
  }
}
