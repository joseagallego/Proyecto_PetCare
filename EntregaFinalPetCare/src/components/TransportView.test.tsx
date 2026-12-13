import { render, screen } from '@testing-library/react';
import { TRANSPORT_OPTIONS } from '../services/catalogData';
import { TransportView } from './TransportView';

describe('TransportView', () => {
  it('muestra el número de opciones y marca las solicitadas', () => {
    render(<TransportView options={TRANSPORT_OPTIONS} requestedIds={[TRANSPORT_OPTIONS[1]!.id]} onRequest={vi.fn()} />);
    expect(screen.getByText('Transporte (5 Opciones)')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Solicitar' })).toHaveLength(4);
    expect(screen.getByRole('button', { name: '✓ Solicitado' })).toBeDisabled();
  });
});
