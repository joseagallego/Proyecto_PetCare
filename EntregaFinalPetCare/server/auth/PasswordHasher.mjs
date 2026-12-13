// @ts-check
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/**
 * Hash de contraseñas con scrypt + sal aleatoria (las contraseñas nunca se guardan en texto plano).
 * Formato almacenado: `scrypt$<sal hex>$<hash hex>`.
 */
export class PasswordHasher {
  static #KEY_LENGTH = 32;

  /** @param {string} password */
  hash(password) {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, PasswordHasher.#KEY_LENGTH).toString('hex');
    return `scrypt$${salt}$${hash}`;
  }

  /**
   * Compara en tiempo constante para no filtrar información por tiempos de respuesta.
   * @param {string} password
   * @param {string} stored
   */
  verify(password, stored) {
    const [scheme, salt, hash] = stored.split('$');
    if (scheme !== 'scrypt' || !salt || !hash) return false;
    const expected = Buffer.from(hash, 'hex');
    const actual = scryptSync(password, salt, expected.length);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }
}
