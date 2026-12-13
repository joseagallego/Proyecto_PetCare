import { render, screen } from '@testing-library/react';
import { AuthLayout } from './AuthLayout';

describe('AuthLayout', () => {
  it('renderiza logo, subtítulo y contenido', () => {
    render(
      <AuthLayout title="Bienvenido a tu app de mascotas">
        <p>contenido</p>
      </AuthLayout>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Bienvenido a tu app de mascotas' })).toHaveClass('auth-subtitle');
    expect(screen.getByRole('img', { name: 'Logo Pet-Care' })).toBeInTheDocument();
    expect(screen.getByText('contenido')).toBeInTheDocument();
  });
});
