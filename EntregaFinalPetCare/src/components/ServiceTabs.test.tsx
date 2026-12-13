import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ServiceTabs } from './ServiceTabs';

describe('ServiceTabs', () => {
  it('marca como activa la pestaña de la ruta actual', () => {
    render(
      <MemoryRouter initialEntries={['/alimento']}>
        <ServiceTabs
          tabs={[
            { to: '/', label: 'Veterinarias disponibles' },
            { to: '/alimento', label: 'Alimento de Mascotas' },
          ]}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Alimento de Mascotas' })).toHaveClass('active');
    expect(screen.getByRole('link', { name: 'Veterinarias disponibles' })).not.toHaveClass('active');
  });
});
