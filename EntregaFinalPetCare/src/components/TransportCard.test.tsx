import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TRANSPORT_OPTIONS } from '../services/catalogData';
import { TransportCard } from './TransportCard';

const option = TRANSPORT_OPTIONS[0]!;

describe('TransportCard', () => {
  it('muestra tarifa y amenidades y permite solicitar', async () => {
    const onRequest = vi.fn();
    render(<TransportCard option={option} requested={false} onRequest={onRequest} />);
    expect(screen.getByText('Desde 25.000 COP')).toBeInTheDocument();
    expect(screen.getByText('Aire Acondicionado, Guacal, cobijas, botiquín')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Solicitar' }));
    expect(onRequest).toHaveBeenCalledWith(option.id);
  });

  it('deshabilita el botón si ya se solicitó', () => {
    render(<TransportCard option={option} requested onRequest={vi.fn()} />);
    expect(screen.getByRole('button', { name: '✓ Solicitado' })).toBeDisabled();
  });
});
