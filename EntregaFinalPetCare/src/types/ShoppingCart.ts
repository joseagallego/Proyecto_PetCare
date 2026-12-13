import type { FoodProduct } from './catalog.types';

/** Carrito inmutable: cada operación devuelve un carrito nuevo (seguro para el estado de React). */
export class ShoppingCart {
  readonly #items: ReadonlyMap<string, number>;

  constructor(items: ReadonlyMap<string, number> = new Map()) {
    this.#items = items;
  }

  add(product: Pick<FoodProduct, 'id'>): ShoppingCart {
    const next = new Map(this.#items);
    next.set(product.id, (next.get(product.id) ?? 0) + 1);
    return new ShoppingCart(next);
  }

  quantityOf(productId: string): number {
    return this.#items.get(productId) ?? 0;
  }

  get count(): number {
    let total = 0;
    for (const qty of this.#items.values()) total += qty;
    return total;
  }

  total(products: FoodProduct[]): number {
    return products.reduce((sum, p) => sum + p.price * this.quantityOf(p.id), 0);
  }
}
