import { DemoAuthService } from './DemoAuthService';
import { AuthError } from './AuthError';

function memoryStorage() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
}

const usuario = { id: 'user_1', email: 'ana@correo.com', firstName: 'Ana', lastName: 'Gómez' };

/** Backend simulado en memoria para probar el servicio sin red. */
function fakeBackend() {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  return vi.fn(async (url: string, init: RequestInit) => {
    const path = new URL(url, 'http://x').pathname;
    const body = init.body ? JSON.parse(String(init.body)) : {};
    switch (`${init.method} ${path}`) {
      case 'POST /api/auth/registro':
        return json({ estado: 'verificacion_requerida', codigoDemo: '123456' }, 201);
      case 'POST /api/auth/verificar':
        return body.code === '123456' ? json({ token: 'demo_t', usuario }) : json({ detail: 'x', code: 'invalid_code' }, 400);
      case 'POST /api/auth/login':
        return body.password === 'clave1234' ? json({ token: 'demo_t', usuario }) : json({ detail: 'x', code: 'invalid_credentials' }, 401);
      case 'POST /api/auth/recuperar':
        return json({ codigoDemo: '654321' });
      case 'POST /api/auth/restablecer':
        return json({ token: 'demo_t2', usuario });
      case 'POST /api/auth/google':
        return json({ token: 'demo_g', usuario: { ...usuario, id: 'user_g' } });
      case 'GET /api/auth/me':
        return init.headers && new Headers(init.headers).get('Authorization') === 'Bearer demo_t' ? json(usuario) : json({ code: 'unauthorized' }, 401);
      default:
        return new Response(null, { status: 204 });
    }
  }) as unknown as typeof fetch;
}

describe('DemoAuthService (modo demostración)', () => {
  it('registro → aviso con el código → verificación → sesión observable', async () => {
    const service = new DemoAuthService('/api', memoryStorage(), fakeBackend());
    const listener = vi.fn();
    service.subscribe(listener);
    expect(await service.signUp({ firstName: 'Ana', lastName: 'Gómez', email: 'ANA@correo.com', phone: '3001234567', password: 'clave1234' })).toBe('needs_email_verification');
    expect(service.getSnapshot().notice).toContain('123456');
    await service.verifyEmail('123456');
    expect(service.getSnapshot()).toMatchObject({ isSignedIn: true, notice: null });
    expect(service.getSnapshot().user?.displayName).toBe('Ana Gómez');
    expect(await service.getAccessToken()).toBe('demo_t');
    expect(listener).toHaveBeenCalled();
  });

  it('traduce los errores del backend a AuthError', async () => {
    const service = new DemoAuthService('/api', memoryStorage(), fakeBackend());
    await expect(service.signIn({ email: 'ana@correo.com', password: 'mala' })).rejects.toMatchObject({ code: 'invalid_credentials' });
    await expect(service.verifyEmail('123456')).rejects.toBeInstanceOf(AuthError);
  });

  it('recupera contraseña, entra con Google y cierra sesión', async () => {
    const storage = memoryStorage();
    const service = new DemoAuthService('/api', storage, fakeBackend());
    await service.requestPasswordReset('ana@correo.com');
    expect(service.getSnapshot().notice).toContain('654321');
    await service.resetPassword({ code: '654321', newPassword: 'nueva1234' });
    expect(service.getSnapshot().isSignedIn).toBe(true);
    await service.signOut();
    expect(service.getSnapshot().isSignedIn).toBe(false);
    await service.signInWithOAuth('google');
    expect(service.getSnapshot().user?.id).toBe('user_g');
  });

  it('restaura la sesión guardada al recargar la página', async () => {
    const storage = memoryStorage();
    const first = new DemoAuthService('/api', storage, fakeBackend());
    await first.signIn({ email: 'ana@correo.com', password: 'clave1234' });
    const reloaded = new DemoAuthService('/api', storage, fakeBackend());
    expect(reloaded.getSnapshot().isSignedIn).toBe(true);
    expect(await reloaded.getAccessToken()).toBe('demo_t');
  });
});
