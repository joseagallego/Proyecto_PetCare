# 🐾 PetCare · Entrega Final (7 historias de usuario)

Aplicación PetCare (React 19 + TypeScript + Vite + Clerk) **con backend simulado dentro del mismo repositorio** (Node.js, sin dependencias externas). Implementa las siete historias de usuario del prototipo de la Actividad 4 con la misma interfaz del prototipo (paleta, tipografía Poppins, marco móvil y pantallas de Figma).

| HU | Módulo | Pantalla | Endpoint del backend simulado |
|---|---|---|---|
| HU 01 | Registro e inicio de sesión (Clerk: correo + Google) | `/login`, `/registro`, `/registro/verificar`, `/recuperar` | `/api/auth/*` (modo demo) |
| HU 02 | Registro de mascota (nombre, especie, edad, raza, historia) | `/mascota` | `GET/POST /api/mascotas` |
| HU 03 | Veterinarias con filtro de distancia, horario y precio + mapa | `/` (Home) | `GET /api/veterinarias?distanciaMax=&abiertoAhora=&abierto24h=&finDeSemana=&precio=` |
| HU 04 | Transportadores y solicitud del servicio | `/transporte` | `GET /api/transportadores`, `POST /api/transporte/solicitudes` |
| HU 05 | Alimentos ordenados de mayor a menor precio + carrito | `/alimento` | `GET /api/alimentos?orden=desc&tipo=` |
| HU 06 | Calendario de recordatorios (fecha, hora, lugar, descripción) | `/calendario` | `GET/POST/DELETE /api/recordatorios` |
| HU 07 | Navegación: saludo, foto, "Salir" arriba y botón Home abajo | Todas las internas | — |

## ▶️ Ejecutar (el "ejecutable")

Requisito único: **Node.js 22 LTS** (https://nodejs.org).

| Sistema | Cómo |
|---|---|
| Windows | Doble clic en **`Iniciar-PetCare.bat`** |
| macOS / Linux | `./iniciar-petcare.sh` |
| Cualquiera (terminal) | `npm install` y luego `npm start` |

Se abre **http://localhost:4173** con la app y el backend simulado. La primera vez instala dependencias y compila (1 a 2 minutos). Para detener: `Ctrl + C` en la ventana negra.

### Modos de autenticación
- **Demo (por defecto, sin `.env`)**: el backend simulado reemplaza a Clerk. Como no envía correos, el código de verificación aparece en un recuadro azul en pantalla (y en la consola del servidor). "Continuar con Google" entra con una cuenta de demostración. Ideal para que el docente evalúe sin crear cuentas.
- **Clerk (producción)**: copia `.env.example` como `.env` y pega tu `VITE_CLERK_PUBLISHABLE_KEY`. Correo, Google y recuperación pasan por Clerk real; los datos (mascotas, recordatorios, solicitudes) se siguen guardando en el backend simulado usando el JWT de Clerk.

## 🧪 Comandos

```bash
npm run dev          # desarrollo: Vite (5173) + backend simulado (3001) con recarga en caliente
npm start            # "ejecutable": compila si hace falta y sirve todo en 4173
npm test             # 153 pruebas del frontend (Vitest) + 20 del backend (node --test)
npm run test:api     # solo el backend simulado
npm run typecheck    # TypeScript estricto (app) + verificación del backend
npm run reset-data   # borra los datos de demostración (server/data/db.json)
```

## 🏗️ Arquitectura

```
EntregaFinalPetCare/
├── Iniciar-PetCare.bat / iniciar-petcare.sh   lanzadores (ejecutable)
├── scripts/            dev.mjs (Vite + API), start.mjs (build + servidor)
├── server/             BACKEND SIMULADO (Node, POO, sin dependencias)
│   ├── app.mjs         raíz de composición (inyección de dependencias)
│   ├── core/           Router, HttpError, JsonDatabase (persistencia JSON atómica), StaticFiles
│   ├── auth/           PasswordHasher (scrypt), IdentityResolver → DemoSessionResolver | ClerkJwtResolver
│   ├── modules/        AuthModule, CatalogModule, OwnedResourceModule → Pets | Reminders | TransportRequests
│   ├── data/seed.json  catálogo inicial (veterinarias, alimentos, transportadores)
│   └── tests/          20 pruebas de la API
├── src/                FRONTEND
│   ├── types/          entidades y contratos (IAuthService, IRepository, ICatalogApi, Pet, AuthUser…)
│   ├── services/       ClerkAuthService | DemoAuthService, HttpRepository | LocalStorageRepository,
│   │                   HttpCatalogApi | LocalCatalogApi, ServiceRegistry (fábrica), ApiClient
│   ├── providers/      ClerkSessionProvider | DemoSessionProvider, ServicesProvider
│   ├── hooks/          useAuth, useCatalog, usePets, useReminders, useTransport, useOwnedCollection…
│   ├── components/     pantallas y piezas del prototipo (+ *.test.tsx)
│   └── styles/         global.css (UI Kit del prototipo), tokens.ts, assets.ts (rutas de imágenes)
└── public/img/         imágenes del prototipo (ver docs/GUIA-IMAGENES.md)
```

**Decisiones POO clave**
- *Puertos y adaptadores*: la UI depende de `IAuthService`, `IRepository<T>` e `ICatalogApi`; Clerk/demo y HTTP/local son implementaciones intercambiables (polimorfismo, LSP, DIP).
- *Todo el dominio, los servicios y el backend son clases* (43 clases, 3 interfaces): ver [docs/EVIDENCIA-POO.md](docs/EVIDENCIA-POO.md). Los componentes React son solo vista y delegan la lógica en esas clases.
- *Template Method* en el backend: `OwnedResourceModule` define listar/crear/eliminar y cada subclase solo su validación y orden.
- *Seguridad*: contraseñas con scrypt + sal, comparación en tiempo constante, bloqueo tras 5 intentos, el `ownerId` sale siempre del token (nunca del cuerpo), lista blanca de campos y límite de tamaño de petición.
- *Backend simulado ≠ producción*: con Clerk, el servidor simulado solo decodifica el JWT (`sub`, `exp`). El backend FastAPI real debe verificar la firma RS256 con el JWKS de Clerk.

## 🎨 Fidelidad al prototipo y manual de marca
Se conserva el UI Kit del prototipo (`styles/global.css`): amarillo `#FFC107`, naranja de cabeceras `#EE9B54`, crema de inputs `#F3DF9B`, azul petróleo `#2E7D8B` en títulos y Poppins. Las imágenes van en `public/img/` con los mismos nombres del prototipo (`docs/GUIA-IMAGENES.md`). Únicos agregados frente a Figma, exigidos por los criterios de aceptación: botón "Continuar con Google" (HU 01), paso de código de verificación (seguridad), campo "Lugar" en recordatorios (HU 06) y botón "Solicitar" en transporte (HU 04).

Más detalle: [docs/EVIDENCIA-POO.md](docs/EVIDENCIA-POO.md) · [docs/GUIA-COMANDOS.md](docs/GUIA-COMANDOS.md) · [docs/TRAZABILIDAD-HU.md](docs/TRAZABILIDAD-HU.md) · [docs/GUIA-PRUEBAS.md](docs/GUIA-PRUEBAS.md)
