// @ts-check
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/**
 * Base de datos documental mínima sobre un archivo JSON (simula PostgreSQL en el MVP).
 * - Si el archivo no existe, se crea a partir de la semilla (`seed.json`).
 * - Cada escritura es atómica (archivo temporal + rename) para no corromper datos.
 * - Con `filePath = null` trabaja solo en memoria (pruebas automatizadas).
 */
export class JsonDatabase {
  /** @type {Record<string, any[]>} */
  #data;
  /** @type {string | null} */
  #filePath;

  /**
   * @param {string | null} filePath Ruta del archivo de datos o `null` para memoria.
   * @param {Record<string, any[]>} seed Datos iniciales (catálogo del prototipo).
   */
  constructor(filePath, seed) {
    this.#filePath = filePath;
    if (filePath && existsSync(filePath)) {
      this.#data = { ...structuredClone(seed), ...JSON.parse(readFileSync(filePath, 'utf8')) };
    } else {
      this.#data = structuredClone(seed);
      this.#persist();
    }
  }

  /**
   * Devuelve una copia de la colección (la base nunca entrega referencias mutables).
   * @param {string} collection
   * @returns {any[]}
   */
  all(collection) {
    return structuredClone(this.#data[collection] ?? []);
  }

  /**
   * @param {string} collection
   * @param {(item: any) => boolean} predicate
   */
  find(collection, predicate) {
    return this.all(collection).find(predicate) ?? null;
  }

  /**
   * Inserta o reemplaza por `id`.
   * @param {string} collection
   * @param {{ id: string }} item
   */
  upsert(collection, item) {
    const items = (this.#data[collection] ??= []);
    const index = items.findIndex((existing) => existing.id === item.id);
    if (index >= 0) items[index] = structuredClone(item);
    else items.push(structuredClone(item));
    this.#persist();
    return structuredClone(item);
  }

  /**
   * Elimina los elementos que cumplan la condición; devuelve cuántos borró.
   * @param {string} collection
   * @param {(item: any) => boolean} predicate
   */
  remove(collection, predicate) {
    const items = this.#data[collection] ?? [];
    const kept = items.filter((item) => !predicate(item));
    this.#data[collection] = kept;
    this.#persist();
    return items.length - kept.length;
  }

  #persist() {
    if (!this.#filePath) return;
    mkdirSync(dirname(this.#filePath), { recursive: true });
    const tmp = `${this.#filePath}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.#data, null, 2));
    renameSync(tmp, this.#filePath);
  }
}
