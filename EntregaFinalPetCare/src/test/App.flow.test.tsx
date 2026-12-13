/**
 * Prueba de integración del user flow de autenticación (App + hooks + componentes),
 * con un servicio falso inyectado en lugar de Clerk.
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { AuthUser, type IAuthService } from '../types';

const session = { isLoaded: true, isSignedIn: false, user: null as AuthUser | null };
const service: IAuthService = {
  signIn: vi.fn(async () => {
    session.isSignedIn = true;
    session.user = new AuthUser({ id: 'u1', email: 'ana@correo.com', firstName: 'Ana', lastName: 'Gómez' });
  }),
  signInWithOAuth: vi.fn(),
  signUp: vi.fn(async () => 'needs_email_verification' as const),
  verifyEmail: vi.fn(),
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
  signOut: vi.fn(),
  getAccessToken: vi.fn(),
};

vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ ...session, service }) }));
vi.mock('@clerk/react', () => ({ AuthenticateWithRedirectCallback: () => null }));

const renderApp = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

describe('Flujo de autenticación', () => {
  beforeEach(() => {
    session.isSignedIn = false;
    session.user = null;
  });

  it('redirige al login cuando se intenta entrar al home sin sesión', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: 'Bienvenido a tu app de mascotas' })).toBeInTheDocument();
  });

  it('inicia sesión y llega al home', async () => {
    const view = renderApp('/login');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.com');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'clave1234');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    view.rerender(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText('Hola, Ana')).toBeInTheDocument();
  });

  it('con sesión muestra las pestañas de servicios y navega a Alimento', async () => {
    session.isSignedIn = true;
    session.user = new AuthUser({ id: 'u1', email: 'ana@correo.com', firstName: 'Ana', lastName: 'Gómez' });
    renderApp('/');
    expect(await screen.findByText(/Resultados \(/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Alimento de Mascotas' }));
    expect(await screen.findByRole('article', { name: 'Premium Dog' })).toBeInTheDocument();
  });

  it('tras registrarse pide verificar el correo', async () => {
    renderApp('/registro');
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Ana Gómez');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.com');
    await userEvent.type(screen.getByLabelText('Teléfono de contacto'), '3001234567');
    await userEvent.type(screen.getByLabelText('Crear contraseña'), 'clave1234');
    await userEvent.click(screen.getByRole('button', { name: 'Registrarse' }));
    expect(await screen.findByRole('heading', { name: 'Verifica tu correo' })).toBeInTheDocument();
    expect(screen.getByText('Enviamos un código a ana@correo.com.')).toBeInTheDocument();
  });
});
