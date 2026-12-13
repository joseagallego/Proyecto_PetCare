import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { VerifyEmailForm } from './VerifyEmailForm';

const renderForm = (props: { email?: string; onSubmit: (code: string) => Promise<void> }) =>
  render(
    <MemoryRouter>
      <VerifyEmailForm {...props} loginHref="/login" />
    </MemoryRouter>,
  );

describe('VerifyEmailForm', () => {
  it('indica el correo destino y enlaza al login', () => {
    renderForm({ email: 'ana@correo.com', onSubmit: vi.fn() });
    expect(screen.getByRole('status')).toHaveTextContent('ana@correo.com');
    expect(screen.getByRole('link', { name: 'Volver al Login' })).toHaveAttribute('href', '/login');
  });

  it('solo acepta dígitos y exige 6', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    renderForm({ onSubmit });
    const input = screen.getByLabelText('Código de verificación');
    await userEvent.type(input, '12a3');
    expect(input).toHaveValue('123');
    await userEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.type(input, '456');
    await userEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(onSubmit).toHaveBeenCalledWith('123456');
  });
});
