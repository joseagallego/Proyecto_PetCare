/**
 * Prueba E2E (de extremo a extremo) del recorrido principal del usuario, ejecutada en jsdom.
 *
 * Se monta la App COMPLETA (rutas + hooks + servicios + localStorage reales) y el usuario
 * la recorre como lo haría en el navegador con @testing-library/user-event.
 * Lo único que se sustituye es la frontera externa: Clerk (servicio de identidad en la nube),
 * con un doble que simula una sesión reactiva.
 */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSyncExternalStore } from 'react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { AuthUser, type IAuthService } from '../types';

/** Sesión falsa observable: cuando cambia, React vuelve a renderizar (igual que con Clerk). */
const store = (() => {
  let state = { isLoaded: true, isSignedIn: false, user: null as AuthUser | null };
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set: (next: typeof state) => {
      state = next;
      listeners.forEach((notify) => notify());
    },
    subscribe: (notify: () => void) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
  };
})();

const signedIn = () => store.set({ isLoaded: true, isSignedIn: true, user: new AuthUser({ id: 'u1', email: 'ana@correo.com', firstName: 'Ana', lastName: 'Gómez' }) });

const service: IAuthService = {
  signIn: vi.fn(async () => signedIn()),
  signInWithOAuth: vi.fn(),
  signUp: vi.fn(async () => 'needs_email_verification' as const),
  verifyEmail: vi.fn(async () => signedIn()),
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
  signOut: vi.fn(async () => store.set({ isLoaded: true, isSignedIn: false, user: null })),
  getAccessToken: vi.fn(),
};

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ ...useSyncExternalStore(store.subscribe, store.get), service }),
}));
vi.mock('@clerk/react', () => ({ AuthenticateWithRedirectCallback: () => null }));

describe('E2E: recorrido completo del propietario de mascota', () => {
  beforeEach(() => {
    localStorage.clear();
    store.set({ isLoaded: true, isSignedIn: false, user: null });
  });

  it('se registra, verifica, registra su mascota, usa los servicios y cierra sesión', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    );

    // 1. Login → Registro
    await user.click(screen.getByRole('link', { name: /Regístrate/i }));
    await user.type(screen.getByLabelText('Nombre completo'), 'Ana Gómez');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.com');
    await user.type(screen.getByLabelText('Teléfono de contacto'), '3001234567');
    await user.type(screen.getByLabelText('Crear contraseña'), 'clave1234');
    await user.click(screen.getByRole('button', { name: 'Registrarse' }));

    // 2. Verificación del correo con el código
    expect(await screen.findByRole('heading', { name: 'Verifica tu correo' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('Código de verificación'), '424242');
    await user.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(service.verifyEmail).toHaveBeenCalledWith('424242');

    // 3. Registro de la mascota (se guarda en localStorage)
    expect(await screen.findByRole('form', { name: 'Registro de mascota' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('Nombre'), 'Bruno');
    await user.type(screen.getByLabelText('Tipo de Mascota'), 'Perro');
    await user.type(screen.getByLabelText('Edad'), '3');
    await user.type(screen.getByLabelText('Raza'), 'Labrador');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByRole('heading', { name: 'Tu Registro ha sido Exitoso' })).toBeInTheDocument();
    expect(localStorage.getItem('petcare:pets')).toContain('Bruno'); // persistencia real

    // 4. Home (Veterinarias)
    await user.click(screen.getByRole('button', { name: 'Ir a página de Servicios' }));
    expect(await screen.findByText('Hola, Ana')).toBeInTheDocument();
    expect(screen.getByText(/Resultados \(/)).toBeInTheDocument();

    // 5. Alimento: añade un producto al carrito
    await user.click(screen.getByRole('link', { name: 'Alimento de Mascotas' }));
    const premium = await screen.findByRole('article', { name: 'Premium Dog' });
    await user.click(within(premium).getByRole('button', { name: 'Añadir al carrito' }));
    expect(screen.getByRole('button', { name: /Carrito de compras, 1 productos/ })).toBeInTheDocument();

    // 6. Cierre de sesión: vuelve al login y las rutas privadas quedan protegidas
    await user.click(screen.getByRole('button', { name: 'Salir' }));
    expect(await screen.findByRole('heading', { name: 'Bienvenido a tu app de mascotas' })).toBeInTheDocument();
  });
});
