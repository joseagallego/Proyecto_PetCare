# Guía de pruebas de PetCare

> **Entrega final:** `npm test` ejecuta 153 pruebas del frontend (53 archivos) y 20 del backend simulado (`server/tests/api.test.mjs`, con `node --test`). Las cifras de las tablas de abajo corresponden al módulo 1 y se conservan como histórico.

Pruebas **unitarias, de componentes, de integración y E2E** con:

| Herramienta | Qué hace en el proyecto |
|---|---|
| **Vite** | Compila TS/JSX y resuelve imports. Vitest reutiliza su configuración (`vite.config.ts`), así que el código se prueba igual que se ejecuta. |
| **Vitest** | El *test runner*: busca los `*.test.ts(x)`, los ejecuta y da `describe`, `it`, `expect`, `vi` (mocks), modo *watch* y cobertura. |
| **jsdom** | Un navegador simulado en Node (`document`, `window`, `localStorage`, eventos). Permite renderizar React sin abrir Chrome. |
| **@testing-library/react** | *Dibuja* componentes (`render`) y los consulta como lo haría un usuario (`screen.getByRole`, `getByLabelText`…). |
| **@testing-library/user-event** | Simula interacciones reales: escribir, hacer clic, tabular (`user.type`, `user.click`). Dispara todos los eventos intermedios como un navegador. |
| **@testing-library/jest-dom** | Matchers del DOM para `expect`: `toBeInTheDocument`, `toHaveAttribute`, `toHaveAccessibleDescription`, `toBeDisabled`… |

Requisito: **Node 22+** (`nvm use 22`). Con Node 20, Vitest falla con `Cannot read properties of undefined (reading 'bind')`.

---

## 1. Configuración (ya incluida en el repo)

**`vite.config.ts`**, bloque `test`:

```ts
test: {
  globals: true,                         // describe/it/expect/vi sin importarlos
  environment: 'jsdom',                  // DOM simulado
  setupFiles: ['./src/test/setup.ts'],   // se ejecuta antes de cada archivo de prueba
  css: true,
  coverage: { include: ['src/**/*.{ts,tsx}'], exclude: ['src/main.tsx', 'src/test/**'] },
},
```

**`src/test/setup.ts`**:

```ts
import '@testing-library/jest-dom/vitest'; // registra los matchers de jest-dom en expect
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup()); // desmonta lo renderizado entre pruebas
```

**Scripts (`package.json`)**:

| Comando | Qué ejecuta | Archivos |
|---|---|---|
| `npm test` | Todo | 50 archivos · 127 pruebas |
| `npm run test:unit` | Unitarias (dominio, servicios, hooks) | `src/types`, `src/services`, `src/hooks` · 56 pruebas |
| `npm run test:components` | Componentes | `src/components` · 66 pruebas |
| `npm run test:integration` | Integración (App + rutas + hooks) | `src/test/App.flow.test.tsx` · 4 pruebas |
| `npm run test:e2e` | E2E del recorrido completo | `src/test/Journey.e2e.test.tsx` · 1 prueba |
| `npm run test:watch` | Modo observación: re-ejecuta al guardar | — |
| `npm run coverage` | Informe de cobertura (`coverage/index.html`) | ~92 % de líneas |

Para ejecutar un solo archivo o una sola prueba:

```bash
npx vitest run src/components/TextField.test.tsx
npx vitest run -t "ver y ocultar la contraseña"
```

---

## 2. La pirámide de pruebas en PetCare

```
          ▲  E2E (1)            Recorrido completo del usuario
         ▲▲▲ Integración (4)    App + rutas + hooks + componentes
       ▲▲▲▲▲ Componentes (66)   Un componente renderizado + interacción
    ▲▲▲▲▲▲▲▲ Unitarias (56)     Clases POO y servicios, sin DOM
```

Muchas pruebas rápidas abajo y pocas pruebas lentas arriba. Cada nivel responde una pregunta distinta:

| Nivel | Pregunta | Qué se sustituye (mock) |
|---|---|---|
| Unitaria | ¿La regla de negocio es correcta? | Todo lo externo (Clerk, storage) |
| Componente | ¿El componente se ve y responde bien? | Las props/callbacks (`vi.fn()`) |
| Integración | ¿Las piezas se comunican bien? | Solo el servicio de autenticación |
| E2E | ¿El usuario logra su objetivo de principio a fin? | Solo la frontera externa (Clerk) |

---

## 3. Pruebas unitarias (Vitest)

Prueban **clases y funciones aisladas**, sin DOM. Gracias a la POO (inyección de dependencias), se pasa un doble en lugar de Clerk o de `localStorage`.

**Ejemplo real — `src/types/AuthUser.test.ts`** (entidad de dominio):

```ts
import { AuthUser } from './AuthUser';

describe('AuthUser', () => {
  it('calcula nombre visible e iniciales', () => {
    const user = new AuthUser({ id: '1', email: 'ana@correo.com', firstName: 'Ana', lastName: 'Gómez' });
    expect(user.displayName).toBe('Ana Gómez');
    expect(user.initials).toBe('AG');
  });
});
```

**Ejemplo real — `src/services/ClerkAuthService.test.ts`** (servicio con dependencia inyectada):

```ts
const clerk = { loaded: true, client: { signIn, signUp }, setActive: vi.fn(), /* … */ };
const service = new ClerkAuthService(clerk as unknown as ClerkPort, { ssoCallbackUrl: '/sso-callback', afterAuthUrl: '/' });

it('verifica el correo y activa la sesión', async () => {
  await service.verifyEmail(' 123456 ');
  expect(signUp.attemptEmailAddressVerification).toHaveBeenCalledWith({ code: '123456' });
  expect(clerk.setActive).toHaveBeenCalledWith({ session: 'sess_3' });
});
```

**Plantilla:**

```ts
describe('MiClase', () => {
  it('describe el comportamiento esperado', () => {
    // Arrange: preparar datos y dobles
    const dependencia = { metodo: vi.fn().mockReturnValue(42) };
    const sut = new MiClase(dependencia);
    // Act: ejecutar
    const resultado = sut.hacerAlgo();
    // Assert: verificar
    expect(resultado).toBe(42);
    expect(dependencia.metodo).toHaveBeenCalledTimes(1);
  });
});
```

Herramientas de Vitest más usadas: `vi.fn()` (función espía), `mockResolvedValue` / `mockRejectedValue` (promesas), `vi.mock('modulo')` (sustituir un import), `toEqual` / `toMatchObject` / `rejects.toThrow`.

---

## 4. Pruebas de componentes (Testing Library + user-event + jest-dom, sobre jsdom)

Se **dibuja** un componente con `render`, se **interactúa** con `userEvent` y se **verifica el DOM** con jest-dom. Cada componente tiene su prueba al lado (`Componente.tsx` + `Componente.test.tsx`).

**Ejemplo real — `src/components/TextField.test.tsx`** (botón del ojo):

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextField } from './TextField';

it('permite ver y ocultar la contraseña con el botón del ojo', async () => {
  const user = userEvent.setup();
  render(<TextField label="Contraseña" type="password" />);
  const input = screen.getByLabelText('Contraseña');
  expect(input).toHaveAttribute('type', 'password');          // jest-dom

  await user.click(screen.getByRole('button', { name: 'Mostrar contraseña' }));
  expect(input).toHaveAttribute('type', 'text');
});
```

**Ejemplo real — `src/components/RegisterForm.test.tsx`** (formulario + callback):

```tsx
const onSubmit = vi.fn().mockResolvedValue(undefined);
render(<MemoryRouter><RegisterForm onSubmit={onSubmit} loginHref="/login" /></MemoryRouter>);

await userEvent.type(screen.getByLabelText('Nombre completo'), 'Ana María Gómez');
// … resto de campos
await userEvent.click(screen.getByRole('button', { name: 'Registrarse' }));

expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ firstName: 'Ana', lastName: 'María Gómez' }));
```

Si el componente usa `Link` o `NavLink`, envuélvelo en `<MemoryRouter>`.

### Cómo buscar elementos (orden de preferencia de Testing Library)

1. `getByRole('button', { name: 'Registrarse' })`: como lo percibe un lector de pantalla. **Preferida.**
2. `getByLabelText('Correo electrónico')`: campos de formulario.
3. `getByPlaceholderText`, `getByText`: textos visibles.
4. `getByTestId`: último recurso.

| Variante | Si no existe | Úsala para |
|---|---|---|
| `getBy…` | Lanza error | Elementos que deben estar ya |
| `queryBy…` | Devuelve `null` | Verificar que **no** está: `expect(screen.queryByRole('radio')).not.toBeInTheDocument()` |
| `findBy…` | Espera (async) | Elementos que aparecen después de una promesa o navegación |

### Matchers de jest-dom más útiles

`toBeInTheDocument`, `toBeVisible`, `toBeDisabled`, `toHaveAttribute`, `toHaveClass`, `toHaveValue`, `toHaveTextContent`, `toHaveAccessibleDescription` (mensajes de error de un campo), `toBeChecked`.

---

## 5. Pruebas de integración

Montan la **App real** (rutas, guardas, hooks y componentes juntos) y solo sustituyen el servicio de autenticación, para verificar que las piezas se comunican bien.

**Ejemplo real — `src/test/App.flow.test.tsx`:**

```tsx
vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ ...session, service }) }));

it('redirige al login cuando se intenta entrar al home sin sesión', () => {
  render(<MemoryRouter initialEntries={['/']}><App /></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'Bienvenido a tu app de mascotas' })).toBeInTheDocument();
});
```

Casos cubiertos: ruta protegida que redirige al login, login que llega al Home, navegación por pestañas hasta Alimento y registro que lleva a "Verifica tu correo".

---

## 6. Prueba E2E (extremo a extremo)

**Ejemplo real — `src/test/Journey.e2e.test.tsx`.** Un usuario recorre la app completa sin atajos:

1. Login → enlace "Regístrate" → llena el registro.
2. Verifica el correo con el código.
3. Registra su mascota "Bruno". **Se comprueba que quedó guardada en `localStorage`.**
4. Ve "Registro exitoso" → Home (Veterinarias).
5. Entra a Alimento y añade "Premium Dog" → el carrito muestra 1 producto.
6. Pulsa "Salir" → vuelve al Login.

Todo es real (rutas, hooks, servicios POO, `localStorage` de jsdom) salvo **Clerk**, que se reemplaza por una sesión falsa *reactiva* (`useSyncExternalStore`). Así, cuando el usuario verifica el correo, la app re-renderiza igual que con Clerk de verdad.

> **Alcance honesto:** con las herramientas de esta guía, la E2E corre en **jsdom**, no en un navegador real. Verifica el flujo completo de la aplicación, pero no el CSS real, la red ni Clerk en la nube. Para un E2E en navegador real se añadiría Playwright o el *Browser Mode* de Vitest. Eso queda fuera de este alcance y se documenta como mejora futura. Además, las pruebas de usabilidad con usuarios cubren la experiencia real en el navegador.

---

## 7. Buenas prácticas aplicadas

- **Probar comportamiento, no implementación:** se busca por rol o etiqueta, nunca por clases CSS ni estado interno.
- **`userEvent.setup()` en lugar de `fireEvent`:** simula al usuario de verdad (foco, teclado, clic).
- **`await` en toda interacción** y `findBy…` para lo que aparece después de una promesa.
- **Mockear solo la frontera externa** (Clerk). Lo propio se prueba real.
- **Arrange / Act / Assert** y nombres de prueba en español que describen el comportamiento.
- **Pruebas independientes:** `cleanup()` tras cada prueba y `localStorage.clear()` en `beforeEach`.
- **Accesibilidad gratis:** si `getByRole`/`getByLabelText` no encuentra un elemento, normalmente también falta su etiqueta accesible.

## 8. Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| `Cannot read properties of undefined (reading 'bind')` (undici) | Node 20 | `nvm use 22`, borrar `node_modules` y `npm install` |
| `Found multiple elements with the text…` | Dos elementos con la misma etiqueta | Usa `getAllBy…` o `within(contenedor)` |
| `Unable to find role…` justo tras un clic | El elemento aparece de forma asíncrona | `await screen.findByRole(…)` |
| `useNavigate() may be used only in the context of a <Router>` | Falta el router | Envolver en `<MemoryRouter>` |
| `toBeInTheDocument is not a function` | jest-dom no cargado | Revisar `setupFiles` y `src/test/setup.ts` |

## 9. Evidencia para la entrega

```bash
npm test               # captura: 50 archivos, 127 pruebas en verde
npm run test:e2e       # captura del recorrido E2E
npm run coverage       # captura de la tabla y de coverage/index.html (~92 % de líneas)
```
