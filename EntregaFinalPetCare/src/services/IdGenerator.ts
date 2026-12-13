/**
 * Generador de identificadores únicos para registros locales.
 *
 * Se encapsula en una clase (en lugar de una función suelta) para poder inyectarlo en los
 * servicios y sustituirlo en pruebas por una implementación determinista (polimorfismo + DIP).
 */
export class IdGenerator {
  /** Instancia compartida por defecto. */
  static readonly default = new IdGenerator();

  /** Devuelve un identificador nuevo (UUID v4 cuando el entorno lo soporta). */
  next(): string {
    return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}
