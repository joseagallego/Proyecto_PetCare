import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';

const renderAt = (isLoaded: boolean, isSignedIn: boolean) =>
  render(
    <MemoryRouter initialEntries={['/privado']}>
      <Routes>
        <Route
          path="/privado"
          element={
            <ProtectedRoute isLoaded={isLoaded} isSignedIn={isSignedIn} redirectTo="/login">
              <p>contenido privado</p>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<p>pantalla login</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe('ProtectedRoute', () => {
  it('muestra el loader mientras carga la sesión', () => {
    renderAt(false, false);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('redirige al login sin sesión', () => {
    renderAt(true, false);
    expect(screen.getByText('pantalla login')).toBeInTheDocument();
  });

  it('renderiza el contenido con sesión', () => {
    renderAt(true, true);
    expect(screen.getByText('contenido privado')).toBeInTheDocument();
  });
});
