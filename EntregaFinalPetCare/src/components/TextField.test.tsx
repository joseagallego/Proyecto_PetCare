import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextField } from './TextField';

describe('TextField', () => {
  it('usa la etiqueta como placeholder y la clase del prototipo', () => {
    render(<TextField label="Correo" />);
    const input = screen.getByLabelText('Correo');
    expect(input).toHaveAttribute('placeholder', 'Correo');
    expect(input).toHaveClass('figma-input');
  });

  it('marca el campo inválido y describe el error', () => {
    render(<TextField label="Correo" error="Correo inválido" />);
    expect(screen.getByLabelText('Correo')).toHaveAccessibleDescription('Correo inválido');
  });

    it('describe la ayuda', () => {
    render(<TextField label="Contraseña" hint="Mínimo 8" />);
    expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription('Mínimo 8');
  });

  it('permite ver y ocultar la contraseña con el botón del ojo', async () => {
    const user = userEvent.setup();
    render(<TextField label="Contraseña" type="password" />);
    const input = screen.getByLabelText('Contraseña');
    expect(input).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Mostrar contraseña' }));
    expect(input).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Ocultar contraseña' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('no muestra el botón del ojo en campos que no son contraseña', () => {
    render(<TextField label="Correo" type="email" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
