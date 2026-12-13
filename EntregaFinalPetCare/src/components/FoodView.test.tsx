import { render, screen, within } from '@testing-library/react';
import { FOODS } from '../services/catalogData';
import { FoodCatalog } from '../types';
import { FoodView } from './FoodView';

describe('FoodView', () => {
  it('lista los productos en el orden recibido y muestra el carrito', () => {
    const products = FoodCatalog.apply(FOODS, { order: 'desc', petType: 'perro' });
    render(<FoodView filter={FoodCatalog.DEFAULT_FILTER} onFilterChange={vi.fn()} products={products} cartCount={1} cartTotal={80000} onAdd={vi.fn()} />);
    const cards = within(screen.getByRole('region', { name: 'Productos' })).getAllByRole('article');
    expect(cards.map((c) => c.getAttribute('aria-label'))).toEqual(['Premium Dog', 'Barf', 'Verduras Dog']);
    expect(screen.getByRole('button', { name: /Carrito de compras, 1/ })).toBeInTheDocument();
  });
});
