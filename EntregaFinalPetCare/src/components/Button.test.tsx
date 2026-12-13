import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('usa la píldora amarilla del prototipo y ejecuta onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Ingresar</Button>);
    const btn = screen.getByRole('button', { name: 'Ingresar' });
    expect(btn).toHaveClass('btn-figma-pill');
    await userEvent.click(btn);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('se deshabilita y muestra texto de carga', () => {
    render(<Button isLoading loadingText="Enviando…">Enviar</Button>);
    expect(screen.getByRole('button', { name: 'Enviando…' })).toBeDisabled();
  });

  it('aplica la variante clara', () => {
    render(<Button variant="light">Google</Button>);
    expect(screen.getByRole('button')).toHaveClass('btn-figma-pill--light');
  });
});
