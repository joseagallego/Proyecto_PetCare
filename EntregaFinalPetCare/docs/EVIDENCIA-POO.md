# Evidencia del paradigma orientado a objetos (POO)

Auditoría del código de `EntregaFinalPetCare` (43 clases, 3 interfaces de dominio). Sirve como insumo para la sección "Arquitectura y descripción de las clases" del manual técnico.

## 1. Los cuatro pilares en el código

| Pilar | Dónde se aplica | Evidencia |
|---|---|---|
| **Encapsulamiento** | 25 archivos con campos privados `#` (JS/TS nativo, no solo `private` de compilación) | `ShoppingCart` (`#items`), `Money`, `RequestBody` (`#fields` congelado), `JsonDatabase`, `PasswordHasher`, `DemoAuthService`, `PetCareApp` |
| **Abstracción** | Interfaces (puertos) que ocultan el "cómo" | `IAuthService`, `IRepository<T>`, `ICatalogApi`; clase base `IdentityResolver`; método abstracto `OwnedResourceModule.validate()` |
| **Herencia** | Jerarquías con comportamiento común en la clase base | `OwnedResourceModule` → `PetsModule`, `RemindersModule`, `TransportRequestsModule`; `IdentityResolver` → `DemoSessionResolver`, `ClerkJwtResolver`, `CompositeIdentityResolver`; `Error` → `HttpError`, `ApiError`, `AuthError`, `PetValidationError` |
| **Polimorfismo** | Implementaciones intercambiables detrás de la misma interfaz | `ClerkAuthService` / `DemoAuthService` (`IAuthService`); `HttpRepository` / `LocalStorageRepository` (`IRepository<T>`); `HttpCatalogApi` / `LocalCatalogApi` (`ICatalogApi`); `validate()` y `sort()` redefinidos en cada módulo |

## 2. Principios SOLID

| Principio | Aplicación |
|---|---|
| **S** Responsabilidad única | `RequestBody` solo lee/valida el cuerpo; `JsonResponse` solo escribe respuestas; `PasswordHasher` solo hashea; `Router` solo enruta; `MonthCalendar` solo calcula el calendario. |
| **O** Abierto/cerrado | Un nuevo recurso del usuario (p. ej. vacunas) es una subclase de `OwnedResourceModule`, sin modificar la base. Un nuevo proveedor de identidad es otro `IdentityResolver` añadido al compuesto. |
| **L** Sustitución de Liskov | Cualquier `IRepository<T>` funciona en `PetService`; las pruebas usan `LocalStorageRepository` en memoria y la app usa `HttpRepository`. |
| **I** Segregación de interfaces | Tres interfaces pequeñas (auth, repositorio, catálogo) en lugar de un "servicio global". |
| **D** Inversión de dependencias | Los servicios reciben sus dependencias por constructor (`PetService(repository, ids)`); las raíces de composición son `ServiceRegistry` (frontend) y `PetCareApp` (backend). |

## 3. Patrones de diseño

- **Puertos y adaptadores**: `IAuthService`, `IRepository<T>`, `ICatalogApi`.
- **Template Method**: `OwnedResourceModule` (listar/crear/eliminar fijos; `validate()` y `sort()` variables).
- **Composite / cadena de responsabilidad**: `CompositeIdentityResolver` prueba sesión demo y luego JWT de Clerk.
- **Fábrica abstracta**: `ServiceRegistry.http()` / `ServiceRegistry.local()`.
- **Objeto valor**: `Money`, `PersonName`, `JsonResponse`, `RequestBody`.
- **Fábrica estática**: `RequestBody.read(req)`, `HttpError.badRequest()`, `JsonResponse.notFound()`.

## 4. Ajustes hechos tras la auditoría

La revisión encontró funciones sueltas que no seguían el paradigma; se convirtieron en clases:

| Antes (procedural) | Después (POO) |
|---|---|
| `server/core/http.mjs`: `readJson`, `requireText`, `optionalText` | Clase `RequestBody` (fábrica `read()`, campos privados inmutables, métodos de validación) |
| `server/core/http.mjs`: `sendJson` | Clase `JsonResponse` (estado + cuerpo, `writeTo(res)`) |
| `server/app.mjs`: `createApp()` | Clase `PetCareApp` (raíz de composición con dependencias privadas y despacho `#dispatch`) |
| `LocalStorageRepository.ts`: `createId()` | Clase `IdGenerator` inyectable en `PetService`, `ReminderService` y `TransportService` (prueba con subclase `SequentialIds`) |

## 5. Lo que no es POO y por qué

- **Componentes y hooks de React** (`src/components`, `src/hooks`): React 19 recomienda componentes de función; las clases de componente están en desuso. Se usan como **capa de vista delgada**: no contienen reglas de negocio, solo llaman a métodos de las clases de dominio y servicios (`ShoppingCart`, `VeterinarySearch`, `PetService`…). Es la separación Modelo / Servicio / Vista exigida.
- **Scripts de arranque** (`scripts/*.mjs`, `.bat`, `.sh`): utilidades de ejecución, no forman parte del dominio.
- **`catalogData.ts` y `seed.json`**: datos de ejemplo, no lógica.

## 6. Verificación

`npm test` → 153 pruebas web + 20 pruebas de API en verde · `npm run typecheck` sin errores · `npm run lint` sin advertencias.
