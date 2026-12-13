import { useMemo, useState } from 'react';
import { FoodCatalog, ShoppingCart, type FoodFilter, type FoodProduct } from '../types';

/** Filtro/orden de alimentos y carrito de compras de la sesión. */
export function useFoodCatalog(foods: FoodProduct[]) {
  const [filter, setFilter] = useState<FoodFilter>(FoodCatalog.DEFAULT_FILTER);
  const [cart, setCart] = useState(() => new ShoppingCart());
  const products = useMemo(() => FoodCatalog.apply(foods, filter), [foods, filter]);
  const addToCart = (product: FoodProduct) => setCart((current) => current.add(product));
  return { filter, setFilter, products, cart, addToCart, cartTotal: cart.total(foods) };
}
