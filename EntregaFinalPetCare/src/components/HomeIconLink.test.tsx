import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HomeIconLink } from './HomeIconLink';

describe('HomeIconLink', () => {
  it('enlaza al destino con nombre accesible', () => {
    render(
      <MemoryRouter>
        <HomeIconLink to="/login" title="Volver al Login" />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Volver al Login' })).toHaveAttribute('href', '/login');
  });
});
