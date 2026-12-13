import { render, screen } from '@testing-library/react';
import { AuthScene } from './AuthScene';

describe('AuthScene', () => {
  it('pone la ilustración detrás del contenido', () => {
    render(
      <AuthScene illustration="/img/ilustracion-login.png" illustrationAlt="Ilustración login" style={{ minHeight: 300 }}>
        <form aria-label="f" />
      </AuthScene>,
    );
    expect(screen.getByRole('img', { name: 'Ilustración login' })).toHaveAttribute('src', '/img/ilustracion-login.png');
    expect(screen.getByRole('form', { name: 'f' }).parentElement).toHaveStyle({ minHeight: '300px' });
  });
});
