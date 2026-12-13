import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FOODS } from '../services/catalogData';
import { FoodCard } from './FoodCard';

describe('FoodCard', () => {
  it('muestra precio y agrega al carrito', async () => {
    const onAdd = vi.fn();
    const product = FOODS[0]!;
    render(<FoodCard product={product} onAdd={onAdd} />);
    expect(screen.getByText('80.000 COP')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Añadir al carrito' }));
    expect(onAdd).toHaveBeenCalledWith(product);
    expect(screen.getByRole('button', { name: '✓ Añadido' })).toBeInTheDocument();
  });
});
