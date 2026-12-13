import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PublicOnlyRoute } from './PublicOnlyRoute';

const renderAt = (isSignedIn: boolean) =>
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicOnlyRoute isLoaded isSignedIn={isSignedIn} redirectTo="/">
              <p>formulario login</p>
            </PublicOnlyRoute>
          }
        />
        <Route path="/" element={<p>home</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe('PublicOnlyRoute', () => {
  it('muestra la vista pública sin sesión', () => {
    renderAt(false);
    expect(screen.getByText('formulario login')).toBeInTheDocument();
  });

  it('redirige al home con sesión activa', () => {
    renderAt(true);
    expect(screen.getByText('home')).toBeInTheDocument();
  });
});
