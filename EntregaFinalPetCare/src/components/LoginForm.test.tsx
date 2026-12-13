import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthError } from '../services';
import { LoginForm } from './LoginForm';

const setup = (overrides: Partial<Parameters<typeof LoginForm>[0]> = {}) => {
  const props = {
    onSubmit: vi.fn().mockResolvedValue(undefined),
    onGoogle: vi.fn().mockResolvedValue(undefined),
    registerHref: '/registro',
    forgotPasswordHref: '/recuperar',
    ...overrides,
  };
  render(
    <MemoryRouter>
      <LoginForm {...props} />
    </MemoryRouter>,
  );
  return props;
};

describe('LoginForm', () => {
  it('usa los placeholders del prototipo', () => {
    setup();
    expect(screen.getByPlaceholderText('Usuario o correo electrónico')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Contraseña')).toBeInTheDocument();
  });

  it('valida campos antes de llamar al servicio', async () => {
    const { onSubmit } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(screen.getByText('Ingresa un correo válido.')).toBeInTheDocument();
    expect(screen.getByText('Ingresa tu contraseña.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('envía las credenciales válidas', async () => {
    const { onSubmit } = setup();
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.com');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secreta123');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(onSubmit).toHaveBeenCalledWith({ email: 'ana@correo.com', password: 'secreta123' });
  });

  it('muestra el error de dominio devuelto por el servicio', async () => {
    setup({ onSubmit: vi.fn().mockRejectedValue(new AuthError('invalid_credentials')) });
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.com');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'mala');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('El correo o la contraseña no son correctos.');
  });

  it('inicia el flujo de Google', async () => {
    const { onGoogle } = setup();
    await userEvent.click(screen.getByRole('button', { name: /Google/ }));
    expect(onGoogle).toHaveBeenCalledOnce();
  });

  it('enlaza a registro y recuperación', () => {
    setup();
    expect(screen.getByRole('link', { name: /Regístrate/ })).toHaveAttribute('href', '/registro');
    expect(screen.getByRole('link', { name: '¿Olvidaste tu contraseña?' })).toHaveAttribute('href', '/recuperar');
  });
});
