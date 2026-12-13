import { fireEvent, render, screen } from '@testing-library/react';
import { ImageSlot } from './ImageSlot';

describe('ImageSlot', () => {
  it('muestra la ruta esperada si la imagen no carga', () => {
    render(<ImageSlot src="/img/logo-petcare.png" alt="Logo" className="logo-header-slot" />);
    fireEvent.error(screen.getByRole('img', { name: 'Logo' }));
    expect(screen.getByText('img/logo-petcare.png')).toBeInTheDocument();
  });

  it('acepta un respaldo personalizado', () => {
    render(<ImageSlot src="/img/x.png" alt="X" fallback="🏠" />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByText('🏠')).toBeInTheDocument();
  });
});
