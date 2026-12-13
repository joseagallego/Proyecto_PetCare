import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatusScreen } from './StatusScreen';

describe('StatusScreen', () => {
  it('muestra la confirmación y ejecuta la acción', async () => {
    const onAction = vi.fn();
    render(<StatusScreen header={<header>cabecera</header>} title="Tu Registro ha sido Exitoso" actionLabel="Ir a página de Servicios" onAction={onAction} footer={<span>home</span>} />);
    expect(screen.getByRole('heading', { name: 'Tu Registro ha sido Exitoso' })).toHaveClass('figma-status-msg');
    expect(screen.getByText('cabecera')).toBeInTheDocument();
    expect(screen.getByText('home')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ir a página de Servicios' }));
    expect(onAction).toHaveBeenCalledOnce();
  });

  it('muestra un indicador en modo carga', () => {
    render(<StatusScreen loading title="Cargando" />);
    expect(screen.getByRole('progressbar', { name: 'Cargando' })).toBeInTheDocument();
  });
});
