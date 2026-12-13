import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FoodCatalog } from '../types';
import { FoodFilters } from './FoodFilters';

describe('FoodFilters', () => {
  it('cambia el orden de precios y el tipo de mascota', async () => {
    const onChange = vi.fn();
    render(<FoodFilters filter={FoodCatalog.DEFAULT_FILTER} onChange={onChange} />);
    await userEvent.selectOptions(screen.getByLabelText('Ordenar por precio'), 'asc');
    expect(onChange).toHaveBeenLastCalledWith({ order: 'asc', petType: 'todos' });
    await userEvent.selectOptions(screen.getByLabelText('Tipo de mascota'), 'gato');
    expect(onChange).toHaveBeenLastCalledWith({ order: 'desc', petType: 'gato' });
  });
});
