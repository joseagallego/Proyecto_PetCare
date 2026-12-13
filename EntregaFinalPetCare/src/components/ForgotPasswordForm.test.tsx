import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ForgotPasswordForm } from './ForgotPasswordForm';

const renderForm = (onRequestCode = vi.fn().mockResolvedValue(undefined), onReset = vi.fn().mockResolvedValue(undefined)) => {
  render(
    <MemoryRouter>
      <ForgotPasswordForm onRequestCode={onRequestCode} onReset={onReset} loginHref="/login" />
    </MemoryRouter>,
  );
  return { onRequestCode, onReset };
};

describe('ForgotPasswordForm', () => {
  it('solicita el código y luego guarda la nueva contraseña', async () => {
    const { onRequestCode, onReset } = renderForm();
    await userEvent.type(screen.getByLabelText('Correo Electrónico'), 'ana@correo.com');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar código' }));
    expect(onRequestCode).toHaveBeenCalledWith('ana@correo.com');

    await userEvent.type(await screen.findByLabelText('Código'), '654321');
    await userEvent.type(screen.getByLabelText('Nueva Contraseña'), 'nueva1234');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(onReset).toHaveBeenCalledWith({ code: '654321', newPassword: 'nueva1234' });
  });

  it('no avanza de paso si falla la solicitud', async () => {
    renderForm(vi.fn().mockRejectedValue(new Error('boom')));
    await userEvent.type(screen.getByLabelText('Correo Electrónico'), 'ana@correo.com');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar código' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByLabelText('Código')).not.toBeInTheDocument();
  });

  it('tiene el botón "Iniciar Sesión" del prototipo', () => {
    renderForm();
    expect(screen.getByRole('link', { name: 'Iniciar Sesión' })).toHaveAttribute('href', '/login');
  });
});
