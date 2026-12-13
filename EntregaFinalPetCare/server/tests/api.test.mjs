// Pruebas del backend simulado con el runner nativo de Node (node --test).
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { PetCareApp } from '../app.mjs';

let server;
let base;

before(async () => {
  ({ server } = new PetCareApp({ dataFile: null }));
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());

/** Llama a la API y devuelve { status, body }. */
async function api(method, path, { body, token } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${base}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, body: res.status === 204 ? null : await res.json() };
}

/** Registra y verifica un usuario de prueba; devuelve su token. */
async function newUser(email = `ana${Math.random().toString(16).slice(2)}@correo.com`) {
  const reg = await api('POST', '/auth/registro', { body: { firstName: 'Ana', lastName: 'Gómez', email, phone: '3001234567', password: 'clave1234' } });
  const ver = await api('POST', '/auth/verificar', { body: { email, code: reg.body.codigoDemo } });
  return { token: ver.body.token, email };
}

describe('Salud y errores generales', () => {
  it('responde la sonda de salud', async () => {
    const { status, body } = await api('GET', '/salud');
    assert.equal(status, 200);
    assert.equal(body.estado, 'ok');
  });

  it('ruta inexistente → 404 JSON', async () => {
    const { status, body } = await api('GET', '/no-existe');
    assert.equal(status, 404);
    assert.equal(body.code, 'not_found');
  });

  it('JSON inválido → 400', async () => {
    const res = await fetch(`${base}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{malo' });
    assert.equal(res.status, 400);
  });
});

describe('HU 01 · Autenticación (modo demostración)', () => {
  it('registro → verificación por código → sesión', async () => {
    const email = 'jose@correo.com';
    const reg = await api('POST', '/auth/registro', { body: { firstName: 'Jose', lastName: 'Gallego', email, phone: '+57 300 123 4567', password: 'clave1234' } });
    assert.equal(reg.status, 201);
    assert.match(reg.body.codigoDemo, /^\d{6}$/);
    const bad = await api('POST', '/auth/verificar', { body: { email, code: '000000' === reg.body.codigoDemo ? '111111' : '000000' } });
    assert.equal(bad.body.code, 'invalid_code');
    const ok = await api('POST', '/auth/verificar', { body: { email, code: reg.body.codigoDemo } });
    assert.equal(ok.status, 200);
    assert.ok(ok.body.token.startsWith('demo_'));
    assert.equal(ok.body.usuario.firstName, 'Jose');
    assert.equal(ok.body.usuario.passwordHash, undefined, 'nunca expone el hash');
    const me = await api('GET', '/auth/me', { token: ok.body.token });
    assert.equal(me.body.email, email);
  });

  it('correo duplicado → 409 email_taken', async () => {
    const { email } = await newUser();
    const dup = await api('POST', '/auth/registro', { body: { firstName: 'X', email, phone: '3001234567', password: 'clave1234' } });
    assert.equal(dup.status, 409);
    assert.equal(dup.body.code, 'email_taken');
  });

  it('contraseña débil → weak_password', async () => {
    const res = await api('POST', '/auth/registro', { body: { firstName: 'X', email: 'x@y.co', phone: '3001234567', password: 'corta' } });
    assert.equal(res.body.code, 'weak_password');
  });

  it('login correcto, incorrecto y cuenta inexistente', async () => {
    const { email } = await newUser();
    assert.equal((await api('POST', '/auth/login', { body: { email, password: 'clave1234' } })).status, 200);
    assert.equal((await api('POST', '/auth/login', { body: { email, password: 'otra12345' } })).body.code, 'invalid_credentials');
    assert.equal((await api('POST', '/auth/login', { body: { email: 'nadie@x.co', password: 'clave1234' } })).body.code, 'account_not_found');
  });

  it('bloquea tras 5 intentos fallidos', async () => {
    const { email } = await newUser();
    for (let i = 0; i < 5; i++) await api('POST', '/auth/login', { body: { email, password: 'mala12345' } });
    const locked = await api('POST', '/auth/login', { body: { email, password: 'clave1234' } });
    assert.equal(locked.status, 429);
  });

  it('recuperar contraseña con código y entrar con la nueva', async () => {
    const { email } = await newUser();
    const req = await api('POST', '/auth/recuperar', { body: { email } });
    const reset = await api('POST', '/auth/restablecer', { body: { email, code: req.body.codigoDemo, newPassword: 'nueva1234' } });
    assert.equal(reset.status, 200);
    assert.equal((await api('POST', '/auth/login', { body: { email, password: 'nueva1234' } })).status, 200);
  });

  it('Google demo crea la cuenta una sola vez', async () => {
    const a = await api('POST', '/auth/google');
    const b = await api('POST', '/auth/google');
    assert.equal(a.body.usuario.id, b.body.usuario.id);
  });

  it('logout invalida el token', async () => {
    const { token } = await newUser();
    assert.equal((await api('POST', '/auth/logout', { token })).status, 204);
    assert.equal((await api('GET', '/auth/me', { token })).status, 401);
  });

  it('acepta un JWT de Clerk (sub) y rechaza uno expirado', async () => {
    const jwt = (payload) => `e30.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.firma`;
    const ok = await api('GET', '/mascotas', { token: jwt({ sub: 'user_clerk_1', exp: Date.now() / 1000 + 60 }) });
    assert.equal(ok.status, 200);
    const expired = await api('GET', '/mascotas', { token: jwt({ sub: 'user_clerk_1', exp: 1 }) });
    assert.equal(expired.status, 401);
  });
});

describe('HU 02 · Mascotas', () => {
  it('exige sesión', async () => {
    assert.equal((await api('GET', '/mascotas')).status, 401);
  });

  it('registra, valida y aísla por propietario', async () => {
    const a = await newUser();
    const b = await newUser();
    const created = await api('POST', '/mascotas', { token: a.token, body: { name: 'Bruno', species: 'Perro', age: '4', breed: 'Labrador', clinicalHistory: 'Vacunas al día', ownerId: 'hacker' } });
    assert.equal(created.status, 201);
    assert.notEqual(created.body.ownerId, 'hacker', 'el ownerId sale del token');
    assert.equal((await api('GET', '/mascotas', { token: a.token })).body.length, 1);
    assert.equal((await api('GET', '/mascotas', { token: b.token })).body.length, 0);
    const invalid = await api('POST', '/mascotas', { token: a.token, body: { name: '', species: 'Perro', age: '99', breed: 'x' } });
    assert.equal(invalid.status, 400);
    assert.equal((await api('DELETE', `/mascotas/${created.body.id}`, { token: b.token })).status, 404);
    assert.equal((await api('DELETE', `/mascotas/${created.body.id}`, { token: a.token })).status, 204);
  });
});

describe('HU 03 · Veterinarias con filtros', () => {
  it('filtra por distancia y ordena por cercanía', async () => {
    const { body } = await api('GET', '/veterinarias?distanciaMax=6');
    assert.ok(body.length > 0);
    assert.ok(body.every((v) => v.distanceKm <= 6));
    assert.deepEqual(body.map((v) => v.distanceKm), [...body.map((v) => v.distanceKm)].sort((x, y) => x - y));
  });

  it('filtra por horario (abierto ahora a una hora dada) y 24 h', async () => {
    const night = await api('GET', '/veterinarias?abiertoAhora=true&hora=23:00&dia=2');
    assert.ok(night.body.every((v) => v.open24h));
    const h24 = await api('GET', '/veterinarias?abierto24h=true');
    assert.ok(h24.body.every((v) => v.open24h));
  });

  it('filtra por rango de precio y valida parámetros', async () => {
    const premium = await api('GET', '/veterinarias?precio=premium');
    assert.ok(premium.body.every((v) => v.consultPrice >= 60000));
    assert.equal((await api('GET', '/veterinarias?precio=caro')).status, 400);
    assert.equal((await api('GET', '/veterinarias?hora=9am&abiertoAhora=true')).status, 400);
  });
});

describe('HU 04 · Transporte', () => {
  it('lista transportadores y registra una solicitud', async () => {
    const { token } = await newUser();
    const options = await api('GET', '/transportadores');
    assert.ok(options.body.length >= 2);
    const req = await api('POST', '/transporte/solicitudes', { token, body: { optionId: options.body[0].id } });
    assert.equal(req.status, 201);
    assert.equal(req.body.status, 'solicitado');
    assert.equal((await api('POST', '/transporte/solicitudes', { token, body: { optionId: 'no-existe' } })).status, 404);
  });
});

describe('HU 05 · Alimentos ordenados por precio', () => {
  it('por defecto de mayor a menor; admite asc y tipo', async () => {
    const desc = (await api('GET', '/alimentos')).body.map((f) => f.price);
    assert.deepEqual(desc, [...desc].sort((a, b) => b - a));
    const cats = (await api('GET', '/alimentos?orden=asc&tipo=gato')).body;
    assert.ok(cats.every((f) => f.petType === 'gato'));
    assert.ok(cats[0].price <= cats.at(-1).price);
  });
});

describe('HU 06 · Recordatorios', () => {
  it('guarda con lugar y los devuelve en orden cronológico', async () => {
    const { token } = await newUser();
    await api('POST', '/recordatorios', { token, body: { date: '2027-01-10', time: '15:00', title: 'Baño', place: 'Peluquería' } });
    await api('POST', '/recordatorios', { token, body: { date: '2027-01-10', time: '08:00', title: 'Vacuna', place: 'Veterinaria Perritos' } });
    const list = (await api('GET', '/recordatorios', { token })).body;
    assert.deepEqual(list.map((r) => r.title), ['Vacuna', 'Baño']);
    assert.equal(list[0].place, 'Veterinaria Perritos');
    assert.equal((await api('POST', '/recordatorios', { token, body: { date: 'mañana', time: '08:00', title: 'x' } })).status, 400);
  });
});
