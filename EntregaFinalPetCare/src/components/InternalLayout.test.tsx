import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthUser } from '../types';
import { InternalLayout } from './InternalLayout';

const user = new AuthUser({ id: 'u1', email: 'a@b.co', firstName: 'Ana', lastName: 'G' });

describe('InternalLayout', () => {
  it('compone cabecera, pestañas, contenido y botón Home', () => {
    render(
      <MemoryRouter>
        <InternalLayout user={user} tabs={[{ to: '/', label: 'Veterinarias disponibles' }]} onSignOut={vi.fn()} homeHref="/">
          <p>contenido</p>
        </InternalLayout>
      </MemoryRouter>,
    );
    expect(screen.getByText('Hola, Ana')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Servicios' })).toBeInTheDocument();
    expect(screen.getByText('contenido')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver al Home' })).toBeInTheDocument();
  });
});
