import { render, screen } from '@testing-library/react';
import { VETERINARIES } from '../services/catalogData';
import { VeterinarySearch } from '../types';
import { VeterinariesView } from './VeterinariesView';

describe('VeterinariesView', () => {
  it('muestra el conteo de resultados y las tarjetas', () => {
    render(<VeterinariesView filter={VeterinarySearch.DEFAULT_FILTER} onFilterChange={vi.fn()} results={VETERINARIES.slice(0, 2)} />);
    expect(screen.getByText('Resultados (2 Veterinarias)')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('muestra un mensaje cuando no hay resultados', () => {
    render(<VeterinariesView filter={VeterinarySearch.DEFAULT_FILTER} onFilterChange={vi.fn()} results={[]} />);
    expect(screen.getByText(/No hay veterinarias/)).toBeInTheDocument();
  });
});
