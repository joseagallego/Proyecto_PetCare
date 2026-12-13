import type { FoodFilter, FoodProduct } from './catalog.types';

/** Reglas del catálogo de alimentos (RQF 06: ordenar precios de mayor a menor y viceversa). */
export class FoodCatalog {
  static readonly DEFAULT_FILTER: FoodFilter = { order: 'desc', petType: 'todos' };

  static apply(products: FoodProduct[], filter: FoodFilter): FoodProduct[] {
    const direction = filter.order === 'desc' ? -1 : 1;
    return products
      .filter((p) => filter.petType === 'todos' || p.petType === filter.petType)
      .sort((a, b) => (a.price - b.price) * direction);
  }
}
