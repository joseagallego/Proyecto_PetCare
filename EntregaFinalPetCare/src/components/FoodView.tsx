import type { FoodFilter, FoodProduct } from '../types';
import { CartButton } from './CartButton';
import { FoodCard } from './FoodCard';
import { FoodFilters } from './FoodFilters';

export interface FoodViewProps {
  filter: FoodFilter;
  onFilterChange: (filter: FoodFilter) => void;
  products: FoodProduct[];
  cartCount: number;
  cartTotal: number;
  onAdd: (product: FoodProduct) => void;
}

/** Contenido de "Alimento de Mascotas" (alimento.html — HU 05). */
export function FoodView({ filter, onFilterChange, products, cartCount, cartTotal, onAdd }: FoodViewProps) {
  return (
    <>
      <FoodFilters filter={filter} onChange={onFilterChange} />
      <CartButton count={cartCount} total={cartTotal} />
      <section className="food-list-box" aria-label="Productos" aria-live="polite">
        {products.length === 0 ? <p className="empty-state">No hay productos para ese tipo de mascota.</p> : null}
        {products.map((product) => (
          <FoodCard key={product.id} product={product} onAdd={onAdd} />
        ))}
      </section>
    </>
  );
}
