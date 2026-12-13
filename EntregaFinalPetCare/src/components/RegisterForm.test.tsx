import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthError } from '../services';
import { RegisterForm } from './RegisterForm';

const setup = (onSubmit = vi.fn().mockResolvedValue(undefined)) => {
  render(
    <MemoryRouter>
      <RegisterForm onSubmit={onSubmit} loginHref="/login" />
    </MemoryRouter>,
  );
  return onSubmit;
};

const fill = async (password = 'clave1234') => {
  await userEvent.type(screen.getByLabelText('Nombre completo'), 'Ana María Gómez');
  await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.com');
  await userEvent.type(screen.getByLabelText('Teléfono de contacto'), '3001234567');
  await userEvent.type(screen.getByLabelText('Crear contraseña'), password);
};

describe('RegisterForm', () => {
  it('registra separando nombre y apellidos', async () => {
    const onSubmit = setup();
    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Registrarse' }));
    expect(onSubmit).toHaveBeenCalledWith({
      firstName: 'Ana',
      lastName: 'María Gómez',
      email: 'ana@correo.com',
      phone: '3001234567',
      password: 'clave1234',
    });
  });

  it('bloquea contraseñas débiles', async () => {
    const onSubmit = setup();
    await fill('corta');
    await userEvent.click(screen.getByRole('button', { name: 'Registrarse' }));
    expect(screen.getByText(/al menos 8 caracteres/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('muestra error si el correo ya existe', async () => {
    setup(vi.fn().mockRejectedValue(new AuthError('email_taken')));
    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Registrarse' }));
    expect(await screen.findByText(/Ya existe una cuenta con ese correo/)).toBeInTheDocument();
  });

  it('no muestra opciones de rol (fuera de la historia de usuario)', () => {
    setup();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  });

  it('incluye el captcha de Clerk y el botón para volver al login', () => {
    setup();
    expect(document.getElementById('clerk-captcha')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Volver al Login' })).toHaveAttribute('href', '/login');
  });
});
