import { ApiClient } from './ApiClient';

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('ApiClient', () => {
  it('adjunta el JWT de Clerk como Bearer', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(200, { ok: true }));
    const api = new ApiClient('http://api/v1/', { getAccessToken: async () => 'jwt' }, fetchMock);
    await expect(api.get('/me')).resolves.toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://api/v1/me');
    expect((init.headers as Headers).get('Authorization')).toBe('Bearer jwt');
  });

  it('serializa el cuerpo y omite Authorization sin token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(201, { id: 1 }));
    const api = new ApiClient('http://api', { getAccessToken: async () => null }, fetchMock);
    await api.post('pets', { name: 'Toby' });
    const init = fetchMock.mock.calls[0][1];
    expect(init.body).toBe('{"name":"Toby"}');
    expect((init.headers as Headers).has('Authorization')).toBe(false);
  });

  it('lanza ApiError con el detail de FastAPI', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(403, { detail: 'Rol insuficiente' }));
    const api = new ApiClient('http://api', { getAccessToken: async () => 'jwt' }, fetchMock);
    await expect(api.delete('x')).rejects.toMatchObject({ status: 403, message: 'Rol insuficiente' });
  });
});
