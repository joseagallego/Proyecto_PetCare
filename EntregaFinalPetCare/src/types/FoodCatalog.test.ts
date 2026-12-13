import { FOODS } from '../services/catalogData';
import { FoodCatalog } from './FoodCatalog';
import { ShoppingCart } from './ShoppingCart';

describe('FoodCatalog y ShoppingCart', () => {
  it('ordena de mayor a menor y de menor a mayor', () => {
    const desc = FoodCatalog.apply(FOODS, { order: 'desc', petType: 'todos' }).map((p) => p.price);
    const asc = FoodCatalog.apply(FOODS, { order: 'asc', petType: 'todos' }).map((p) => p.price);
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
    expect(asc).toEqual([...desc].reverse());
  });

  it('filtra por tipo de mascota sin mutar el origen', () => {
    const original = FOODS.map((f) => f.id);
    expect(FoodCatalog.apply(FOODS, { order: 'asc', petType: 'gato' }).every((p) => p.petType === 'gato')).toBe(true);
    expect(FOODS.map((f) => f.id)).toEqual(original);
  });

  it('acumula productos en el carrito de forma inmutable', () => {
    const empty = new ShoppingCart();
    const cart = empty.add(FOODS[0]!).add(FOODS[0]!).add(FOODS[1]!);
    expect(empty.count).toBe(0);
    expect(cart.count).toBe(3);
    expect(cart.quantityOf(FOODS[0]!.id)).toBe(2);
    expect(cart.total(FOODS)).toBe(80000 * 2 + 70000);
  });
});
