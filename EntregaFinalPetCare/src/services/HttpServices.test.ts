import { ApiError } from './ApiError';
import { AuthError } from './AuthError';
import { HttpCatalogApi } from './HttpCatalogApi';
import { HttpRepository } from './HttpRepository';
import { ApiClient } from './ApiClient';
import { ServiceRegistry } from './ServiceRegistry';

/** fetch falso que registra las llamadas y responde según la ruta. */
function fakeFetch(routes: Record<string, unknown>, status = 200) {
  const calls: { url: string; init: RequestInit }[] = [];
  const impl = vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const key = `${init.method} ${new URL(url, 'http://x').pathname}`;
    const body = routes[key];
    return new Response(body === undefined ? null : JSON.stringify(body), { status: body === undefined && status === 200 ? 204 : status });
  });
  return { impl: impl as unknown as typeof fetch, calls };
}

const tokens = { getAccessToken: async () => 'tok_123' };

describe('Servicios HTTP (backend simulado)', () => {
  it('HttpRepository usa GET/POST/DELETE sobre el recurso con el token Bearer', async () => {
    const { impl, calls } = fakeFetch({ 'GET /api/mascotas': [{ id: 'p1' }], 'POST /api/mascotas': { id: 'srv-1' } });
    const repo = new HttpRepository<{ id: string }>(new ApiClient('/api', tokens, impl), '/mascotas/');
    expect(await repo.list()).toEqual([{ id: 'p1' }]);
    expect(await repo.save({ id: 'local' })).toEqual({ id: 'srv-1' });
    await repo.remove('p 1');
    expect(calls.map((c) => `${c.init.method} ${c.url}`)).toEqual(['GET /api/mascotas', 'POST /api/mascotas', 'DELETE /api/mascotas/p%201']);
    expect(new Headers(calls[0]!.init.headers).get('Authorization')).toBe('Bearer tok_123');
  });

  it('HttpCatalogApi resuelve las claves de imagen a rutas de assets.ts', async () => {
    const { impl } = fakeFetch({
      'GET /api/veterinarias': [{ id: 'v', image: 'vetPerritos' }],
      'GET /api/alimentos': [{ id: 'f', image: 'https://cdn/x.png' }],
      'GET /api/transportadores': [{ id: 't', amenities: ['Guacal'], driverImage: 'driverAvatar', vehicleImage: 'vanIcon' }],
    });
    const api = new HttpCatalogApi(new ApiClient('/api', tokens, impl));
    expect((await api.getVeterinaries())[0]!.image).toBe('/img/vet-perritos.jpg');
    expect((await api.getFoods())[0]!.image).toBe('https://cdn/x.png');
    expect((await api.getTransportOptions())[0]!.vehicleImage).toBe('/img/van-icon.svg');
  });

  it('ApiClient conserva el código de error del backend y AuthError lo traduce', async () => {
    const impl = vi.fn(async () => new Response(JSON.stringify({ detail: 'x', code: 'invalid_code' }), { status: 400 })) as unknown as typeof fetch;
    const error = await new ApiClient('/api', tokens, impl).post('auth/verificar', {}).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('invalid_code');
    expect(AuthError.from(error).code).toBe('invalid_code');
    expect(AuthError.from(new ApiError(400, 'Ingresa la raza.', undefined, 'validation')).message).toBe('Ingresa la raza.');
  });

  it('ServiceRegistry arma servicios HTTP y locales con el mismo contrato', () => {
    const http = ServiceRegistry.http('/api', tokens);
    const local = ServiceRegistry.local();
    expect(http.catalog).toBeInstanceOf(HttpCatalogApi);
    expect(Object.keys(http).sort()).toEqual(Object.keys(local).sort());
  });
});
