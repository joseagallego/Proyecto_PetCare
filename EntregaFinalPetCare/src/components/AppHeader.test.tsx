import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthUser } from '../types';
import { AppHeader } from './AppHeader';

const user = new AuthUser({ id: 'u1', email: 'jose@correo.com', firstName: 'Jose', lastName: 'Gallego' });

describe('AppHeader', () => {
  it('saluda por el nombre y usa iniciales si no hay avatar', () => {
    render(<AppHeader user={user} />);
    expect(screen.getByText('Hola, Jose')).toBeInTheDocument();
    fireEvent.error(screen.getByRole('img', { name: 'Avatar Jose' }));
    expect(screen.getByText('JG')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salir' })).not.toBeInTheDocument();
  });

  it('cierra sesión con "Salir"', async () => {
    const onSignOut = vi.fn();
    render(<AppHeader user={user} onSignOut={onSignOut} />);
    await userEvent.click(screen.getByRole('button', { name: 'Salir' }));
    expect(onSignOut).toHaveBeenCalledOnce();
  });
});
