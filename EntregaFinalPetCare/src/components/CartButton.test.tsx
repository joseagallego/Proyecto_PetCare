import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartButton } from './CartButton';

describe('CartButton', () => {
  it('muestra el contador y el total al tocarlo', async () => {
    render(<CartButton count={2} total={150000} />);
    const btn = screen.getByRole('button', { name: 'Carrito de compras, 2 productos' });
    expect(btn).toHaveTextContent('2');
    await userEvent.click(btn);
    expect(screen.getByRole('status')).toHaveTextContent('Total: 150.000 COP');
  });
});
