import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VeterinarySearch } from '../types';
import { VeterinaryFilters } from './VeterinaryFilters';

describe('VeterinaryFilters', () => {
  it('cambia la distancia máxima', () => {
    const onChange = vi.fn();
    render(<VeterinaryFilters filter={VeterinarySearch.DEFAULT_FILTER} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(/Distancia Máxima/), { target: { value: '35' } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ maxDistanceKm: 35 }));
    expect(screen.getByText('1 - 20 kms')).toBeInTheDocument();
  });

  it('alterna horario y rango de precios', async () => {
    const onChange = vi.fn();
    render(<VeterinaryFilters filter={VeterinarySearch.DEFAULT_FILTER} onChange={onChange} />);
    expect(screen.getByRole('checkbox', { name: 'Abierto Ahora' })).toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: '24 Horas' }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ open24h: true }));
    await userEvent.click(screen.getByRole('button', { name: 'Premium' }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ priceLevels: ['premium'] }));
  });
});
