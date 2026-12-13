import { render, screen } from '@testing-library/react';
import { BrandLogo } from './BrandLogo';

describe('BrandLogo', () => {
  it('usa el logo oficial', () => {
    render(<BrandLogo />);
    expect(screen.getByRole('img', { name: 'Logo Pet-Care' })).toHaveAttribute('src', '/img/logo-petcare.png');
  });

  it('aplica la variante ovalada de la cabecera', () => {
    const { container } = render(<BrandLogo variant="oval" />);
    expect(container.firstChild).toHaveClass('figma-oval-logo');
  });
});
