// @ts-check
import { HttpError } from './HttpError.mjs';

/**
 * Cuerpo JSON de una petición, encapsulado e inmutable.
 *
 * Responsabilidad única: leer el cuerpo de forma segura (límite de tamaño, solo objetos JSON)
 * y ofrecer métodos de validación por campo. Los módulos nunca manipulan el objeto crudo,
 * lo que equivale a los esquemas Pydantic del backend real (validación en la frontera).
 */
export class RequestBody {
  /** Tamaño máximo del cuerpo (evita abusos de memoria). */
  static MAX_BYTES = 100 * 1024;

  /** @type {Readonly<Record<string, unknown>>} */
  #fields;

  /** @param {Record<string, unknown>} fields */
  constructor(fields) {
    this.#fields = Object.freeze({ ...fields });
  }

  /**
   * Fábrica asíncrona: lee el flujo HTTP y construye el objeto.
   * @param {import('node:http').IncomingMessage} req
   * @returns {Promise<RequestBody>}
   * @throws {HttpError} 413 si excede el tamaño; 400 si no es un objeto JSON.
   */
  static async read(req) {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > RequestBody.MAX_BYTES) throw new HttpError(413, 'payload_too_large', 'La petición es demasiado grande.');
      chunks.push(chunk);
    }
    if (chunks.length === 0) return new RequestBody({});
    try {
      const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('no-object');
      return new RequestBody(parsed);
    } catch {
      throw HttpError.badRequest('El cuerpo de la petición debe ser un objeto JSON válido.');
    }
  }

  /**
   * Valor crudo de un campo (para validaciones específicas del dominio).
   * @param {string} field
   * @returns {unknown}
   */
  value(field) {
    return this.#fields[field];
  }

  /**
   * Texto del campo o cadena vacía si no es texto (sin recortar).
   * @param {string} field
   */
  string(field) {
    const value = this.#fields[field];
    return typeof value === 'string' ? value : '';
  }

  /**
   * Campo de texto obligatorio, recortado y con longitud máxima.
   * @param {string} field
   * @param {string} message Mensaje de negocio cuando falta.
   * @param {number} [max]
   * @throws {HttpError} 400 si falta o excede la longitud.
   */
  requireText(field, message, max = 200) {
    const value = this.#fields[field];
    if (typeof value !== 'string' || !value.trim()) throw HttpError.badRequest(message);
    if (value.trim().length > max) throw HttpError.badRequest(`El campo ${field} admite máximo ${max} caracteres.`);
    return value.trim();
  }

  /**
   * Campo de texto opcional (cadena vacía si no viene).
   * @param {string} field
   * @param {number} [max]
   * @throws {HttpError} 400 si no es texto o excede la longitud.
   */
  optionalText(field, max = 500) {
    const value = this.#fields[field];
    if (value === undefined || value === null) return '';
    if (typeof value !== 'string') throw HttpError.badRequest(`El campo ${field} debe ser texto.`);
    if (value.length > max) throw HttpError.badRequest(`El campo ${field} admite máximo ${max} caracteres.`);
    return value.trim();
  }
}
