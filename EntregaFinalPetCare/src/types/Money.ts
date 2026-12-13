/** Formato de precios en pesos colombianos, como en el prototipo ("80.000 COP"). */
export class Money {
  static readonly #formatter = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });

  static format(value: number): string {
    return `${Money.#formatter.format(value)} COP`;
  }
}
