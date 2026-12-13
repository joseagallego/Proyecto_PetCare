<div align="center">

# Manual Técnico de la Aplicación PetCare

## Implementación del prototipo bajo el paradigma de Programación Orientada a Objetos

<br>

Jose Ancizar Gallego Henao

Jhoan Sebastian Garcia Baracaldo

<br>

Facultad de Ingeniería, Corporación Universitaria Iberoamericana

Ingeniería de Software

Docente: Ana Mosquera

Diciembre de 2026

</div>

<div style="page-break-after: always;"></div>

## Tabla de contenido

1. Introducción
2. Desarrollo: proceso de implementación del prototipo
   - 2.1 Justificación técnica del lenguaje orientado a objetos
   - 2.2 Arquitectura de la solución
   - 2.3 Descripción de las clases (atributos, métodos y relaciones)
   - 2.4 Aplicación de los pilares de la POO y de los principios SOLID
   - 2.5 Trazabilidad entre historias de usuario y código
   - 2.6 API REST del backend simulado
   - 2.7 Instalación y ejecución
   - 2.8 Evidencias de ejecución y guía de pruebas paso a paso
   - 2.9 Código fuente (ver Anexo A)
3. Aseguramiento de la calidad
4. Conclusiones
5. Referencias
6. Anexo A. Código fuente completo y comentado

<div style="page-break-after: always;"></div>

## 1. Introducción

En la Actividad 2 se formuló PetCare como una plataforma que centraliza los servicios para el cuidado de mascotas: registro de la mascota, consulta de veterinarias cercanas, compra de alimento, solicitud de transporte y recordatorios de citas. En esa etapa se definieron los requerimientos, el alcance del producto mínimo viable y la autenticación segura con Clerk (Google y correo electrónico). En la Actividad 4 esos requerimientos se tradujeron a siete historias de usuario (HU 01 a HU 07) y a un prototipo navegable con su manual de marca (paleta amarilla #FFC107, naranja #EE9B54, crema #F3DF9B, azul petróleo #2E7D8B y tipografía Poppins).

Este manual documenta el paso siguiente del ciclo de vida: la implementación de ese prototipo como software funcional y verificable. El trabajo se orienta a dos metas. La primera es que el código reproduzca fielmente las pantallas y los criterios de aceptación aprobados. La segunda es que lo haga bajo el paradigma de Programación Orientada a Objetos (POO), con principios SOLID, separación de responsabilidades y manejo explícito de errores, de modo que la calidad quede incorporada en el producto y no dependa de una revisión posterior (Báez Pérez y Suárez Zarabanda, 2013).

El resultado es la carpeta `EntregaFinalPetCare`, que contiene la aplicación web (React 19 con TypeScript), un backend simulado dentro del mismo repositorio (Node.js) que expone una API REST equivalente a la planeada en FastAPI, 173 pruebas automatizadas y un ejecutable que levanta todo con un solo comando. En las secciones siguientes se justifica el lenguaje, se describe la arquitectura y cada clase, se explica cómo probar el sistema con evidencias, se vincula el trabajo con los modelos de calidad RUP, CMMI y manufactura esbelta, y se presenta el código fuente completo y comentado en el Anexo A.

## 2. Desarrollo: proceso de implementación del prototipo

### 2.1 Justificación técnica del lenguaje orientado a objetos

Se seleccionó **TypeScript 5** como lenguaje principal. Es un superconjunto tipado de JavaScript que soporta de forma nativa los mecanismos de la POO que exige la asignatura:

- **Clases y herencia** con `class` y `extends`, incluida la herencia de `Error` para crear excepciones de dominio.
- **Interfaces** (`interface`) para definir contratos (puertos) que varias clases implementan con `implements`, lo que hace posible el polimorfismo.
- **Encapsulamiento real** con campos privados `#campo`, que el motor de JavaScript protege en tiempo de ejecución, y no solo en compilación como `private`.
- **Tipado estático estricto** (`strict: true`), que detecta errores antes de ejecutar y documenta los atributos y parámetros de cada método.

La elección también responde al contexto del proyecto. El prototipo de la Actividad 4 se construyó como aplicación web con React, y React trabaja de forma nativa con TypeScript. Además, la autenticación con Clerk ya estaba resuelta en esa base con el SDK oficial `@clerk/react`. Mantener un solo lenguaje en el frontend y en el backend simulado reduce el costo de cambio de contexto y evita duplicar modelos de datos.

El backend simulado se escribió en JavaScript moderno (módulos `.mjs`) con anotaciones JSDoc verificadas por el compilador de TypeScript (`checkJs`). Así se conserva el tipado y la orientación a objetos sin agregar dependencias externas, y el servidor arranca con Node.js 22 sin instalar nada adicional. Su API replica los recursos definidos para FastAPI en la Actividad 2, por lo que el frontend podrá conectarse al backend definitivo cambiando solo la variable `VITE_API_BASE_URL`.

**Tabla 1**

*Tecnologías utilizadas en la implementación*

| Capa | Tecnología | Versión | Uso |
|---|---|---|---|
| Lenguaje | TypeScript | 5.x | Clases, interfaces y tipado estricto del frontend |
| Interfaz | React + React Router | 19 / 7 | Vista y navegación entre pantallas (HU 07) |
| Autenticación | Clerk (`@clerk/react`) | 6 | Registro e inicio de sesión con Google y correo (HU 01) |
| Construcción | Vite | 8 | Servidor de desarrollo y compilación |
| Backend simulado | Node.js (`node:http`) | 22 LTS | API REST sin dependencias externas |
| Pruebas | Vitest, Testing Library, `node:test` | 5 / 16 | 153 pruebas del frontend y 20 de la API |
| Calidad estática | `tsc` (strict) y oxlint | — | Verificación de tipos y reglas de estilo |

*Nota.* Elaboración propia.

### 2.2 Arquitectura de la solución

La solución sigue una arquitectura por capas con el patrón de **puertos y adaptadores**. Las capas internas (dominio y servicios) no conocen a React, a Clerk ni al protocolo HTTP. Las capas externas dependen de las internas a través de interfaces.

**Figura 1**

*Capas de la aplicación y dirección de las dependencias*

```
┌──────────────────────────────────────────────────────────────────────┐
│  VISTA (React)   src/components, src/App.tsx                         │
│  Pantallas del prototipo. Solo muestran datos y capturan eventos.    │
└───────────────▲──────────────────────────────────────────────────────┘
                │ usa
┌───────────────┴──────────────────────────────────────────────────────┐
│  ADAPTADORES DE VISTA   src/hooks, src/providers                     │
│  Conectan la vista con los servicios (inyección de dependencias).    │
└───────────────▲──────────────────────────────────────────────────────┘
                │ usa
┌───────────────┴──────────────────────────────────────────────────────┐
│  SERVICIOS DE APLICACIÓN   src/services                              │
│  PetService, ReminderService, TransportService, ClerkAuthService,    │
│  DemoAuthService, ServiceRegistry, AuthValidator                     │
└───────────────▲──────────────────────────────────────────────────────┘
                │ usa
┌───────────────┴──────────────────────────────────────────────────────┐
│  DOMINIO   src/types                                                 │
│  Pet, AuthUser, PersonName, Money, VeterinarySearch, FoodCatalog,    │
│  ShoppingCart, MonthCalendar + interfaces IAuthService,              │
│  IRepository<T>, ICatalogApi                                         │
└──────────────────────────────────────────────────────────────────────┘
          ▲ implementan los puertos
┌─────────┴────────────────────────────────────────────────────────────┐
│  INFRAESTRUCTURA   ApiClient, HttpRepository, HttpCatalogApi,        │
│  LocalStorageRepository, LocalCatalogApi, IdGenerator                │
└─────────┬────────────────────────────────────────────────────────────┘
          │ HTTP + token Bearer
┌─────────▼────────────────────────────────────────────────────────────┐
│  BACKEND SIMULADO   server/                                          │
│  PetCareApp → Router → AuthModule, CatalogModule,                    │
│  PetsModule, RemindersModule, TransportRequestsModule → JsonDatabase │
└──────────────────────────────────────────────────────────────────────┘
```

*Nota.* Las flechas indican dependencia: cada capa conoce solo a la de abajo, y la infraestructura implementa las interfaces definidas en el dominio. Elaboración propia.

**Estructura de carpetas**

```
EntregaFinalPetCare/
├── src/
│   ├── types/        Dominio: entidades, objetos valor e interfaces (puertos)
│   ├── services/     Servicios de aplicación e infraestructura (adaptadores)
│   ├── providers/    Contextos de React para sesión y servicios
│   ├── hooks/        Adaptadores entre la vista y los servicios
│   ├── components/   Pantallas y piezas visuales del prototipo
│   ├── styles/       UI Kit del prototipo (global.css, tokens, rutas de imágenes)
│   ├── App.tsx       Rutas y flujo de usuario (HU 01 a HU 07)
│   └── main.tsx      Raíz de composición del frontend
├── server/
│   ├── core/         HttpError, RequestBody, JsonResponse, Router, JsonDatabase, StaticFiles
│   ├── auth/         PasswordHasher, IdentityResolver y subclases
│   ├── modules/      AuthModule, CatalogModule, OwnedResourceModule y subclases
│   ├── data/         seed.json (catálogo del prototipo)
│   ├── app.mjs       PetCareApp (raíz de composición del backend)
│   └── index.mjs     Punto de entrada del servidor
├── scripts/          dev.mjs y start.mjs (lanzadores)
├── Iniciar-PetCare.bat / iniciar-petcare.sh   Ejecutables para Windows y Linux/macOS
└── docs/             Guías de comandos, pruebas, imágenes y evidencia POO
```

**Flujo de una petición.** Cuando el usuario registra una mascota, el componente `PetForm` valida los datos con `Pet.validate()` y llama al hook `usePets`. El hook invoca `PetService.register()`, que crea el registro y lo entrega a `HttpRepository`. Este usa `ApiClient` para enviar `POST /api/mascotas` con el token de sesión. En el servidor, `PetCareApp` pasa la petición al `Router`, que exige sesión, resuelve la identidad con `CompositeIdentityResolver` y ejecuta `PetsModule.create()`. Ese método valida el cuerpo con `RequestBody`, asigna el propietario a partir del token y guarda en `JsonDatabase`.

### 2.3 Descripción de las clases (atributos, métodos y relaciones)

La solución tiene **43 clases y 3 interfaces de dominio**. Las tablas resumen cada una; los atributos marcados con `#` son privados.

**Tabla 2**

*Clases del dominio (`src/types`)*

| Clase | Responsabilidad | Atributos principales | Métodos principales | Relaciones |
|---|---|---|---|---|
| `Pet` | Entidad mascota y sus reglas de validación (HU 02) | `#props` (id, ownerId, name, species, age, breed, clinicalHistory) | `validate()` estático, `id`, `name`, `summary`, `toJSON()` | Usada por `PetService` y `PetForm` |
| `AuthUser` | Usuario autenticado, independiente del proveedor | `#props` (id, email, firstName, lastName, imageUrl) | `displayName`, `initials`, `toJSON()` | Creada por `ClerkUserMapper` y `DemoAuthService` |
| `PersonName` | Objeto valor "Nombre completo" | `firstName`, `lastName` | `parse()` estático, `isEmpty`, `toString()` | Usada por `RegisterForm` y `AuthValidator` |
| `Money` | Formato de precios en COP | `#formatter` estático | `format()` | Usada por tarjetas de alimentos, transporte y veterinarias |
| `VeterinarySearch` | Filtros de distancia, horario y precio (HU 03) | `PREMIUM_THRESHOLD`, `DEFAULT_FILTER` | `filter()`, `isOpenAt()`, `priceLevel()`, `directionsUrl()`, `#toMinutes()` | Usada por `useVeterinarySearch` |
| `FoodCatalog` | Orden de precios y filtro por tipo de mascota (HU 05) | `DEFAULT_FILTER` | `apply()` | Usada por `useFoodCatalog` |
| `ShoppingCart` | Carrito inmutable (HU 05) | `#items` | `add()`, `quantityOf()`, `count`, `total()` | Composición dentro de `useFoodCatalog` |
| `MonthCalendar` | Calendario mensual de recordatorios (HU 06) | `year`, `month` | `fromDate()`, `toIso()`, `cells`, `next()`, `previous()` | Usada por `RemindersView` y `ReminderCalendar` |

*Nota.* Elaboración propia.

**Tabla 3**

*Interfaces (puertos) del dominio*

| Interfaz | Contrato | Implementaciones |
|---|---|---|
| `IAuthService` | `signIn`, `signInWithOAuth`, `signUp`, `verifyEmail`, `requestPasswordReset`, `resetPassword`, `signOut`, `getAccessToken` | `ClerkAuthService`, `DemoAuthService` |
| `IRepository<T>` | `list`, `save`, `remove` | `HttpRepository<T>`, `LocalStorageRepository<T>` |
| `ICatalogApi` | `getVeterinaries`, `getFoods`, `getTransportOptions` | `HttpCatalogApi`, `LocalCatalogApi` |

*Nota.* Elaboración propia.

**Tabla 4**

*Clases de servicios e infraestructura del frontend (`src/services`)*

| Clase | Responsabilidad | Atributos principales | Métodos principales | Relaciones |
|---|---|---|---|---|
| `ClerkAuthService` | Adaptador de Clerk (HU 01) | `#clerk`, `#options` | Métodos de `IAuthService`, `#completeSignUp()`, `#run()` | Implementa `IAuthService`; usa `AuthError` |
| `DemoAuthService` | Autenticación contra el backend simulado; estado observable | `#api`, `#storage`, `#listeners`, `#token`, `#state` | Métodos de `IAuthService`, `subscribe()`, `getSnapshot()`, `#startSession()`, `#update()` | Implementa `IAuthService`; compone `ApiClient` |
| `AuthValidator` | Validación de formularios de acceso | `MIN_PASSWORD_LENGTH`, `CODE_LENGTH`, expresiones regulares privadas | `validateSignIn()`, `validateRegister()`, `validateCode()`, `validatePasswordReset()` | Usada por los formularios de HU 01 |
| `AuthError` | Error de dominio de autenticación | `code`, `field` | `from()` (normaliza errores de Clerk, de la API y de red), `messageFor()` | Hereda de `Error` |
| `ClerkUserMapper` | Traduce el usuario de Clerk a `AuthUser` | — | `toDomain()` | Crea `AuthUser` |
| `PetService` | Registro y consulta de mascotas (HU 02) | `#repository`, `#ids` | `listByOwner()`, `register()` | Depende de `IRepository<PetProps>` e `IdGenerator` |
| `PetValidationError` | Error con los mensajes por campo | `errors` | — | Hereda de `Error` |
| `ReminderService` | Recordatorios ordenados por fecha y hora (HU 06) | `#repository`, `#ids` | `listByOwner()`, `add()`, `remove()` | Depende de `IRepository<Reminder>` |
| `TransportService` | Solicitudes de transporte (HU 04) | `#repository`, `#ids` | `requestedOptionIds()`, `request()` | Depende de `IRepository<TransportRequest>` |
| `ServiceRegistry` | Fábrica de servicios (raíz de composición) | — | `http()`, `local()` | Crea todos los servicios e inyecta sus dependencias |
| `ApiClient` | Cliente HTTP con token Bearer | `#baseUrl`, `#tokens`, `#fetch` | `get()`, `post()`, `put()`, `delete()`, `#request()` | Lanza `ApiError` |
| `ApiError` | Error HTTP normalizado | `status`, `detail`, `code` | — | Hereda de `Error` |
| `HttpRepository<T>` | Persistencia vía API REST | `#api`, `#resource` | `list()`, `save()`, `remove()` | Implementa `IRepository<T>` |
| `LocalStorageRepository<T>` | Persistencia local (pruebas) | `#key`, `#storage` | `list()`, `save()`, `remove()`, `#read()` | Implementa `IRepository<T>` |
| `HttpCatalogApi` | Catálogo vía API REST | `#api` | Métodos de `ICatalogApi`, `#resolveImage()` | Implementa `ICatalogApi` |
| `LocalCatalogApi` | Catálogo embebido | — | Métodos de `ICatalogApi` | Implementa `ICatalogApi` |
| `IdGenerator` | Generación de identificadores únicos | `default` estático | `next()` | Inyectada en los tres servicios |

*Nota.* Elaboración propia.

**Tabla 5**

*Clases del backend simulado (`server/`)*

| Clase | Responsabilidad | Atributos principales | Métodos principales | Relaciones |
|---|---|---|---|---|
| `PetCareApp` | Raíz de composición y despacho de peticiones | `#db`, `#router`, `#identities`, `#staticFiles`, `#server` | `server`, `db`, `#resolveIdentity()`, `#dispatch()` | Compone todas las demás clases del servidor |
| `Router` | Enrutador con parámetros y rutas protegidas | `#routes` | `add()`, `handle()`, `sendError()` | Usa `JsonResponse` y `HttpError` |
| `RequestBody` | Lectura y validación del cuerpo JSON | `MAX_BYTES`, `#fields` | `read()` estático, `value()`, `string()`, `requireText()`, `optionalText()` | Lanza `HttpError` |
| `JsonResponse` | Respuesta HTTP en JSON | `#status`, `#body` | `notFound()` estático, `writeTo()` | Usada por `Router` y `PetCareApp` |
| `HttpError` | Error HTTP controlado | `status`, `code` | `badRequest()`, `unauthorized()`, `notFound()`, `conflict()` | Hereda de `Error` |
| `JsonDatabase` | Persistencia en archivo JSON con escritura atómica | `#data`, `#filePath` | `all()`, `find()`, `upsert()`, `remove()`, `#persist()` | Usada por todos los módulos |
| `StaticFiles` | Sirve la app compilada | `#root` | `available`, `serve()` | Usada por `PetCareApp` |
| `PasswordHasher` | Hash de contraseñas con scrypt y sal | — | `hash()`, `verify()` | Usada por `AuthModule` |
| `IdentityResolver` | Clase base abstracta de resolución de identidad | — | `resolve()` abstracto, `bearer()` estático | Base de las tres siguientes |
| `DemoSessionResolver` | Tokens de sesión del modo demostración | `PREFIX`, `#sessions` | `issue()`, `revoke()`, `resolve()` | Hereda de `IdentityResolver` |
| `ClerkJwtResolver` | Lectura del JWT de Clerk | — | `resolve()` | Hereda de `IdentityResolver` |
| `CompositeIdentityResolver` | Prueba varios resolvedores en orden | `#resolvers` | `resolve()` | Hereda de `IdentityResolver`; compone resolvedores |
| `AuthModule` | Rutas `/api/auth/*` (HU 01) | `#db`, `#hasher`, `#sessions`, `#codes`, `#attempts` | `register()`, `#signUp()`, `#verify()`, `#signIn()`, `#google()`, `#reset()` y auxiliares | Usa `JsonDatabase`, `PasswordHasher`, `DemoSessionResolver` |
| `CatalogModule` | Rutas de catálogo (HU 03 a HU 05) | `#db` | `register()`, `searchVeterinaries()`, `listFoods()`, `isOpenAt()` | Usa `JsonDatabase` |
| `OwnedResourceModule` | Clase base de recursos por propietario (Template Method) | `db`, `#collection`, `#path` | `register()`, `list()`, `create()`, `validate()` abstracto, `sort()` | Base de las tres siguientes |
| `PetsModule` | Rutas `/api/mascotas` (HU 02) | — | `validate()` | Hereda de `OwnedResourceModule` |
| `RemindersModule` | Rutas `/api/recordatorios` (HU 06) | — | `validate()`, `sort()` | Hereda de `OwnedResourceModule` |
| `TransportRequestsModule` | Rutas `/api/transporte/solicitudes` (HU 04) | — | `validate()` | Hereda de `OwnedResourceModule` |

*Nota.* Elaboración propia.

**Figura 2**

*Diagrama de clases simplificado (jerarquías e implementaciones)*

```
                 «interface» IAuthService
                  ▲                    ▲
     ClerkAuthService            DemoAuthService ──────◇ ApiClient

                 «interface» IRepository<T>
                  ▲                    ▲
       HttpRepository<T>       LocalStorageRepository<T>
                  ▲
   PetService ────┤ (depende de IRepository<T>, no de la clase concreta)
   ReminderService┤
   TransportService

                 «interface» ICatalogApi
                  ▲                    ▲
         HttpCatalogApi           LocalCatalogApi

                 IdentityResolver «abstracta»
          ▲                ▲                     ▲
 DemoSessionResolver  ClerkJwtResolver  CompositeIdentityResolver ◇── IdentityResolver[]

                 OwnedResourceModule «abstracta: validate()»
          ▲                ▲                     ▲
     PetsModule      RemindersModule     TransportRequestsModule

                 Error
     ▲         ▲            ▲                ▲
 AuthError  ApiError  PetValidationError  HttpError
```

*Nota.* ▲ indica herencia o implementación; ◇ indica composición. Elaboración propia.

**Decisión sobre la capa de vista.** Los componentes y hooks de React se escribieron como funciones, porque React 19 trabaja con componentes de función y considera en desuso los componentes de clase. Para no romper la POO, la vista se mantiene delgada: no contiene reglas de negocio, solo llama a métodos de las clases de dominio y de servicio. Por ejemplo, `VeterinaryFilters` no decide qué veterinaria está abierta; eso lo resuelve `VeterinarySearch.isOpenAt()`. Esta separación corresponde al patrón Modelo-Vista y facilita probar la lógica sin interfaz gráfica.

### 2.4 Aplicación de los pilares de la POO y de los principios SOLID

**Tabla 6**

*Pilares de la POO en el código*

| Pilar | Aplicación | Ejemplo |
|---|---|---|
| Encapsulamiento | Campos privados `#` en 25 archivos; los datos solo se exponen con getters o métodos | `ShoppingCart.#items` solo cambia con `add()`, que devuelve un carrito nuevo |
| Abstracción | Interfaces que ocultan el "cómo" | `PetService` guarda mascotas sin saber si usa HTTP o `localStorage` |
| Herencia | Comportamiento común en la clase base | `OwnedResourceModule` define listar, crear y eliminar para tres módulos |
| Polimorfismo | Implementaciones intercambiables del mismo contrato | `ClerkAuthService` y `DemoAuthService` se usan igual desde la interfaz |

*Nota.* Elaboración propia.

**Tabla 7**

*Principios SOLID en el código*

| Principio | Aplicación |
|---|---|
| Responsabilidad única (S) | `RequestBody` solo valida el cuerpo, `JsonResponse` solo escribe la respuesta y `PasswordHasher` solo calcula hashes. |
| Abierto/cerrado (O) | Un recurso nuevo, como vacunas, sería otra subclase de `OwnedResourceModule` sin modificar la base. |
| Sustitución de Liskov (L) | Cualquier `IRepository<T>` funciona en `PetService`: las pruebas usan el local y la aplicación usa el HTTP. |
| Segregación de interfaces (I) | Tres interfaces pequeñas en lugar de un servicio general. |
| Inversión de dependencias (D) | Los servicios reciben sus dependencias por constructor; `ServiceRegistry` y `PetCareApp` las ensamblan. |

*Nota.* Elaboración propia.

**Patrones de diseño aplicados:** puertos y adaptadores, Template Method (`OwnedResourceModule`), Composite y cadena de responsabilidad (`CompositeIdentityResolver`), fábrica abstracta (`ServiceRegistry`), objeto valor (`Money`, `PersonName`, `RequestBody`, `JsonResponse`), Observer (`DemoAuthService.subscribe`) y Adapter (`ClerkAuthService`, `ClerkUserMapper`).

**Manejo de excepciones.** Cada capa tiene su propio tipo de error. El backend lanza `HttpError` con código HTTP y código estable (`invalid_code`, `account_not_found`, entre otros). `Router.sendError()` convierte cualquier excepción en una respuesta `{ detail, code }` y nunca expone detalles internos ante un error inesperado. En el frontend, `ApiClient` transforma esa respuesta en `ApiError`, y `AuthError.from()` normaliza errores de Clerk, de la API y de red en mensajes en español que la vista muestra con `FormAlert`.

### 2.5 Trazabilidad entre historias de usuario y código

**Tabla 8**

*Historias de usuario y elementos que las implementan*

| HU | Criterio de aceptación | Frontend | Backend simulado |
|---|---|---|---|
| 01 | Registro e inicio de sesión con Google y correo; recuperar contraseña | `LoginForm`, `RegisterForm`, `VerifyEmailForm`, `ForgotPasswordForm`, `ClerkAuthService`, `DemoAuthService` | `AuthModule`, `PasswordHasher`, `DemoSessionResolver`, `ClerkJwtResolver` |
| 02 | Formulario de mascota (nombre, tipo, edad) tras el registro | `PetForm`, `Pet`, `PetService` | `PetsModule` |
| 03 | Veterinarias filtradas por distancia, horario y precio, con mapa | `VeterinariesView`, `VeterinaryFilters`, `VeterinarySearch` | `CatalogModule.searchVeterinaries()` |
| 04 | Transportes con conductor y precio; solicitar el servicio | `TransportView`, `TransportCard`, `TransportService` | `CatalogModule`, `TransportRequestsModule` |
| 05 | Alimentos con imagen, descripción y precio de mayor a menor; carrito | `FoodView`, `FoodFilters`, `FoodCatalog`, `ShoppingCart` | `CatalogModule.listFoods()` |
| 06 | Calendario con fecha actual; recordatorio con hora, lugar y descripción | `RemindersView`, `ReminderCalendar`, `ReminderForm`, `MonthCalendar`, `ReminderService` | `RemindersModule` |
| 07 | Arriba: salir, foto y saludo; abajo: volver al Home | `InternalLayout`, `AppHeader`, `ServiceTabs`, `HomeIconLink`, `ProtectedRoute` | Rutas protegidas con token |

*Nota.* Elaboración propia a partir de las historias de usuario de la Actividad 4.

### 2.6 API REST del backend simulado

**Tabla 9**

*Endpoints disponibles*

| Método | Ruta | Sesión | Descripción |
|---|---|---|---|
| POST | `/api/auth/registro` | No | Crea la cuenta y emite el código de verificación |
| POST | `/api/auth/verificar` | No | Verifica el correo y abre la sesión |
| POST | `/api/auth/login` | No | Inicia sesión; bloquea 1 minuto tras 5 intentos fallidos |
| POST | `/api/auth/google` | No | Simula "Continuar con Google" |
| POST | `/api/auth/recuperar` | No | Emite el código de recuperación |
| POST | `/api/auth/restablecer` | No | Cambia la contraseña con el código |
| POST | `/api/auth/logout` | Sí | Cierra la sesión |
| GET | `/api/auth/me` | Sí | Datos públicos del usuario |
| GET | `/api/veterinarias` | No | Directorio con filtros `distanciaMax`, `abiertoAhora`, `abierto24h`, `finDeSemana`, `precio` |
| GET | `/api/veterinarias/:id` | No | Detalle de una veterinaria |
| GET | `/api/alimentos` | No | Alimentos con `orden` (desc/asc) y `tipo` |
| GET | `/api/transportadores` | No | Transportadores disponibles |
| GET, POST, DELETE | `/api/mascotas` | Sí | Mascotas del usuario |
| GET, POST, DELETE | `/api/recordatorios` | Sí | Recordatorios del usuario |
| GET, POST, DELETE | `/api/transporte/solicitudes` | Sí | Solicitudes de transporte del usuario |
| GET | `/api/salud` | No | Verificación de que el servidor está activo |

*Nota.* Todas las respuestas son JSON. Los errores siguen el formato `{ "detail": "mensaje", "code": "codigo" }`. Elaboración propia.

### 2.7 Instalación y ejecución

**Requisitos:** Node.js 22 o superior (el proyecto incluye `.nvmrc`) y npm. No se requiere base de datos ni cuenta de Clerk para la demostración.

```bash
cd EntregaFinalPetCare
nvm use              # toma Node 22 desde .nvmrc
npm install          # instala dependencias
npm test             # 153 pruebas del frontend + 20 de la API
npm start            # compila y abre http://localhost:4173
```

En Windows también se puede hacer doble clic en `Iniciar-PetCare.bat`, y en Linux o macOS ejecutar `./iniciar-petcare.sh`.

**Modos de autenticación.** El archivo `.env` define `VITE_AUTH_MODE`. Con `demo`, el backend simulado reemplaza a Clerk y el código de verificación aparece en pantalla, porque no se envían correos reales. Con `clerk`, se usa la cuenta real configurada en `VITE_CLERK_PUBLISHABLE_KEY`. Si la variable se deja vacía, se usa Clerk cuando hay una llave válida y, si no, el modo demostración.

**Tabla 10**

*Comandos del proyecto*

| Comando | Acción |
|---|---|
| `npm start` | Ejecutable: compila si hace falta y sirve app + API en el puerto 4173 |
| `npm run dev` | Desarrollo con recarga: API en 3001 y Vite en 5173 |
| `npm test` | Todas las pruebas automatizadas |
| `npm run typecheck` | Verificación de tipos del frontend y del backend |
| `npm run lint` | Análisis estático con oxlint |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run reset-data` | Borra los datos de demostración guardados |

*Nota.* Elaboración propia.

### 2.8 Evidencias de ejecución y guía de pruebas paso a paso

Las capturas se tomaron con el ejecutable (`npm start`) en modo demostración. Si se toman capturas nuevas en el equipo del estudiante, se reemplazan en la carpeta `capturas/` con el mismo nombre.

**Paso 1. Iniciar sesión (HU 01).** Abrir `http://localhost:4173`. Se muestra la pantalla de inicio con los campos de correo y contraseña, el botón "Ingresar" y "Continuar con Google".

**Figura 3**

*Pantalla de inicio de sesión*

![](capturas/01-login.png)

*Nota.* Captura del ejecutable de PetCare.

**Paso 2. Registrarse (HU 01).** Pulsar "Regístrate", diligenciar nombre completo, correo, teléfono y contraseña (mínimo 8 caracteres con letras y números) y pulsar "Registrarse". Si algún dato es inválido, el campo muestra el mensaje del error.

**Figura 4**

*Formulario de registro*

![](capturas/02-registro.png)

*Nota.* Captura del ejecutable de PetCare.

**Paso 3. Verificar el correo (HU 01).** Digitar el código de 6 dígitos que aparece en el recuadro amarillo (en modo Clerk llega al correo) y pulsar "Verificar".

**Figura 5**

*Verificación del correo con código*

![](capturas/03-verificar.png)

*Nota.* Captura del ejecutable de PetCare.

**Paso 4. Registrar la mascota (HU 02).** Completar nombre, tipo de mascota, edad, raza e historia clínica y pulsar "Guardar". Debe aparecer "Tu Registro ha sido Exitoso".

**Figura 6**

*Formulario de registro de la mascota*

![](capturas/04-mascota.png)

*Nota.* Captura del ejecutable de PetCare.

**Figura 7**

*Confirmación de registro exitoso*

![](capturas/05-registro-exitoso.png)

*Nota.* Captura del ejecutable de PetCare.

**Paso 5. Buscar veterinarias (HU 03 y HU 07).** Pulsar "Ir a página de Servicios". En el Home se ven la cabecera con saludo, foto y botón "Salir", las pestañas de servicios, el panel de filtros y el mapa. Mover la distancia máxima, marcar "24 Horas" o "Premium" y comprobar que la lista se actualiza.

**Figura 8**

*Home con veterinarias y filtros*

![](capturas/06-home-veterinarias.png)

*Nota.* Captura del ejecutable de PetCare.

**Paso 6. Comprar alimento (HU 05).** Abrir "Alimento de Mascotas". Los precios aparecen de mayor a menor. Cambiar el orden o el tipo de mascota, pulsar "Añadir al carrito" y verificar que el contador del carrito aumenta.

**Figura 9**

*Catálogo de alimentos con carrito*

![](capturas/07-alimento.png)

*Nota.* Captura del ejecutable de PetCare.

**Paso 7. Solicitar transporte (HU 04).** Abrir "Transporte Disponible" y pulsar "Solicitar" en una opción. El botón cambia a "✓ Solicitado" y la solicitud queda guardada en el servidor.

**Figura 10**

*Servicio de transporte*

![](capturas/08-transporte.png)

*Nota.* Captura del ejecutable de PetCare.

**Paso 8. Crear un recordatorio (HU 06).** Abrir "Recordatorios". El calendario muestra el mes actual. Elegir un día, la hora, la descripción y el lugar, y pulsar "Agregar Recordatorio". Debe aparecer "El historial de tu mascota fue guardado con éxito". Al volver, el día queda marcado y la tarjeta muestra la hora y el lugar.

**Figura 11**

*Calendario de recordatorios*

![](capturas/09-calendario.png)

*Nota.* Captura del ejecutable de PetCare.

**Figura 12**

*Confirmación de historial guardado*

![](capturas/10-historial-guardado.png)

*Nota.* Captura del ejecutable de PetCare.

**Figura 13**

*Calendario con el recordatorio creado*

![](capturas/11-calendario-con-recordatorio.png)

*Nota.* Captura del ejecutable de PetCare.

**Paso 9. Cerrar sesión y persistencia (HU 07).** Pulsar "Salir" en la cabecera, volver a ingresar con el mismo correo y comprobar que el recordatorio y la solicitud de transporte siguen guardados.

**Paso 10. Recuperar la contraseña (HU 01).** En el inicio de sesión pulsar "¿Olvidaste tu contraseña?", digitar el correo, usar el código mostrado, escribir la nueva contraseña y pulsar "Guardar".

**Figura 14**

*Recuperación de contraseña*

![](capturas/12-recuperar.png)

*Nota.* Captura del ejecutable de PetCare.

**Figura 15**

*Confirmación de contraseña guardada*

![](capturas/13-contrasena-guardada.png)

*Nota.* Captura del ejecutable de PetCare.

**Paso 11. Pruebas automatizadas.** Ejecutar `npm test` en la terminal. El resultado esperado es `Test Files 53 passed (53)`, `Tests 153 passed (153)` para el frontend y `# pass 20`, `# fail 0` para la API.

**Figura 16**

*Resultado de las pruebas automatizadas*

> **[Insertar aquí la captura de la terminal con el resultado de `npm test`]**

*Nota.* Captura tomada por el estudiante en su equipo.

**Tabla 11**

*Pruebas automatizadas por nivel*

| Nivel | Herramienta | Qué verifica | Cantidad |
|---|---|---|---|
| Unitarias | Vitest | Clases de dominio, servicios y hooks, sin interfaz gráfica | 80 |
| Componentes | Vitest + Testing Library | Cada pantalla y sus validaciones | 68 |
| Integración y extremo a extremo | Vitest + Testing Library | Flujo completo de la app con rutas reales | 5 |
| API | `node:test` | Cada endpoint, seguridad y aislamiento de datos por usuario | 20 |
| **Total** | | | **173** |

*Nota.* Elaboración propia.

### 2.9 Código fuente

El código fuente completo, ordenado por capas y con comentarios en cada archivo, clase y método, se presenta en el **Anexo A**. El orden sigue la arquitectura de la Figura 1: configuración, dominio, servicios, proveedores, hooks, componentes, aplicación, backend simulado y lanzadores. La hoja de estilos `src/styles/global.css` (UI Kit del prototipo), los datos `server/data/seed.json` y los archivos de prueba no se transcriben por extensión, pero hacen parte del repositorio entregado.

## 3. Aseguramiento de la calidad

Báez Pérez y Suárez Zarabanda (2013) plantean que la calidad del software no se agrega al final, sino que resulta de un proceso disciplinado que articula las fases iterativas de RUP con las áreas de proceso de CMMI. La implementación de PetCare aplicó esa idea en cuatro frentes.

**Disciplinas de RUP.** El trabajo siguió la secuencia de requisitos (historias de usuario de la Actividad 4), análisis y diseño (arquitectura por capas y diagrama de clases), implementación (clases con responsabilidad única) y pruebas (173 pruebas automatizadas). Cada historia de usuario se rastrea hasta sus clases y pruebas (Tabla 8), lo que corresponde a la práctica de gestión de requisitos.

**Áreas de proceso de CMMI.** La verificación se apoya en evidencia objetiva y repetible: el compilador en modo estricto, el analizador oxlint y las pruebas se ejecutan con un solo comando antes de cada entrega. La gestión de configuración se apoya en Git Flow, con la rama `feature/entrega-final` y la carpeta `EntregaFinalPetCare` separada del prototipo ya calificado. Así se cumplen, en la escala del proyecto, las áreas de verificación, validación y gestión de configuración.

**Reducción de desperdicios.** Omaña (2012) traslada los principios de la manufactura esbelta al desarrollo de software e identifica desperdicios como los defectos, el retrabajo, las esperas y la funcionalidad que nadie pidió. La Tabla 12 muestra cómo las prácticas aplicadas atacan cada uno.

**Tabla 12**

*Buenas prácticas aplicadas y desperdicio que reducen*

| Práctica | Desperdicio que reduce | Evidencia en PetCare |
|---|---|---|
| Validación en la frontera y tipado estricto | Defectos que llegan a producción | `RequestBody`, `AuthValidator`, `Pet.validate()`, `tsc --strict` |
| Pruebas automatizadas | Retrabajo y pruebas manuales repetidas | 173 pruebas que corren en segundos con `npm test` |
| Inversión de dependencias | Esperas entre equipos | El frontend avanza con el backend simulado mientras se construye FastAPI |
| Alcance limitado a las historias de usuario | Funcionalidad sobrante | Solo se añadió lo que exigían los criterios de aceptación (Google, código, lugar, botón Solicitar) |
| Ejecutable de un solo comando | Tiempo de configuración y errores de instalación | `npm start`, `Iniciar-PetCare.bat`, verificación de la versión de Node |
| Comentarios y documentación en el código | Tiempo de aprendizaje y transferencia de conocimiento | Comentarios JSDoc/TSDoc en cada archivo, clase y método |

*Nota.* Elaboración propia con base en Omaña (2012).

**Seguridad como atributo de calidad.** Las contraseñas se guardan con scrypt y sal aleatoria y se comparan en tiempo constante. La cuenta se bloquea un minuto tras cinco intentos fallidos. El propietario de cada registro se toma siempre del token y nunca del cuerpo de la petición, y el servidor acepta solo los campos permitidos y limita el tamaño de las peticiones. Estas decisiones aplican el ciclo de desarrollo seguro descrito por Hernández Bejarano (2020).

## 4. Conclusiones

Se implementaron las siete historias de usuario del prototipo de la Actividad 4 en una aplicación funcional que conserva el manual de marca y el flujo de pantallas aprobado. El objetivo de pasar del diseño a un software verificable se cumplió: la aplicación se ejecuta con un solo comando y cada criterio de aceptación tiene una prueba automatizada que lo respalda.

El paradigma orientado a objetos se aplicó de forma explícita y verificable: 43 clases y 3 interfaces, encapsulamiento con campos privados, jerarquías de herencia en el backend y polimorfismo en la autenticación, la persistencia y el catálogo. Una auditoría convirtió en clases las funciones sueltas que quedaban (`RequestBody`, `JsonResponse`, `PetCareApp`, `IdGenerator`), y la vista de React quedó limitada a presentar datos.

La arquitectura de puertos y adaptadores permitió simular el backend dentro del mismo repositorio sin acoplar el frontend a esa simulación. El mismo código funciona con Clerk real o en modo demostración, y podrá conectarse a la API FastAPI planeada en la Actividad 2 cambiando una sola variable de entorno, lo que da continuidad al objetivo general del proyecto.

Las prácticas de calidad (tipado estricto, análisis estático, 173 pruebas, manejo de excepciones por capa y comentarios en todo el código) se alinean con la articulación de RUP y CMMI y con la reducción de desperdicios de la manufactura esbelta. Como trabajo futuro quedan la API definitiva en FastAPI con PostgreSQL, la verificación de la firma de los tokens de Clerk en ese servidor y la versión móvil con React Native.

## 5. Referencias

Alonso Amo, F., Martínez Normand, L., & Segovia Pérez, J. (2005). *Introducción a la ingeniería del software: modelos de desarrollo de programas*. Delta Publicaciones. https://elibro.net/es/ereader/biblioibero/170188

Báez Pérez, C. I., & Suárez Zarabanda, M. I. (2013). *Proceso de desarrollo de software: basado en la articulación de RUP y CMMI priorizando su calidad*. Universidad de Boyacá.

Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). *Design patterns: Elements of reusable object-oriented software*. Addison-Wesley.

Hernández Bejarano, M. (2020). *Ciclo de vida de desarrollo ágil de software seguro*. Fundación Universitaria Los Libertadores. https://elibro.net/es/ereader/biblioibero/197008

Martin, R. C. (2008). *Clean code: A handbook of agile software craftsmanship*. Prentice Hall.

Omaña, M. (2012). *Manufactura esbelta: una contribución para el desarrollo de software con calidad*. Red Enlace. https://elibro.net/es/ereader/biblioibero/98547

<div style="page-break-after: always;"></div>

## 6. Anexo A. Código fuente completo y comentado

El anexo transcribe 108 archivos (5.926 líneas) del código de producción. agrupados por capa. Cada archivo inicia con un comentario que indica su responsabilidad y la historia de usuario que atiende; cada clase. método. propiedad y componente tiene su comentario de documentación (JSDoc/TSDoc).

### A.1 Configuración del proyecto

**Archivo:** `EntregaFinalPetCare/package.json` (53 líneas)

```json
{
  "name": "petcare-entrega-final",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node scripts/dev.mjs",
    "dev:web": "vite",
    "api": "node server/index.mjs",
    "start": "node scripts/start.mjs",
    "build": "tsc -b && vite build",
    "preview": "node server/index.mjs --serve",
    "lint": "oxlint",
    "test": "vitest run && node --test \"server/tests/*.test.mjs\"",
    "test:web": "vitest run",
    "test:api": "node --test \"server/tests/*.test.mjs\"",
    "test:watch": "vitest",
    "test:unit": "vitest run src/types src/services src/hooks",
    "test:components": "vitest run src/components",
    "test:integration": "vitest run src/test/App.flow",
    "test:e2e": "vitest run src/test/Journey.e2e",
    "coverage": "vitest run --coverage",
    "typecheck": "tsc -b && tsc -p tsconfig.server.json",
    "reset-data": "node -e \"require('node:fs').rmSync('server/data/db.json',{force:true});console.log('Datos de demostración reiniciados')\"",
    "repomix": "repomix"
  },
  "dependencies": {
    "@clerk/react": "^6.21.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router-dom": "^7.18.7"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^8.0.0",
    "@testing-library/react": "^16.3.3",
    "@testing-library/user-event": "^14.6.15",
    "@types/node": "^26.6.6",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "@vitest/coverage-v8": "^5.1.2",
    "@vitest/ui": "^5.1.2",
    "jsdom": "^31.2.0",
    "oxlint": "^1.94.0",
    "repomix": "^1.19.0",
    "typescript": "~7.0.2",
    "vite": "^8.4.0",
    "vitest": "^5.1.2"
  },
  "engines": {
    "node": ">=22.12.0"
  }
}
```

**Archivo:** `EntregaFinalPetCare/vite.config.ts` (25 líneas)

```typescript
/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, /api se redirige al backend simulado (server/, puerto 3001).
    proxy: { '/api': 'http://localhost:3001' },
  },
  preview: {
    proxy: { '/api': 'http://localhost:3001' },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/test/**'],
    },
  },
})
```

**Archivo:** `EntregaFinalPetCare/tsconfig.server.json` (16 líneas)

```json
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true,
    "noEmit": true,
    "target": "es2023",
    "lib": ["ES2023"],
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "types": ["node"],
    "skipLibCheck": true,
    "strict": false
  },
  "include": ["server/**/*.mjs"],
  "exclude": ["server/tests/**"]
}
```

**Archivo:** `EntregaFinalPetCare/.env.example` (14 líneas)

```bash
# ------------------------------------------------------------
# PetCare - variables de entorno (copia este archivo como .env)
# ------------------------------------------------------------
# Modo de autenticación:
#   demo  -> backend simulado del repositorio (no necesita cuenta de Clerk ni internet)
#   clerk -> Clerk real (correo + Google). Requiere la Publishable key de abajo.
# Si se deja vacío: usa Clerk cuando hay una key válida; si no, demo.
VITE_AUTH_MODE=

# Clerk Dashboard > Configure > API Keys > Publishable key
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxx

# URL del backend. Por defecto /api (backend simulado en el mismo origen).
VITE_API_BASE_URL=/api
```

### A.2 Dominio: interfaces y tipos (`src/types`)

**Archivo:** `EntregaFinalPetCare/src/types/auth.types.ts` (84 líneas)

```typescript
/**
 * Tipos del módulo de autenticación (RQF 01 / HU 01 / RQNF 03).
 * Contratos e interfaces que desacoplan la UI del proveedor de identidad (Clerk).
 */

/** Credenciales del formulario "Iniciar sesión". */
export interface SignInCredentials {
  email: string;
  password: string;
}

/** Datos de registro ya normalizados (nombre y apellido separados). */
export interface SignUpData {
  firstName: string;
  lastName: string;
  email: string;
  /** Teléfono de contacto del prototipo; se guarda como metadato (no como identificador de Clerk). */
  phone: string;
  password: string;
}

/** Datos para restablecer la contraseña: código recibido y nueva contraseña. */
export interface PasswordResetData {
  code: string;
  newPassword: string;
}

/** Resultado de un registro: Clerk puede exigir verificar el correo antes de crear la sesión. */
export type SignUpOutcome = 'complete' | 'needs_email_verification';

/** Proveedores OAuth habilitados para el MVP (criterio de aceptación HU 01: Google/Email). */
export type OAuthProvider = 'google';

/** Errores de dominio normalizados que la UI sabe mostrar. */
export type AuthErrorCode =
  | 'invalid_credentials'
  | 'account_not_found'
  | 'email_taken'
  | 'weak_password'
  | 'invalid_code'
  | 'expired_code'
  | 'missing_requirements'
  | 'too_many_requests'
  | 'not_ready'
  | 'validation'
  | 'network'
  | 'unknown';

/** Datos de perfil mínimos que expone el dominio, sin filtrar el objeto de Clerk. */
export interface AuthUserProps {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  imageUrl?: string;
}

/**
 * Puerto (interfaz) del servicio de autenticación.
 * Cualquier proveedor (Clerk, Auth0, mock de pruebas) puede implementarlo: principio de inversión de dependencias.
 */
export interface IAuthService {
  /** Inicia sesión con correo y contraseña. */
  signIn(credentials: SignInCredentials): Promise<void>;
  /** Inicia sesión con un proveedor externo (Google). */
  signInWithOAuth(provider: OAuthProvider): Promise<void>;
  /** Registra una cuenta; puede requerir verificar el correo. */
  signUp(data: SignUpData): Promise<SignUpOutcome>;
  /** Confirma el correo con el código de 6 dígitos. */
  verifyEmail(code: string): Promise<void>;
  /** Envía el código de recuperación al correo. */
  requestPasswordReset(email: string): Promise<void>;
  /** Cambia la contraseña con el código recibido. */
  resetPassword(data: PasswordResetData): Promise<void>;
  /** Cierra la sesión (botón "Salir" de la cabecera, HU 07). */
  signOut(): Promise<void>;
  /** Token de acceso para llamar al backend; null si no hay sesión. */
  getAccessToken(): Promise<string | null>;
}

/** Fuente de tokens que consume el cliente HTTP para hablar con el backend FastAPI. */
export interface TokenProvider {
  getAccessToken(): Promise<string | null>;
}
```

**Archivo:** `EntregaFinalPetCare/src/types/pet.types.ts` (20 líneas)

```typescript
/** Datos del formulario "Cuéntanos sobre tu mascota" (HU 02 / RQF 02). */
export interface PetInput {
  /** Nombre de la mascota. */
  name: string;
  /** Tipo de mascota (perro, gato…). */
  species: string;
  /** Edad en años (texto para validar lo digitado tal cual). */
  age: string;
  /** Raza. */
  breed: string;
  /** Historia clínica opcional (máximo 500 caracteres). */
  clinicalHistory: string;
}

/** Mascota persistida: datos del formulario más id, propietario y fecha de creación. */
export interface PetProps extends PetInput {
  id: string;
  ownerId: string;
  createdAt: string;
}
```

**Archivo:** `EntregaFinalPetCare/src/types/reminder.types.ts` (18 líneas)

```typescript
/** Recordatorio de salud o cita de la mascota (HU 06 / RQF 07). */
export interface ReminderInput {
  /** Fecha en formato YYYY-MM-DD. */
  date: string;
  /** Hora en formato HH:mm. */
  time: string;
  /** Descripción breve de la cita (p. ej. "Vacuna de Bruno"). */
  title: string;
  /** Lugar de la cita (veterinaria, peluquería…). Criterio de aceptación de la HU 06. */
  place?: string;
}

/** Recordatorio persistido: datos de la cita más id, propietario y fecha de creación. */
export interface Reminder extends ReminderInput {
  id: string;
  ownerId: string;
  createdAt: string;
}
```

**Archivo:** `EntregaFinalPetCare/src/types/catalog.types.ts` (74 líneas)

```typescript
/** Modelos del catálogo de servicios (HU 03, HU 04, HU 05). */

/** Nivel de precio de la consulta veterinaria. */
export type PriceLevel = 'economico' | 'premium';

/** Veterinaria del directorio (HU 03). */
export interface Veterinary {
  id: string;
  name: string;
  rating: number;
  distanceKm: number;
  /** Horario en formato HH:mm (24 h). */
  opensAt: string;
  closesAt: string;
  open24h: boolean;
  openWeekends: boolean;
  consultPrice: number;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  image: string;
}

/** Criterios de búsqueda del panel de filtros de veterinarias. */
export interface VeterinaryFilter {
  maxDistanceKm: number;
  openNow: boolean;
  open24h: boolean;
  weekends: boolean;
  priceLevels: PriceLevel[];
}

/** Tipo de mascota para filtrar alimentos. */
export type PetType = 'perro' | 'gato';
/** Orden de precios: descendente o ascendente. */
export type PriceOrder = 'desc' | 'asc';

/** Producto del catálogo de alimentos (HU 05). */
export interface FoodProduct {
  id: string;
  name: string;
  description: string;
  petType: PetType;
  price: number;
  rating: number;
  image: string;
}

/** Filtros del catálogo de alimentos. */
export interface FoodFilter {
  order: PriceOrder;
  petType: PetType | 'todos';
}

/** Transportador disponible para mascotas (HU 04). */
export interface TransportOption {
  id: string;
  driverName: string;
  vehicle: 'van' | 'moto';
  description: string;
  priceFrom: number;
  rating: number;
  amenities: string[];
  driverImage: string;
  vehicleImage: string;
}

/** Contrato de la fuente de datos del catálogo: hoy local (mock), mañana API REST FastAPI. */
export interface ICatalogApi {
  getVeterinaries(): Promise<Veterinary[]>;
  getFoods(): Promise<FoodProduct[]>;
  getTransportOptions(): Promise<TransportOption[]>;
}
```

**Archivo:** `EntregaFinalPetCare/src/types/repository.types.ts` (16 líneas)

```typescript
/**
 * Puerto genérico de persistencia de los recursos del usuario (mascotas, recordatorios, solicitudes).
 * Implementaciones: `HttpRepository` (backend simulado / FastAPI) y `LocalStorageRepository`
 * (pruebas y uso sin servidor). Los servicios dependen solo de esta interfaz (DIP).
 */
export interface IRepository<T extends { id: string }> {
  /** Lista todos los elementos del usuario autenticado. */
  list(): Promise<T[]>;
  /** Guarda el elemento y devuelve la versión persistida (el servidor puede asignar id y ownerId). */
  save(item: T): Promise<T>;
  /** Elimina el elemento con el id indicado. */
  remove(id: string): Promise<void>;
}

/** Modo de autenticación activo en la app. */
export type AuthMode = 'clerk' | 'demo';
```

**Archivo:** `EntregaFinalPetCare/src/types/env.d.ts` (15 líneas)

```typescript
/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Publishable key de Clerk (pk_test_… / pk_live_…). Sin ella la app usa el modo demostración. */
  readonly VITE_CLERK_PUBLISHABLE_KEY?: string;
  /** URL base del backend. Por defecto `/api` (backend simulado en el mismo origen). */
  readonly VITE_API_BASE_URL?: string;
  /** "clerk" | "demo". Si no se define, se elige automáticamente según la key de Clerk. */
  readonly VITE_AUTH_MODE?: 'clerk' | 'demo';
}

/** Tipado de import.meta.env para Vite. */
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

**Archivo:** `EntregaFinalPetCare/src/types/index.ts` (15 líneas)

```typescript
/** Punto único de exportación de los modelos y contratos de dominio (barrel). */

export * from './auth.types';
export { AuthUser } from './AuthUser';
export { PersonName } from './PersonName';
export * from './pet.types';
export { Pet, type PetFieldErrors } from './Pet';
export * from './catalog.types';
export * from './reminder.types';
export * from './repository.types';
export { Money } from './Money';
export { VeterinarySearch } from './VeterinarySearch';
export { FoodCatalog } from './FoodCatalog';
export { ShoppingCart } from './ShoppingCart';
export { MonthCalendar, type CalendarCell } from './MonthCalendar';
```

### A.3 Dominio: entidades y objetos valor (`src/types`)

**Archivo:** `EntregaFinalPetCare/src/types/AuthUser.ts` (55 líneas)

```typescript
import type { AuthUserProps } from './auth.types';

/**
 * Entidad de dominio del usuario autenticado.
 * Encapsula los datos de identidad y expone reglas de negocio (nombre visible, iniciales)
 * sin que los componentes dependan de la forma del objeto de Clerk.
 */
export class AuthUser {
  /** Datos de identidad inmutables. */
  readonly #props: Readonly<AuthUserProps>;

  /**
   * @param props Datos del usuario obtenidos del proveedor de identidad.
   * @throws Error si no trae id.
   */
  constructor(props: AuthUserProps) {
    if (!props.id) throw new Error('AuthUser requiere un id');
    this.#props = Object.freeze({ ...props });
  }

  /** Identificador del usuario (sub del token). */
  get id(): string {
    return this.#props.id;
  }

  /** Correo principal. */
  get email(): string {
    return this.#props.email;
  }

  /** Foto de perfil, si el proveedor la entrega (cabecera de HU 07). */
  get imageUrl(): string | undefined {
    return this.#props.imageUrl;
  }

  /** Nombre a mostrar en la UI; si el usuario entró con correo sin nombre, usa la parte local del email. */
  get displayName(): string {
    const full = `${this.#props.firstName} ${this.#props.lastName}`.trim();
    return full || this.#props.email.split('@')[0] || 'Usuario';
  }

  /** Iniciales para el avatar cuando no hay foto (máximo dos letras). */
  get initials(): string {
    return this.displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  /** Copia serializable de los datos del usuario. */
  toJSON(): AuthUserProps {
    return { ...this.#props };
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/types/PersonName.ts` (35 líneas)

```typescript
/**
 * Value object para el campo "Nombre completo" del prototipo.
 * Clerk guarda nombre y apellido por separado: la primera palabra es el nombre y el resto el apellido.
 */
export class PersonName {
  /** Nombre de pila. */
  readonly firstName: string;
  /** Apellidos. */
  readonly lastName: string;

  /** Constructor privado: los objetos se crean con PersonName.parse(). */
  private constructor(firstName: string, lastName: string) {
    this.firstName = firstName;
    this.lastName = lastName;
  }

  /**
   * Separa el texto digitado en nombre y apellidos.
   * @param fullName Nombre completo, p. ej. "Ana María Pérez".
   */
  static parse(fullName: string): PersonName {
    const [first = '', ...rest] = fullName.trim().split(/\s+/).filter(Boolean);
    return new PersonName(first, rest.join(' '));
  }

  /** true si no se digitó ningún nombre. */
  get isEmpty(): boolean {
    return this.firstName.length === 0;
  }

  /** Nombre completo normalizado (sin espacios dobles). */
  toString(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/types/Pet.ts` (61 líneas)

```typescript
/** Entidad de dominio Mascota (HU 02). */

import type { PetInput, PetProps } from './pet.types';

/** Errores de validación por campo del formulario de mascota. */
export type PetFieldErrors = Partial<Record<keyof PetInput, string>>;

/** Entidad Mascota: encapsula sus datos y las reglas de validación del registro. */
export class Pet {
  /** Datos internos inmutables (encapsulamiento: solo se exponen mediante getters). */
  readonly #props: Readonly<PetProps>;

  /**
   * Crea la entidad a partir de sus datos persistidos.
   * @param props Datos de la mascota con id, propietario y fecha de creación.
   */
  constructor(props: PetProps) {
    this.#props = Object.freeze({ ...props });
  }

  /**
   * Valida los datos del formulario "Cuéntanos sobre tu mascota".
   * @param input Datos digitados por el usuario.
   * @returns Objeto con un mensaje por cada campo inválido; vacío si todo es correcto.
   */
  static validate(input: PetInput): PetFieldErrors {
    const errors: PetFieldErrors = {};
    if (!input.name.trim()) errors.name = 'Ingresa el nombre.';
    if (!input.species.trim()) errors.species = 'Ingresa el tipo de mascota.';
    const age = Number(input.age);
    if (!input.age.trim() || Number.isNaN(age) || age < 0 || age > 40) errors.age = 'Edad en años (0 a 40).';
    if (!input.breed.trim()) errors.breed = 'Ingresa la raza.';
    if (input.clinicalHistory.length > 500) errors.clinicalHistory = 'Máximo 500 caracteres.';
    return errors;
  }

  /** Identificador único de la mascota. */
  get id(): string {
    return this.#props.id;
  }

  /** Identificador del usuario propietario. */
  get ownerId(): string {
    return this.#props.ownerId;
  }

  /** Nombre de la mascota. */
  get name(): string {
    return this.#props.name;
  }

  /** Resumen legible para listas: nombre · especie · raza · edad. */
  get summary(): string {
    return `${this.#props.name} · ${this.#props.species} · ${this.#props.breed} · ${this.#props.age} años`;
  }

  /** Serializa la entidad para guardarla en el repositorio. */
  toJSON(): PetProps {
    return { ...this.#props };
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/types/Money.ts` (19 líneas)

```typescript
/**
 * Objeto valor Money (HU 03, HU 04, HU 05).
 * Centraliza el formato monetario para que todas las pantallas muestren los precios igual.
 */

/** Formato de precios en pesos colombianos, como en el prototipo ("80.000 COP"). */
export class Money {
  /** Formateador compartido (privado): miles con punto y sin decimales, convención colombiana. */
  static readonly #formatter = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });

  /**
   * Convierte un valor numérico en texto de precio.
   * @param value Valor en pesos colombianos.
   * @returns Texto con el formato "80.000 COP".
   */
  static format(value: number): string {
    return `${Money.#formatter.format(value)} COP`;
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/types/VeterinarySearch.ts` (83 líneas)

```typescript
/** Servicio de dominio para la búsqueda de veterinarias (HU 03). */

import type { PriceLevel, Veterinary, VeterinaryFilter } from './catalog.types';

/** Reglas de búsqueda del directorio de veterinarias (RQF 03: distancia, horario y precio). */
export class VeterinarySearch {
  /** Tarifa (COP) a partir de la cual la consulta se considera Premium. */
  static readonly PREMIUM_THRESHOLD = 60_000;

  /** Filtro inicial: hasta 20 km y solo veterinarias abiertas en este momento. */
  static readonly DEFAULT_FILTER: VeterinaryFilter = {
    maxDistanceKm: 20,
    openNow: true,
    open24h: false,
    weekends: false,
    priceLevels: [],
  };

  /**
   * Clasifica la veterinaria en "economico" o "premium" según la tarifa de consulta.
   * @param vet Veterinaria a clasificar.
   */
  static priceLevel(vet: Veterinary): PriceLevel {
    return vet.consultPrice >= VeterinarySearch.PREMIUM_THRESHOLD ? 'premium' : 'economico';
  }

  /**
   * Indica si la veterinaria atiende en una fecha y hora dadas.
   * @param vet Veterinaria.
   * @param date Momento a evaluar.
   * @returns true si está abierta (24 h, o dentro del horario y día permitidos).
   */
  static isOpenAt(vet: Veterinary, date: Date): boolean {
    if (vet.open24h) return true;
    // 0 = domingo y 6 = sábado: solo abren fin de semana las que lo indican.
    const day = date.getDay();
    if ((day === 0 || day === 6) && !vet.openWeekends) return false;
    const minutes = date.getHours() * 60 + date.getMinutes();
    return minutes >= VeterinarySearch.#toMinutes(vet.opensAt) && minutes < VeterinarySearch.#toMinutes(vet.closesAt);
  }

  /**
   * Texto del horario que se muestra en la tarjeta.
   * @param vet Veterinaria.
   */
  static scheduleLabel(vet: Veterinary): string {
    return vet.open24h ? 'Abierto 24 horas' : `Abierto hasta las ${vet.closesAt}`;
  }

  /**
   * Aplica los filtros y ordena por cercanía.
   * @param vets Directorio completo.
   * @param filter Criterios seleccionados por el usuario.
   * @param now Momento de referencia para "abierto ahora" (inyectable en pruebas).
   * @returns Veterinarias que cumplen todos los criterios, de la más cercana a la más lejana.
   */
  static filter(vets: Veterinary[], filter: VeterinaryFilter, now: Date = new Date()): Veterinary[] {
    return vets
      .filter((v) => v.distanceKm <= filter.maxDistanceKm)
      .filter((v) => !filter.openNow || VeterinarySearch.isOpenAt(v, now))
      .filter((v) => !filter.open24h || v.open24h)
      .filter((v) => !filter.weekends || v.openWeekends || v.open24h)
      .filter((v) => filter.priceLevels.length === 0 || filter.priceLevels.includes(VeterinarySearch.priceLevel(v)))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  /**
   * Enlace de Google Maps con la ruta hasta la veterinaria (botón "Cómo llegar").
   * @param vet Veterinaria con coordenadas.
   */
  static directionsUrl(vet: Veterinary): string {
    return `https://www.google.com/maps/dir/?api=1&destination=${vet.lat},${vet.lng}`;
  }

  /**
   * Convierte "HH:mm" a minutos desde la medianoche (método privado de apoyo).
   * @param hhmm Hora en formato 24 h.
   */
  static #toMinutes(hhmm: string): number {
    const [h = 0, m = 0] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/types/FoodCatalog.ts` (23 líneas)

```typescript
/** Reglas de negocio del catálogo de alimentos (HU 05). */

import type { FoodFilter, FoodProduct } from './catalog.types';

/** Reglas del catálogo de alimentos (RQF 06: ordenar precios de mayor a menor y viceversa). */
export class FoodCatalog {
  /** Filtro inicial: precios de mayor a menor y todos los tipos de mascota. */
  static readonly DEFAULT_FILTER: FoodFilter = { order: 'desc', petType: 'todos' };

  /**
   * Filtra por tipo de mascota y ordena por precio.
   * @param products Productos del catálogo.
   * @param filter Orden ("desc" o "asc") y tipo de mascota.
   * @returns Nueva lista filtrada y ordenada (no modifica la original).
   */
  static apply(products: FoodProduct[], filter: FoodFilter): FoodProduct[] {
    // Multiplicador de orden: -1 invierte la comparación para ordenar de mayor a menor.
    const direction = filter.order === 'desc' ? -1 : 1;
    return products
      .filter((p) => filter.petType === 'todos' || p.petType === filter.petType)
      .sort((a, b) => (a.price - b.price) * direction);
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/types/ShoppingCart.ts` (49 líneas)

```typescript
/** Carrito de compras de alimentos (HU 05). */

import type { FoodProduct } from './catalog.types';

/** Carrito inmutable: cada operación devuelve un carrito nuevo (seguro para el estado de React). */
export class ShoppingCart {
  /** Cantidades por id de producto (mapa de solo lectura). */
  readonly #items: ReadonlyMap<string, number>;

  /** @param items Cantidades iniciales; por defecto, carrito vacío. */
  constructor(items: ReadonlyMap<string, number> = new Map()) {
    this.#items = items;
  }

  /**
   * Agrega una unidad del producto.
   * @param product Producto (solo se necesita su id).
   * @returns Un carrito nuevo con la cantidad actualizada.
   */
  add(product: Pick<FoodProduct, 'id'>): ShoppingCart {
    const next = new Map(this.#items);
    next.set(product.id, (next.get(product.id) ?? 0) + 1);
    return new ShoppingCart(next);
  }

  /**
   * Cantidad de unidades de un producto en el carrito.
   * @param productId Id del producto.
   */
  quantityOf(productId: string): number {
    return this.#items.get(productId) ?? 0;
  }

  /** Total de unidades en el carrito (se muestra en la insignia del botón). */
  get count(): number {
    let total = 0;
    for (const qty of this.#items.values()) total += qty;
    return total;
  }

  /**
   * Valor total del carrito.
   * @param products Catálogo con los precios vigentes.
   * @returns Suma de precio × cantidad en COP.
   */
  total(products: FoodProduct[]): number {
    return products.reduce((sum, p) => sum + p.price * this.quantityOf(p.id), 0);
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/types/MonthCalendar.ts` (70 líneas)

```typescript
/** Modelo del calendario mensual de recordatorios (HU 06). */

/** Celda del calendario mensual: null representa los días vacíos antes del 1. */
export type CalendarCell = { day: number; isoDate: string } | null;

/** Nombres de los meses en español, en el orden de Date.getMonth(). */
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

/** Modelo del calendario de recordatorios (semanas de domingo a sábado, como en el prototipo). */
export class MonthCalendar {
  /** Año del calendario. */
  readonly year: number;
  /** Mes 0-11. */
  readonly month: number;

  /**
   * Crea el calendario normalizando desbordes (mes 12 pasa a enero del año siguiente).
   * @param year Año.
   * @param month Mes 0-11 (acepta valores fuera de rango).
   */
  constructor(year: number, month: number) {
    const normalized = new Date(year, month, 1);
    this.year = normalized.getFullYear();
    this.month = normalized.getMonth();
  }

  /**
   * Calendario del mes que contiene la fecha dada.
   * @param date Fecha de referencia.
   */
  static fromDate(date: Date): MonthCalendar {
    return new MonthCalendar(date.getFullYear(), date.getMonth());
  }

  /**
   * Convierte una fecha local a "AAAA-MM-DD" sin desfase de zona horaria.
   * @param date Fecha local.
   */
  static toIso(date: Date): string {
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${mm}-${dd}`;
  }

  /** Nombre del mes que se muestra en la cabecera del calendario. */
  get title(): string {
    return MONTHS[this.month] ?? '';
  }

  /** Celdas del mes: espacios vacíos (null) hasta el primer día y luego un día por celda. */
  get cells(): CalendarCell[] {
    const leading = new Date(this.year, this.month, 1).getDay();
    const days = new Date(this.year, this.month + 1, 0).getDate();
    const cells: CalendarCell[] = Array.from({ length: leading }, () => null);
    for (let day = 1; day <= days; day++) {
      cells.push({ day, isoDate: MonthCalendar.toIso(new Date(this.year, this.month, day)) });
    }
    return cells;
  }

  /** Calendario del mes siguiente (botón ›). */
  next(): MonthCalendar {
    return new MonthCalendar(this.year, this.month + 1);
  }

  /** Calendario del mes anterior (botón ‹). */
  previous(): MonthCalendar {
    return new MonthCalendar(this.year, this.month - 1);
  }
}
```

### A.4 Servicios e infraestructura del frontend (`src/services`)

**Archivo:** `EntregaFinalPetCare/src/services/AuthError.ts` (96 líneas)

```typescript
/** Normalización de errores de autenticación (HU 01). */

import { isClerkAPIResponseError } from '@clerk/react/errors';
import type { AuthErrorCode } from '../types';
import { ApiError } from './ApiError';

/** Mensajes de negocio en español para cada error normalizado. */
const MESSAGES: Readonly<Record<AuthErrorCode, string>> = {
  invalid_credentials: 'El correo o la contraseña no son correctos.',
  account_not_found: 'No encontramos una cuenta con ese correo. ¿Quieres registrarte?',
  email_taken: 'Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.',
  weak_password: 'La contraseña no es segura. Usa al menos 8 caracteres combinando letras y números.',
  invalid_code: 'El código no es válido. Revisa tu correo e inténtalo de nuevo.',
  expired_code: 'El código expiró. Solicita uno nuevo.',
  missing_requirements: 'Tu cuenta necesita un paso adicional de verificación.',
  too_many_requests: 'Demasiados intentos. Espera un momento antes de volver a intentar.',
  not_ready: 'El servicio de autenticación aún se está cargando. Intenta de nuevo en unos segundos.',
  validation: 'Revisa los datos del formulario.',
  network: 'No hay conexión con el servidor. Verifica tu internet.',
  unknown: 'Ocurrió un error inesperado. Inténtalo de nuevo.',
};

/** Traducción de códigos de error de Clerk a códigos de dominio. */
const CLERK_CODE_MAP: Readonly<Record<string, AuthErrorCode>> = {
  form_password_incorrect: 'invalid_credentials',
  form_identifier_not_found: 'account_not_found',
  form_identifier_exists: 'email_taken',
  form_password_pwned: 'weak_password',
  form_password_length_too_short: 'weak_password',
  form_password_validation_failed: 'weak_password',
  form_password_not_strong_enough: 'weak_password',
  form_code_incorrect: 'invalid_code',
  verification_failed: 'invalid_code',
  verification_expired: 'expired_code',
  too_many_requests: 'too_many_requests',
  user_locked: 'too_many_requests',
};

/**
 * Error de dominio de autenticación.
 * Aísla a la UI de los errores propios de Clerk (Adapter + traducción de mensajes).
 */
export class AuthError extends Error {
  /** Código de error de dominio. */
  readonly code: AuthErrorCode;
  /** Campo del formulario asociado al error, cuando el proveedor lo indica. */
  readonly field?: string;

  /**
   * @param code Código de dominio.
   * @param message Mensaje opcional; si no se envía se usa el mensaje de negocio del código.
   * @param field Campo del formulario relacionado.
   */
  constructor(code: AuthErrorCode, message?: string, field?: string) {
    super(message ?? MESSAGES[code]);
    this.name = 'AuthError';
    this.code = code;
    this.field = field;
  }

  /**
   * Mensaje en español asociado a un código de error.
   * @param code Código de dominio.
   */
  static messageFor(code: AuthErrorCode): string {
    return MESSAGES[code];
  }

  /** Normaliza cualquier excepción (Clerk, red, desconocida) a un AuthError. */
  static from(error: unknown): AuthError {
    if (error instanceof AuthError) return error;

    // Errores de la API de Clerk: se traduce el código del primer error.
    if (isClerkAPIResponseError(error)) {
      const first = error.errors[0];
      const code = (first && CLERK_CODE_MAP[first.code]) ?? 'unknown';
      const message = code === 'unknown' ? (first?.longMessage ?? first?.message) : undefined;
      return new AuthError(code, message, first?.meta?.paramName);
    }

    // Errores del backend simulado / FastAPI: se usa el código estable de la respuesta.
    if (error instanceof ApiError) {
      const code = error.code && error.code in MESSAGES ? (error.code as AuthErrorCode) : 'unknown';
      // Los mensajes de validación y de pasos pendientes del backend son más específicos: se conservan.
      const keepServerMessage = code === 'validation' || code === 'missing_requirements' || code === 'unknown';
      return new AuthError(code, keepServerMessage ? error.message : undefined);
    }

    // Fallas de red (servidor caído o sin internet).
    if (error instanceof TypeError && /fetch|network/i.test(error.message)) {
      return new AuthError('network');
    }

    return new AuthError('unknown');
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/AuthValidator.ts` (118 líneas)

```typescript
/** Validación de formularios de autenticación en el cliente (HU 01). */

import { PersonName, type PasswordResetData, type SignInCredentials } from '../types';

/** Mensajes de error por campo de un formulario. */
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** Datos tal como los captura el formulario "Registrarse" del prototipo. */
export interface RegisterFormValues {
  /** Nombre completo, se separa en nombre y apellido con PersonName. */
  fullName: string;
  email: string;
  /** Teléfono de contacto (7 a 15 dígitos, admite +). */
  phone: string;
  password: string;
}

/**
 * Reglas de validación del lado del cliente (feedback inmediato, UX).
 * La validación definitiva la hace Clerk; esto evita viajes de red innecesarios.
 */
export class AuthValidator {
  /** Longitud mínima de la contraseña. */
  static readonly MIN_PASSWORD_LENGTH = 8;
  /** Dígitos del código de verificación. */
  static readonly CODE_LENGTH = 6;
  /** Expresiones regulares privadas para correo y teléfono. */
  static readonly #EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  static readonly #PHONE_REGEX = /^\+?\d{7,15}$/;

  /**
   * @param email Correo a validar.
   * @returns true si tiene formato usuario@dominio.ext.
   */
  static isValidEmail(email: string): boolean {
    return AuthValidator.#EMAIL_REGEX.test(email.trim());
  }

  /**
   * @param phone Teléfono; se ignoran espacios, guiones y paréntesis.
   * @returns true si tiene entre 7 y 15 dígitos.
   */
  static isValidPhone(phone: string): boolean {
    return AuthValidator.#PHONE_REGEX.test(phone.replace(/[\s()-]/g, ''));
  }

  /**
   * Revisa la fortaleza de la contraseña.
   * @param password Contraseña digitada.
   * @returns Mensaje del problema o undefined si es válida.
   */
  static passwordIssue(password: string): string | undefined {
    if (password.length < AuthValidator.MIN_PASSWORD_LENGTH) {
      return `La contraseña debe tener al menos ${AuthValidator.MIN_PASSWORD_LENGTH} caracteres.`;
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return 'Combina letras y números.';
    }
    return undefined;
  }

  /**
   * Valida el formulario de inicio de sesión.
   * @param data Correo y contraseña.
   */
  static validateSignIn(data: SignInCredentials): FieldErrors<SignInCredentials> {
    const errors: FieldErrors<SignInCredentials> = {};
    if (!AuthValidator.isValidEmail(data.email)) errors.email = 'Ingresa un correo válido.';
    if (!data.password) errors.password = 'Ingresa tu contraseña.';
    return errors;
  }

  /**
   * Valida el formulario de registro.
   * @param data Valores del formulario "Registrarse".
   */
  static validateRegister(data: RegisterFormValues): FieldErrors<RegisterFormValues> {
    const errors: FieldErrors<RegisterFormValues> = {};
    if (PersonName.parse(data.fullName).isEmpty) errors.fullName = 'Ingresa tu nombre completo.';
    if (!AuthValidator.isValidEmail(data.email)) errors.email = 'Ingresa un correo válido.';
    if (!AuthValidator.isValidPhone(data.phone)) errors.phone = 'Ingresa un teléfono válido (7 a 15 dígitos).';
    const passwordIssue = AuthValidator.passwordIssue(data.password);
    if (passwordIssue) errors.password = passwordIssue;
    return errors;
  }

  /**
   * Valida el código de verificación.
   * @param code Código digitado.
   * @returns Mensaje de error o undefined.
   */
  static validateCode(code: string): string | undefined {
    return new RegExp(`^\\d{${AuthValidator.CODE_LENGTH}}$`).test(code.trim())
      ? undefined
      : `El código tiene ${AuthValidator.CODE_LENGTH} dígitos.`;
  }

  /**
   * Valida el formulario de nueva contraseña.
   * @param data Código y nueva contraseña.
   */
  static validatePasswordReset(data: PasswordResetData): FieldErrors<PasswordResetData> {
    const errors: FieldErrors<PasswordResetData> = {};
    const codeIssue = AuthValidator.validateCode(data.code);
    if (codeIssue) errors.code = codeIssue;
    const passwordIssue = AuthValidator.passwordIssue(data.newPassword);
    if (passwordIssue) errors.newPassword = passwordIssue;
    return errors;
  }

  /**
   * @param errors Objeto de errores por campo.
   * @returns true si al menos un campo tiene mensaje.
   */
  static hasErrors(errors: object): boolean {
    return Object.values(errors).some(Boolean);
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/ClerkUserMapper.ts` (23 líneas)

```typescript
/** Mapeador Clerk → dominio (HU 01 y HU 07). */

import type { UserResource } from '@clerk/react/types';
import { AuthUser } from '../types';

/**
 * Traduce el UserResource de Clerk a la entidad de dominio AuthUser.
 */
export class ClerkUserMapper {
  /**
   * @param user Usuario de Clerk (solo los campos necesarios).
   * @returns Entidad AuthUser independiente del proveedor.
   */
  static toDomain(user: Pick<UserResource, 'id' | 'firstName' | 'lastName' | 'primaryEmailAddress' | 'imageUrl'>): AuthUser {
    return new AuthUser({
      id: user.id,
      email: user.primaryEmailAddress?.emailAddress ?? '',
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      imageUrl: user.imageUrl || undefined,
    });
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/ClerkAuthService.ts` (193 líneas)

```typescript
/** Adaptador de autenticación con Clerk (HU 01: registro e inicio de sesión con Google/Email). */

import type { LoadedClerk } from '@clerk/react/types';
import type {
  IAuthService,
  OAuthProvider,
  PasswordResetData,
  SignInCredentials,
  SignUpData,
  SignUpOutcome,
} from '../types';
import { AuthError } from './AuthError';

/** Subconjunto de Clerk que usa el servicio: facilita sustituirlo por un doble de pruebas. */
export type ClerkPort = Pick<LoadedClerk, 'loaded' | 'client' | 'setActive' | 'signOut' | 'session'>;
/** Tipo del intento de registro de Clerk. */
type SignUpResource = LoadedClerk['client']['signUp'];

/** Nombres en español de los campos que Clerk puede exigir para cerrar el registro. */
const FIELD_LABELS: Readonly<Record<string, string>> = {
  phone_number: 'número de teléfono',
  username: 'nombre de usuario',
  first_name: 'nombre',
  last_name: 'apellido',
  password: 'contraseña',
  email_address: 'correo verificado',
  legal_accepted: 'aceptación de términos',
};

/** Rutas de la app que Clerk necesita para el flujo OAuth. */
export interface ClerkAuthServiceOptions {
  /** Ruta que procesa el retorno de OAuth (AuthenticateWithRedirectCallback). */
  ssoCallbackUrl: string;
  /** Ruta a la que se envía al usuario autenticado. */
  afterAuthUrl: string;
}

/**
 * Adaptador de Clerk que implementa el puerto IAuthService (RQF 01, RQNF 03).
 * Toda interacción con la API de identidades pasa por aquí: la UI nunca llama a Clerk directamente.
 */
export class ClerkAuthService implements IAuthService {
  /** Instancia de Clerk inyectada (o un doble en pruebas). */
  readonly #clerk: ClerkPort;
  /** Rutas de retorno del flujo OAuth. */
  readonly #options: ClerkAuthServiceOptions;

  /**
   * @param clerk Instancia cargada de Clerk.
   * @param options Rutas de callback y destino tras autenticarse.
   */
  constructor(clerk: ClerkPort, options: ClerkAuthServiceOptions) {
    this.#clerk = clerk;
    this.#options = options;
  }

  /**
   * Inicia sesión con correo y contraseña y activa la sesión creada.
   * @throws AuthError si las credenciales fallan o falta un paso de verificación.
   */
  async signIn({ email, password }: SignInCredentials): Promise<void> {
    await this.#run(async (client) => {
      const attempt = await client.signIn.create({ identifier: email.trim(), password });
      if (attempt.status !== 'complete' || !attempt.createdSessionId) {
        throw new AuthError('missing_requirements');
      }
      await this.#clerk.setActive({ session: attempt.createdSessionId });
    });
  }

  /**
   * Redirige a Google para autenticarse (Clerk procesa el retorno en /sso-callback).
   * @param provider Proveedor OAuth.
   */
  async signInWithOAuth(provider: OAuthProvider): Promise<void> {
    await this.#run(async (client) => {
      await client.signIn.authenticateWithRedirect({
        strategy: `oauth_${provider}`,
        redirectUrl: this.#options.ssoCallbackUrl,
        redirectUrlComplete: this.#options.afterAuthUrl,
      });
    });
  }

  /**
   * Crea la cuenta en Clerk con nombre, correo, contraseña y teléfono.
   * @returns "needs_email_verification" si debe confirmarse el correo; "complete" si ya hay sesión.
   */
  async signUp(data: SignUpData): Promise<SignUpOutcome> {
    return this.#run(async (client) => {
      const attempt = await client.signUp.create({
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        emailAddress: data.email.trim(),
        password: data.password,
        // Teléfono de contacto como metadato de perfil (no es identificador de Clerk).
        unsafeMetadata: { phone: data.phone.trim() },
      });

      // Clerk exige verificar el correo: se envía el código de 6 dígitos al email registrado.
      if (attempt.unverifiedFields.includes('email_address')) {
        await attempt.prepareEmailAddressVerification({ strategy: 'email_code' });
        return 'needs_email_verification';
      }

      // Sin verificación pendiente: se activa la sesión de inmediato.
      await this.#completeSignUp(attempt);
      return 'complete';
    });
  }

  /**
   * Confirma el correo con el código y cierra el registro.
   * @param code Código de 6 dígitos.
   */
  async verifyEmail(code: string): Promise<void> {
    await this.#run(async (client) => {
      // Si un intento previo ya verificó el correo (p. ej. doble clic o reintento tras un
      // requisito pendiente), no se reenvía el código: Clerk respondería "already verified".
      const current = client.signUp;
      const alreadyVerified = current.verifications?.emailAddress?.status === 'verified';
      const attempt = alreadyVerified
        ? current
        : await current.attemptEmailAddressVerification({ code: code.trim() });
      await this.#completeSignUp(attempt);
    });
  }

  /**
   * Solicita a Clerk el envío del código de recuperación.
   * @param email Correo de la cuenta.
   */
  async requestPasswordReset(email: string): Promise<void> {
    await this.#run(async (client) => {
      await client.signIn.create({ strategy: 'reset_password_email_code', identifier: email.trim() });
    });
  }

  /** Cambia la contraseña con el código y deja la sesión iniciada. */
  async resetPassword({ code, newPassword }: PasswordResetData): Promise<void> {
    await this.#run(async (client) => {
      const attempt = await client.signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: code.trim(),
        password: newPassword,
      });
      if (attempt.status !== 'complete' || !attempt.createdSessionId) {
        throw new AuthError('missing_requirements');
      }
      await this.#clerk.setActive({ session: attempt.createdSessionId });
    });
  }

  /** Cierra la sesión en Clerk. */
  async signOut(): Promise<void> {
    await this.#run(async () => {
      await this.#clerk.signOut();
    });
  }

  /** JWT de sesión para el header Authorization del backend FastAPI. */
  async getAccessToken(): Promise<string | null> {
    if (!this.#clerk.loaded || !this.#clerk.session) return null;
    return this.#clerk.session.getToken();
  }

  /** Cierra el registro activando la sesión, o explica qué campo exige aún la configuración de Clerk. */
  async #completeSignUp(attempt: SignUpResource): Promise<void> {
    if (attempt.status === 'complete' && attempt.createdSessionId) {
      await this.#clerk.setActive({ session: attempt.createdSessionId });
      return;
    }
    // Campos que la configuración de Clerk aún exige, traducidos al español.
    const pending = [...(attempt.missingFields ?? []), ...(attempt.unverifiedFields ?? [])]
      .map((field) => FIELD_LABELS[field] ?? field);
    if (pending.length === 0) throw new AuthError('missing_requirements');
    throw new AuthError(
      'missing_requirements',
      `Tu correo quedó verificado, pero la configuración de Clerk exige además: ${[...new Set(pending)].join(', ')}. ` +
        'Desactiva ese requisito en Clerk (Usuario y autenticación) y vuelve a pulsar Verificar.',
    );
  }

  /** Plantilla común: verifica que Clerk esté cargado y normaliza los errores. */
  async #run<T>(operation: (client: LoadedClerk['client']) => Promise<T>): Promise<T> {
    if (!this.#clerk.loaded || !this.#clerk.client) throw new AuthError('not_ready');
    try {
      return await operation(this.#clerk.client);
    } catch (error) {
      throw AuthError.from(error);
    }
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/ApiError.ts` (23 líneas)

```typescript
/** Error HTTP normalizado del backend: conserva el status, el detalle y el código estable. */
export class ApiError extends Error {
  /** Código de estado HTTP (400, 401, 404…). */
  readonly status: number;
  /** Detalle crudo enviado por el servidor. */
  readonly detail: unknown;
  /** Código estable enviado por el backend (`{ detail, code }`), p. ej. `invalid_code`. */
  readonly code?: string;

  /**
   * @param status Código HTTP.
   * @param message Mensaje legible.
   * @param detail Detalle crudo del servidor.
   * @param code Código estable de error.
   */
  constructor(status: number, message: string, detail?: unknown, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
    this.code = code;
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/ApiClient.ts` (91 líneas)

```typescript
/** Cliente HTTP del frontend (capa de infraestructura). */

import type { TokenProvider } from '../types';
import { ApiError } from './ApiError';

// Se reexporta para que los consumidores importen el error desde el mismo módulo del cliente.
export { ApiError };

/**
 * Cliente HTTP del backend (simulado en `server/` o FastAPI en producción).
 * Adjunta el token de sesión (JWT de Clerk o token del modo demo) en cada petición
 * para que el backend identifique al usuario (dependencia get_current_user).
 */
export class ApiClient {
  /** URL base del backend sin barra final (p. ej. "/api"). */
  readonly #baseUrl: string;
  /** Proveedor del token de sesión (inyectado: Clerk o modo demo). */
  readonly #tokens: TokenProvider;
  /** Implementación de fetch (inyectable para pruebas). */
  readonly #fetch: typeof fetch;

  /**
   * @param baseUrl URL base del backend.
   * @param tokens Proveedor de tokens de acceso.
   * @param fetchImpl Implementación de fetch; por defecto la del navegador.
   */
  constructor(baseUrl: string, tokens: TokenProvider, fetchImpl: typeof fetch = fetch.bind(globalThis)) {
    this.#baseUrl = baseUrl.replace(/\/+$/, '');
    this.#tokens = tokens;
    this.#fetch = fetchImpl;
  }

  /**
   * Petición GET.
   * @param path Ruta relativa, p. ej. "veterinarias".
   */
  get<T>(path: string): Promise<T> {
    return this.#request<T>('GET', path);
  }

  /**
   * Petición POST con cuerpo JSON.
   * @param path Ruta relativa.
   * @param body Datos a enviar.
   */
  post<T>(path: string, body?: unknown): Promise<T> {
    return this.#request<T>('POST', path, body);
  }

  /**
   * Petición PUT con cuerpo JSON.
   * @param path Ruta relativa.
   * @param body Datos a enviar.
   */
  put<T>(path: string, body?: unknown): Promise<T> {
    return this.#request<T>('PUT', path, body);
  }

  /**
   * Petición DELETE.
   * @param path Ruta relativa, p. ej. "mascotas/123".
   */
  delete<T>(path: string): Promise<T> {
    return this.#request<T>('DELETE', path);
  }

  /**
   * Ejecuta la petición: agrega cabeceras y token, serializa el cuerpo y normaliza errores.
   * @throws ApiError cuando la respuesta no es 2xx (incluye el código estable del backend).
   */
  async #request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers = new Headers({ Accept: 'application/json' });
    const token = await this.#tokens.getAccessToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (body !== undefined) headers.set('Content-Type', 'application/json');

    const response = await this.#fetch(`${this.#baseUrl}/${path.replace(/^\/+/, '')}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    // 204 = sin contenido; si el cuerpo no es JSON válido se toma como null.
    const payload: unknown = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
      const { detail, code } = (payload ?? {}) as { detail?: unknown; code?: unknown };
      throw new ApiError(response.status, typeof detail === 'string' ? detail : response.statusText, detail, typeof code === 'string' ? code : undefined);
    }
    return payload as T;
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/DemoAuthService.ts` (188 líneas)

```typescript
/** Servicio de autenticación del modo demostración (HU 01). */

import { AuthUser, type AuthUserProps, type IAuthService, type OAuthProvider, type PasswordResetData, type SignInCredentials, type SignUpData, type SignUpOutcome } from '../types';
import { ApiClient } from './ApiClient';
import { AuthError } from './AuthError';
import type { KeyValueStorage } from './LocalStorageRepository';

/** Estado observable de la sesión del modo demostración. */
export interface DemoSessionState {
  /** Siempre true: el modo demo no tiene carga asíncrona inicial. */
  isLoaded: boolean;
  /** Hay una sesión activa. */
  isSignedIn: boolean;
  /** Usuario autenticado o null. */
  user: AuthUser | null;
  /** Aviso visible (p. ej. el código que "llegó al correo"), ya que el modo demo no envía correos. */
  notice: string | null;
}

/** Respuesta del backend al crear una sesión. */
interface SessionPayload {
  token: string;
  usuario: AuthUserProps;
}

/** Clave de localStorage donde se recuerda la sesión entre recargas. */
const STORAGE_KEY = 'petcare:demo-session';

/**
 * Implementación del puerto IAuthService contra el backend simulado (modo demostración).
 *
 * Permite evaluar la HU 01 completa (registro + código, login, Google, recuperar contraseña)
 * sin cuenta de Clerk ni conexión a internet. Es intercambiable con ClerkAuthService porque
 * ambos cumplen el mismo contrato (polimorfismo / principio de sustitución de Liskov).
 * Además es observable: React se suscribe con useSyncExternalStore.
 */
export class DemoAuthService implements IAuthService {
  /** Cliente HTTP; el propio servicio le provee el token (implementa getAccessToken). */
  readonly #api: ApiClient;
  /** Almacenamiento clave-valor (localStorage o memoria en pruebas). */
  readonly #storage: KeyValueStorage;
  /** Suscriptores que se notifican cuando cambia el estado. */
  readonly #listeners = new Set<() => void>();
  /** Token opaco de la sesión demo. */
  #token: string | null = null;
  /** Correo en espera de verificación o restablecimiento. */
  #pendingEmail: string | null = null;
  /** Estado actual expuesto a React. */
  #state: DemoSessionState = { isLoaded: true, isSignedIn: false, user: null, notice: null };

  /**
   * @param baseUrl URL base del backend simulado.
   * @param storage Almacenamiento para recordar la sesión.
   * @param fetchImpl fetch inyectable para pruebas.
   */
  constructor(baseUrl: string, storage: KeyValueStorage = globalThis.localStorage, fetchImpl?: typeof fetch) {
    this.#storage = storage;
    this.#api = new ApiClient(baseUrl, this, fetchImpl);
    this.#restore();
  }

  // ---------- Observable (para React) ----------

  /** Registra un suscriptor y devuelve la función para cancelarlo (contrato de useSyncExternalStore). */
  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  /** Estado actual (inmutable) de la sesión. */
  getSnapshot = (): DemoSessionState => this.#state;

  // ---------- IAuthService ----------

  /** Inicia sesión contra /api/auth/login. */
  async signIn({ email, password }: SignInCredentials): Promise<void> {
    const session = await this.#call(() => this.#api.post<SessionPayload>('auth/login', { email: email.trim(), password }));
    this.#startSession(session);
  }

  /** Simula "Continuar con Google" con una cuenta de demostración. */
  async signInWithOAuth(provider: OAuthProvider): Promise<void> {
    const session = await this.#call(() => this.#api.post<SessionPayload>(`auth/${provider}`));
    this.#startSession(session);
  }

  /** Registra la cuenta y muestra en pantalla el código que "llegó al correo". */
  async signUp(data: SignUpData): Promise<SignUpOutcome> {
    const email = data.email.trim().toLowerCase();
    const result = await this.#call(() =>
      this.#api.post<{ codigoDemo: string }>('auth/registro', {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email,
        phone: data.phone.trim(),
        password: data.password,
      }),
    );
    this.#pendingEmail = email;
    this.#setNotice(`Modo demostración: el código enviado a ${email} es ${result.codigoDemo}`);
    return 'needs_email_verification';
  }

  /** Verifica el código y abre la sesión. */
  async verifyEmail(code: string): Promise<void> {
    const email = this.#requirePendingEmail();
    const session = await this.#call(() => this.#api.post<SessionPayload>('auth/verificar', { email, code: code.trim() }));
    this.#startSession(session);
  }

  /** Solicita el código de recuperación y lo muestra en pantalla. */
  async requestPasswordReset(email: string): Promise<void> {
    const normalized = email.trim().toLowerCase();
    const result = await this.#call(() => this.#api.post<{ codigoDemo: string }>('auth/recuperar', { email: normalized }));
    this.#pendingEmail = normalized;
    this.#setNotice(`Modo demostración: el código de recuperación para ${normalized} es ${result.codigoDemo}`);
  }

  /** Restablece la contraseña y abre la sesión. */
  async resetPassword({ code, newPassword }: PasswordResetData): Promise<void> {
    const email = this.#requirePendingEmail();
    const session = await this.#call(() => this.#api.post<SessionPayload>('auth/restablecer', { email, code: code.trim(), newPassword }));
    this.#startSession(session);
  }

  /** Cierra la sesión en el servidor (si es posible) y limpia el estado local. */
  async signOut(): Promise<void> {
    if (this.#token) await this.#api.post('auth/logout').catch(() => undefined);
    this.#token = null;
    this.#storage.setItem(STORAGE_KEY, '');
    this.#update({ isSignedIn: false, user: null, notice: null });
  }

  /** Token actual para el encabezado Authorization. */
  async getAccessToken(): Promise<string | null> {
    return this.#token;
  }

  // ---------- internos ----------

  /** Ejecuta una llamada al backend y convierte los errores en AuthError. */
  async #call<T>(action: () => Promise<T>): Promise<T> {
    try {
      return await action();
    } catch (error) {
      throw AuthError.from(error);
    }
  }

  /** Guarda el token y el usuario, y notifica a la interfaz. */
  #startSession({ token, usuario }: SessionPayload): void {
    this.#token = token;
    this.#pendingEmail = null;
    this.#storage.setItem(STORAGE_KEY, JSON.stringify({ token, usuario }));
    this.#update({ isSignedIn: true, user: new AuthUser(usuario), notice: null });
  }

  /** Recupera la sesión guardada; si el servidor se reinició, el primer 401 la invalida. */
  #restore(): void {
    try {
      const raw = this.#storage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as SessionPayload;
      this.#token = saved.token;
      this.#state = { ...this.#state, isSignedIn: true, user: new AuthUser(saved.usuario) };
      void this.#api.get('auth/me').catch(() => this.signOut());
    } catch {
      this.#storage.setItem(STORAGE_KEY, '');
    }
  }

  /** Correo pendiente de verificación; error si se recargó la página en medio del flujo. */
  #requirePendingEmail(): string {
    if (!this.#pendingEmail) throw new AuthError('validation', 'Vuelve a ingresar tu correo para solicitar un nuevo código.');
    return this.#pendingEmail;
  }

  /** Publica un aviso visible para el usuario. */
  #setNotice(notice: string): void {
    this.#update({ notice });
  }

  /** Aplica un cambio parcial de estado y notifica a todos los suscriptores (patrón Observer). */
  #update(patch: Partial<DemoSessionState>): void {
    this.#state = { ...this.#state, ...patch };
    this.#listeners.forEach((notify) => notify());
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/IdGenerator.ts` (15 líneas)

```typescript
/**
 * Generador de identificadores únicos para registros locales.
 *
 * Se encapsula en una clase (en lugar de una función suelta) para poder inyectarlo en los
 * servicios y sustituirlo en pruebas por una implementación determinista (polimorfismo + DIP).
 */
export class IdGenerator {
  /** Instancia compartida por defecto. */
  static readonly default = new IdGenerator();

  /** Devuelve un identificador nuevo (UUID v4 cuando el entorno lo soporta). */
  next(): string {
    return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/LocalStorageRepository.ts` (58 líneas)

```typescript
/** Repositorio genérico sobre localStorage (infraestructura local). */

import type { IRepository } from '../types';

/** Almacenamiento mínimo requerido (permite inyectar un doble en las pruebas). */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

/**
 * Repositorio genérico sobre localStorage (implementación local del puerto IRepository).
 * Se usa en las pruebas y como respaldo si la app corre sin backend.
 */
export class LocalStorageRepository<T extends { id: string }> implements IRepository<T> {
  /** Clave con prefijo "petcare:" para no chocar con otras apps. */
  readonly #key: string;
  /** Almacenamiento inyectado. */
  readonly #storage: KeyValueStorage;

  /**
   * @param key Nombre de la colección (p. ej. "pets").
   * @param storage Almacenamiento; por defecto localStorage del navegador.
   */
  constructor(key: string, storage: KeyValueStorage = globalThis.localStorage) {
    this.#key = `petcare:${key}`;
    this.#storage = storage;
  }

  /** Todos los elementos guardados. */
  async list(): Promise<T[]> {
    return this.#read();
  }

  /**
   * Inserta o reemplaza (por id) un elemento.
   * @returns El mismo elemento guardado.
   */
  async save(item: T): Promise<T> {
    const items = this.#read().filter((existing) => existing.id !== item.id);
    items.push(item);
    this.#storage.setItem(this.#key, JSON.stringify(items));
    return item;
  }

  /** Elimina el elemento con el id indicado. */
  async remove(id: string): Promise<void> {
    this.#storage.setItem(this.#key, JSON.stringify(this.#read().filter((item) => item.id !== id)));
  }

  /** Lee y parsea la colección; si los datos están corruptos devuelve una lista vacía. */
  #read(): T[] {
    try {
      const raw = this.#storage.getItem(this.#key);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/HttpRepository.ts` (36 líneas)

```typescript
/** Repositorio HTTP genérico (infraestructura). */

import type { IRepository } from '../types';
import type { ApiClient } from './ApiClient';

/**
 * Implementación HTTP del puerto IRepository: habla con el backend (simulado hoy, FastAPI mañana).
 * El servidor identifica al usuario por el token Bearer y solo devuelve sus propios registros.
 */
export class HttpRepository<T extends { id: string }> implements IRepository<T> {
  /** Cliente HTTP con el token de sesión. */
  readonly #api: ApiClient;
  /** Ruta del recurso sin barras extremas. */
  readonly #resource: string;

  /** @param resource Ruta del recurso relativa a `/api`, p. ej. `mascotas`. */
  constructor(api: ApiClient, resource: string) {
    this.#api = api;
    this.#resource = resource.replace(/^\/+|\/+$/g, '');
  }

  /** Registros del usuario autenticado (GET). */
  list(): Promise<T[]> {
    return this.#api.get<T[]>(this.#resource);
  }

  /** Crea un registro (POST); el servidor asigna id y propietario definitivos. */
  save(item: T): Promise<T> {
    return this.#api.post<T>(this.#resource, item);
  }

  /** Elimina un registro (DELETE /recurso/:id). */
  async remove(id: string): Promise<void> {
    await this.#api.delete<null>(`${this.#resource}/${encodeURIComponent(id)}`);
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/LocalCatalogApi.ts` (25 líneas)

```typescript
/** Catálogo local en memoria (HU 03, HU 04, HU 05). */

import type { FoodProduct, ICatalogApi, TransportOption, Veterinary } from '../types';
import { FOODS, TRANSPORT_OPTIONS, VETERINARIES } from './catalogData';

/**
 * Implementación local de ICatalogApi para el MVP sin backend.
 * Devuelve copias para que la UI nunca mute los datos de origen.
 */
export class LocalCatalogApi implements ICatalogApi {
  /** Copia del directorio de veterinarias de ejemplo. */
  async getVeterinaries(): Promise<Veterinary[]> {
    return VETERINARIES.map((v) => ({ ...v }));
  }

  /** Copia del catálogo de alimentos de ejemplo. */
  async getFoods(): Promise<FoodProduct[]> {
    return FOODS.map((f) => ({ ...f }));
  }

  /** Copia de los transportadores de ejemplo (incluye copia del arreglo de comodidades). */
  async getTransportOptions(): Promise<TransportOption[]> {
    return TRANSPORT_OPTIONS.map((t) => ({ ...t, amenities: [...t.amenities] }));
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/HttpCatalogApi.ts` (46 líneas)

```typescript
/** Adaptador HTTP del catálogo de servicios (HU 03, HU 04, HU 05). */

import { IMAGES, type ImageKey } from '../styles/assets';
import type { FoodProduct, ICatalogApi, TransportOption, Veterinary } from '../types';
import type { ApiClient } from './ApiClient';

/**
 * Catálogo de servicios leído desde el backend (HU 03, HU 04, HU 05).
 * Implementa el mismo contrato que LocalCatalogApi: los hooks no notan la diferencia (LSP).
 */
export class HttpCatalogApi implements ICatalogApi {
  /** Cliente HTTP compartido. */
  readonly #api: ApiClient;

  /** @param api Cliente HTTP configurado con la URL del backend. */
  constructor(api: ApiClient) {
    this.#api = api;
  }

  /** Directorio de veterinarias (GET /api/veterinarias). */
  async getVeterinaries(): Promise<Veterinary[]> {
    const vets = await this.#api.get<Veterinary[]>('veterinarias');
    return vets.map((v) => ({ ...v, image: HttpCatalogApi.#resolveImage(v.image) }));
  }

  /** Catálogo de alimentos (GET /api/alimentos). */
  async getFoods(): Promise<FoodProduct[]> {
    const foods = await this.#api.get<FoodProduct[]>('alimentos');
    return foods.map((f) => ({ ...f, image: HttpCatalogApi.#resolveImage(f.image) }));
  }

  /** Transportadores disponibles (GET /api/transportadores). */
  async getTransportOptions(): Promise<TransportOption[]> {
    const options = await this.#api.get<TransportOption[]>('transportadores');
    return options.map((t) => ({ ...t, amenities: [...t.amenities], driverImage: HttpCatalogApi.#resolveImage(t.driverImage), vehicleImage: HttpCatalogApi.#resolveImage(t.vehicleImage) }));
  }

  /**
   * Traduce la clave de imagen que envía el backend (p. ej. "vetPerritos") a su ruta en assets.ts.
   * Si no es una clave conocida se asume que ya es una URL y se devuelve igual.
   * @param key Clave o URL de la imagen.
   */
  static #resolveImage(key: string): string {
    return key in IMAGES ? IMAGES[key as ImageKey] : key;
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/PetService.ts` (71 líneas)

```typescript
/** Servicio de aplicación de mascotas (HU 02). */

import { Pet, type IRepository, type PetInput, type PetProps } from '../types';
import { IdGenerator } from './IdGenerator';
import { LocalStorageRepository } from './LocalStorageRepository';

/** Error de validación del formulario de mascota; transporta los mensajes por campo. */
export class PetValidationError extends Error {
  /** Mensajes por campo inválido. */
  readonly errors: ReturnType<typeof Pet.validate>;

  /** @param errors Resultado de Pet.validate(). */
  constructor(errors: ReturnType<typeof Pet.validate>) {
    super('Datos de la mascota inválidos');
    this.name = 'PetValidationError';
    this.errors = errors;
  }
}

/** Registro de mascotas por propietario (HU 02). */
export class PetService {
  /** Persistencia de mascotas (HTTP o local, según ServiceRegistry). */
  readonly #repository: IRepository<PetProps>;
  /** Generador de identificadores (inyectable para pruebas). */
  readonly #ids: IdGenerator;

  /**
   * @param repository Repositorio de mascotas; por defecto localStorage.
   * @param ids Generador de identificadores.
   */
  constructor(
    repository: IRepository<PetProps> = new LocalStorageRepository<PetProps>('pets'),
    ids: IdGenerator = IdGenerator.default,
  ) {
    this.#repository = repository;
    this.#ids = ids;
  }

  /**
   * Mascotas registradas por un usuario.
   * @param ownerId Id del usuario autenticado.
   * @returns Entidades Pet del propietario.
   */
  async listByOwner(ownerId: string): Promise<Pet[]> {
    const all = await this.#repository.list();
    return all.filter((p) => p.ownerId === ownerId).map((p) => new Pet(p));
  }

  /**
   * Valida y registra una mascota (botón "Registrar Mascota").
   * @param ownerId Id del propietario.
   * @param input Datos del formulario.
   * @throws PetValidationError si algún campo es inválido.
   */
  async register(ownerId: string, input: PetInput): Promise<Pet> {
    const errors = Pet.validate(input);
    if (Object.keys(errors).length > 0) throw new PetValidationError(errors);
    // Se normalizan los textos (sin espacios sobrantes) antes de guardar.
    const props: PetProps = {
      id: this.#ids.next(),
      ownerId,
      name: input.name.trim(),
      species: input.species.trim(),
      age: input.age.trim(),
      breed: input.breed.trim(),
      clinicalHistory: input.clinicalHistory.trim(),
      createdAt: new Date().toISOString(),
    };
    return new Pet(await this.#repository.save(props));
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/ReminderService.ts` (64 líneas)

```typescript
/** Servicio de aplicación de recordatorios (HU 06). */

import type { IRepository, Reminder, ReminderInput } from '../types';
import { IdGenerator } from './IdGenerator';
import { LocalStorageRepository } from './LocalStorageRepository';

/** Recordatorios de citas, vacunas y servicios de la mascota (HU 06 / RQF 07). */
export class ReminderService {
  /** Persistencia de recordatorios. */
  readonly #repository: IRepository<Reminder>;
  /** Generador de identificadores (inyectable para pruebas). */
  readonly #ids: IdGenerator;

  /**
   * @param repository Repositorio de recordatorios; por defecto localStorage.
   * @param ids Generador de identificadores.
   */
  constructor(
    repository: IRepository<Reminder> = new LocalStorageRepository<Reminder>('reminders'),
    ids: IdGenerator = IdGenerator.default,
  ) {
    this.#repository = repository;
    this.#ids = ids;
  }

  /**
   * Recordatorios del usuario en orden cronológico (fecha + hora).
   * @param ownerId Id del usuario.
   */
  async listByOwner(ownerId: string): Promise<Reminder[]> {
    const all = await this.#repository.list();
    return all
      .filter((r) => r.ownerId === ownerId)
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  }

  /**
   * Crea un recordatorio con fecha, hora, descripción y lugar.
   * @param ownerId Id del usuario.
   * @param input Datos del formulario.
   * @throws Error con el mensaje de negocio si falta un dato obligatorio.
   */
  async add(ownerId: string, input: ReminderInput): Promise<Reminder> {
    if (!input.title.trim()) throw new Error('Describe el recordatorio.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw new Error('Selecciona un día del calendario.');
    if (!/^\d{2}:\d{2}$/.test(input.time)) throw new Error('Indica la hora.');
    return this.#repository.save({
      ...input,
      title: input.title.trim(),
      place: input.place?.trim() ?? '',
      id: this.#ids.next(),
      ownerId,
      createdAt: new Date().toISOString(),
    });
  }

  /**
   * Elimina un recordatorio.
   * @param id Id del recordatorio.
   */
  remove(id: string): Promise<void> {
    return this.#repository.remove(id);
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/TransportService.ts` (54 líneas)

```typescript
/** Servicio de aplicación de transporte de mascotas (HU 04). */

import type { IRepository } from '../types';
import { IdGenerator } from './IdGenerator';
import { LocalStorageRepository } from './LocalStorageRepository';

/** Solicitud de un servicio de transporte hecha por el usuario. */
export interface TransportRequest {
  id: string;
  ownerId: string;
  /** Id del transportador elegido. */
  optionId: string;
  createdAt: string;
  /** Estado de la solicitud asignado por el servidor. */
  status?: 'solicitado';
}

/** Solicitudes ("adquirir el servicio") de transporte de mascotas (HU 04 / RQF 04). */
export class TransportService {
  /** Persistencia de solicitudes. */
  readonly #repository: IRepository<TransportRequest>;
  /** Generador de identificadores (inyectable para pruebas). */
  readonly #ids: IdGenerator;

  /**
   * @param repository Repositorio de solicitudes; por defecto localStorage.
   * @param ids Generador de identificadores.
   */
  constructor(
    repository: IRepository<TransportRequest> = new LocalStorageRepository<TransportRequest>('transport-requests'),
    ids: IdGenerator = IdGenerator.default,
  ) {
    this.#repository = repository;
    this.#ids = ids;
  }

  /**
   * Ids de los transportadores ya solicitados (para mostrar "Solicitado").
   * @param ownerId Id del usuario.
   */
  async requestedOptionIds(ownerId: string): Promise<string[]> {
    const all = await this.#repository.list();
    return all.filter((r) => r.ownerId === ownerId).map((r) => r.optionId);
  }

  /**
   * Registra la solicitud del servicio (botón "Solicitar").
   * @param ownerId Id del usuario.
   * @param optionId Id del transportador.
   */
  request(ownerId: string, optionId: string): Promise<TransportRequest> {
    return this.#repository.save({ id: this.#ids.next(), ownerId, optionId, createdAt: new Date().toISOString() });
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/ServiceRegistry.ts` (49 líneas)

```typescript
/** Raíz de composición de los servicios del frontend. */

import type { ICatalogApi, PetProps, Reminder, TokenProvider } from '../types';
import { ApiClient } from './ApiClient';
import { HttpCatalogApi } from './HttpCatalogApi';
import { HttpRepository } from './HttpRepository';
import { LocalCatalogApi } from './LocalCatalogApi';
import { PetService } from './PetService';
import { ReminderService } from './ReminderService';
import { TransportService, type TransportRequest } from './TransportService';

/** Conjunto de servicios de negocio que consume la app. */
export interface AppServices {
  /** Catálogo de veterinarias, alimentos y transportadores. */
  catalog: ICatalogApi;
  /** Registro de mascotas. */
  pets: PetService;
  /** Recordatorios. */
  reminders: ReminderService;
  /** Solicitudes de transporte. */
  transport: TransportService;
}

/**
 * Fábrica de servicios (patrón Abstract Factory + raíz de composición).
 * Decide UNA sola vez de dónde salen los datos; el resto de la app solo conoce las interfaces.
 */
export class ServiceRegistry {
  /** Servicios conectados al backend (simulado en este repo o FastAPI en producción). */
  static http(baseUrl: string, tokens: TokenProvider, fetchImpl?: typeof fetch): AppServices {
    const api = new ApiClient(baseUrl, tokens, fetchImpl);
    return {
      catalog: new HttpCatalogApi(api),
      pets: new PetService(new HttpRepository<PetProps>(api, 'mascotas')),
      reminders: new ReminderService(new HttpRepository<Reminder>(api, 'recordatorios')),
      transport: new TransportService(new HttpRepository<TransportRequest>(api, 'transporte/solicitudes')),
    };
  }

  /** Servicios locales (localStorage + catálogo embebido): pruebas y uso sin servidor. */
  static local(): AppServices {
    return {
      catalog: new LocalCatalogApi(),
      pets: new PetService(),
      reminders: new ReminderService(),
      transport: new TransportService(),
    };
  }
}
```

**Archivo:** `EntregaFinalPetCare/src/services/catalogData.ts` (34 líneas)

```typescript
/**
 * Datos de ejemplo del catálogo (copia en el frontend de server/data/seed.json).
 * Se usan en modo local y en las pruebas; no contienen lógica.
 */

import { IMAGES } from '../styles/assets';
import type { FoodProduct, TransportOption, Veterinary } from '../types';

/** Datos de demostración del MVP (Pereira). Se reemplazan por la API FastAPI en el módulo de backend. */
export const VETERINARIES: Veterinary[] = [
  { id: 'vet-perritos', name: 'Clínica Veterinaria "Perritos"', rating: 4.5, distanceKm: 2.3, opensAt: '08:00', closesAt: '17:00', open24h: false, openWeekends: false, consultPrice: 45000, address: 'Cra. 8 #20-15, Pereira', phone: '606 335 1200', lat: 4.8133, lng: -75.6961, image: IMAGES.vetPerritos },
  { id: 'vet-mascoticas', name: 'Clínica Veterinaria "Mascoticas"', rating: 4.3, distanceKm: 2.3, opensAt: '08:00', closesAt: '18:00', open24h: false, openWeekends: true, consultPrice: 55000, address: 'Av. Circunvalar #5-40, Pereira', phone: '606 340 2211', lat: 4.8087, lng: -75.6906, image: IMAGES.vetMascoticas },
  { id: 'vet-huellitas', name: 'Hospital Veterinario "Huellitas 24h"', rating: 4.7, distanceKm: 5.8, opensAt: '00:00', closesAt: '23:59', open24h: true, openWeekends: true, consultPrice: 85000, address: 'Calle 14 #25-60, Pereira', phone: '606 321 9090', lat: 4.8058, lng: -75.7105, image: IMAGES.vetGeneric },
  { id: 'vet-cuba', name: 'Veterinaria "Cuba Pets"', rating: 4.1, distanceKm: 7.4, opensAt: '09:00', closesAt: '19:00', open24h: false, openWeekends: true, consultPrice: 40000, address: 'Av. de las Américas #70-10, Pereira', phone: '606 330 4545', lat: 4.7966, lng: -75.7372, image: IMAGES.vetGeneric },
  { id: 'vet-dosquebradas', name: 'Centro Veterinario "Dosquebradas"', rating: 4.4, distanceKm: 12.5, opensAt: '07:00', closesAt: '20:00', open24h: false, openWeekends: false, consultPrice: 70000, address: 'Av. Simón Bolívar #36-20, Dosquebradas', phone: '606 332 7788', lat: 4.8338, lng: -75.6728, image: IMAGES.vetGeneric },
];

/** Alimentos del prototipo con precio en COP y tipo de mascota. */
export const FOODS: FoodProduct[] = [
  { id: 'food-premium', name: 'Premium Dog', description: 'Premium Dog, perros adultos 15 kgms roscas pequeñas, lleva bonus un rascador gratis', petType: 'perro', price: 80000, rating: 4.0, image: IMAGES.foodPremium },
  { id: 'food-barf', name: 'Barf', description: 'Barf, perros adultos 10 kgms. Debe mantenerse congelado', petType: 'perro', price: 70000, rating: 4.0, image: IMAGES.foodBarf },
  { id: 'food-veggies', name: 'Verduras Dog', description: 'Verduras Dog, perros adultos 15 kgms roscas pequeñas, alimento a base de verduras para fortalecer su digestión', petType: 'perro', price: 60000, rating: 4.0, image: IMAGES.foodVeggies },
  { id: 'food-cat-salmon', name: 'Cat Salmón', description: 'Cat Salmón, gatos adultos 7 kgms, croquetas con omega 3 para pelaje brillante', petType: 'gato', price: 65000, rating: 4.5, image: IMAGES.foodCat },
  { id: 'food-cat-kitten', name: 'Kitten Mix', description: 'Kitten Mix, gatitos 3 kgms, fórmula de crecimiento con DHA', petType: 'gato', price: 42000, rating: 4.2, image: IMAGES.foodCat },
];

/** Transportadores (van o moto) con comodidades y tarifa desde. */
export const TRANSPORT_OPTIONS: TransportOption[] = [
  { id: 'tr-van-luis', driverName: 'Luis Bermudez', vehicle: 'van', description: 'Luis Bermudez (vehículo van) adaptado para mascotas con guacal', priceFrom: 25000, rating: 4.8, amenities: ['Aire Acondicionado', 'Guacal', 'cobijas', 'botiquín'], driverImage: IMAGES.driverAvatar, vehicleImage: IMAGES.vanIcon },
  { id: 'tr-moto-luis', driverName: 'Luis Bermudez', vehicle: 'moto', description: 'Luis Bermudez (motocicleta) adaptado para mascotas con guacal', priceFrom: 10000, rating: 4.8, amenities: ['Guacal'], driverImage: IMAGES.driverAvatar, vehicleImage: IMAGES.motoImage },
  { id: 'tr-van-carla', driverName: 'Carla Ríos', vehicle: 'van', description: 'Carla Ríos (vehículo van) con espacio para dos guacales grandes', priceFrom: 30000, rating: 4.9, amenities: ['Aire Acondicionado', 'Guacal', 'cobijas'], driverImage: IMAGES.driverAvatar, vehicleImage: IMAGES.vanIcon },
  { id: 'tr-moto-andres', driverName: 'Andrés Mejía', vehicle: 'moto', description: 'Andrés Mejía (motocicleta) para mascotas pequeñas con guacal', priceFrom: 12000, rating: 4.6, amenities: ['Guacal'], driverImage: IMAGES.driverAvatar, vehicleImage: IMAGES.motoImage },
  { id: 'tr-van-sofia', driverName: 'Sofía Arango', vehicle: 'van', description: 'Sofía Arango (vehículo van) traslado sin guacal, mascota acompañada', priceFrom: 28000, rating: 4.7, amenities: ['Aire Acondicionado', 'cobijas', 'botiquín'], driverImage: IMAGES.driverAvatar, vehicleImage: IMAGES.vanIcon },
];
```

**Archivo:** `EntregaFinalPetCare/src/services/index.ts` (17 líneas)

```typescript
/** Punto único de exportación de la capa de servicios (barrel). */

export { AuthError } from './AuthError';
export { AuthValidator, type FieldErrors, type RegisterFormValues } from './AuthValidator';
export { ClerkUserMapper } from './ClerkUserMapper';
export { ClerkAuthService, type ClerkPort, type ClerkAuthServiceOptions } from './ClerkAuthService';
export { DemoAuthService, type DemoSessionState } from './DemoAuthService';
export { ApiClient, ApiError } from './ApiClient';
export { LocalStorageRepository, type KeyValueStorage } from './LocalStorageRepository';
export { IdGenerator } from './IdGenerator';
export { HttpRepository } from './HttpRepository';
export { HttpCatalogApi } from './HttpCatalogApi';
export { PetService, PetValidationError } from './PetService';
export { ReminderService } from './ReminderService';
export { TransportService, type TransportRequest } from './TransportService';
export { LocalCatalogApi } from './LocalCatalogApi';
export { ServiceRegistry, type AppServices } from './ServiceRegistry';
```

### A.5 Proveedores de contexto (`src/providers`)

**Archivo:** `EntregaFinalPetCare/src/providers/contexts.ts` (33 líneas)

```typescript
/** Contextos de React compartidos por toda la aplicación. */

import { createContext, useContext } from 'react';
import { ServiceRegistry, type AppServices } from '../services';
import type { AuthMode, AuthUser, IAuthService } from '../types';

/** Lo que cualquier pantalla necesita saber de la sesión, sin importar el proveedor (Clerk o demo). */
export interface SessionValue {
  /** true cuando el proveedor de identidad terminó de cargar. */
  isLoaded: boolean;
  /** Hay una sesión activa. */
  isSignedIn: boolean;
  /** Usuario autenticado como entidad de dominio. */
  user: AuthUser | null;
  /** Servicio de autenticación (Clerk o demo) detrás de la misma interfaz. */
  service: IAuthService;
  /** Modo activo: "clerk" o "demo". */
  mode: AuthMode;
  /** Aviso del modo demostración (código "enviado al correo"); siempre null con Clerk. */
  notice: string | null;
}

/** Contexto de la sesión; null indica que falta el proveedor. */
export const SessionContext = createContext<SessionValue | null>(null);

/** Respaldo local cuando no hay proveedor (pruebas de componentes aislados). */
const fallbackServices = ServiceRegistry.local();
export const ServicesContext = createContext<AppServices>(fallbackServices);

/** Servicios de negocio activos (HTTP contra el backend o locales). */
export function useServices(): AppServices {
  return useContext(ServicesContext);
}
```

**Archivo:** `EntregaFinalPetCare/src/providers/ClerkSessionProvider.tsx` (14 líneas)

```tsx
/** Proveedor de sesión para el modo Clerk (producción). */

import { useMemo, type ReactNode } from 'react';
import { useAuthService } from '../hooks/useAuthService';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { SessionContext, type SessionValue } from './contexts';

/** Expone la sesión de Clerk con el contrato común SessionValue (modo producción). */
export function ClerkSessionProvider({ children }: { children: ReactNode }) {
  const service = useAuthService();
  const { isLoaded, isSignedIn, user } = useCurrentUser();
  const value = useMemo<SessionValue>(() => ({ isLoaded, isSignedIn, user, service, mode: 'clerk', notice: null }), [isLoaded, isSignedIn, user, service]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
```

**Archivo:** `EntregaFinalPetCare/src/providers/DemoSessionProvider.tsx` (13 líneas)

```tsx
/** Proveedor de sesión para el modo demostración. */

import { useMemo, useSyncExternalStore, type ReactNode } from 'react';
import type { DemoAuthService } from '../services';
import { SessionContext, type SessionValue } from './contexts';

/** Expone la sesión del backend simulado con el mismo contrato que Clerk (modo demostración). */
export function DemoSessionProvider({ service, children }: { service: DemoAuthService; children: ReactNode }) {
  // Suscripción al estado observable de DemoAuthService (patrón Observer).
  const state = useSyncExternalStore(service.subscribe, service.getSnapshot);
  const value = useMemo<SessionValue>(() => ({ ...state, service, mode: 'demo' }), [state, service]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
```

**Archivo:** `EntregaFinalPetCare/src/providers/ServicesProvider.tsx` (17 líneas)

```tsx
/** Proveedor de servicios de negocio (inyección de dependencias en React). */

import { useMemo, type ReactNode } from 'react';
import { ServiceRegistry } from '../services';
import { ServicesContext } from './contexts';
import { useAuth } from '../hooks/useAuth';

/**
 * Crea los servicios HTTP una sola vez y les inyecta el proveedor de tokens de la sesión activa
 * (Clerk o demo). Todas las pantallas consumen los mismos servicios vía useServices().
 */
export function ServicesProvider({ baseUrl, children }: { baseUrl: string; children: ReactNode }) {
  // El servicio de autenticación activo también actúa como proveedor de tokens (TokenProvider).
  const { service } = useAuth();
  const services = useMemo(() => ServiceRegistry.http(baseUrl, service), [baseUrl, service]);
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}
```

**Archivo:** `EntregaFinalPetCare/src/providers/index.ts` (6 líneas)

```typescript
/** Proveedores de contexto de React (barrel). */

export { SessionContext, ServicesContext, useServices, type SessionValue } from './contexts';
export { ClerkSessionProvider } from './ClerkSessionProvider';
export { DemoSessionProvider } from './DemoSessionProvider';
export { ServicesProvider } from './ServicesProvider';
```

### A.6 Hooks (`src/hooks`)

**Archivo:** `EntregaFinalPetCare/src/hooks/index.ts` (13 líneas)

```typescript
/** Hooks de React de PetCare (barrel). Son adaptadores delgados entre la vista y los servicios POO. */

export { useAsyncAction, type AsyncActionState } from './useAsyncAction';
export { useAuthService, AUTH_ROUTES } from './useAuthService';
export { useCurrentUser, type CurrentUserState } from './useCurrentUser';
export { useAuth, type UseAuthResult } from './useAuth';
export { useOwnedCollection } from './useOwnedCollection';
export { useCatalog, type CatalogState } from './useCatalog';
export { useVeterinarySearch } from './useVeterinarySearch';
export { useFoodCatalog } from './useFoodCatalog';
export { useTransport } from './useTransport';
export { useReminders } from './useReminders';
export { usePets } from './usePets';
```

**Archivo:** `EntregaFinalPetCare/src/hooks/useAsyncAction.ts` (57 líneas)

```typescript
/**
 * Hook de React (capa de vista): solo conecta la pantalla con las clases de dominio/servicio;
 * la lógica de negocio vive en esas clases.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthError } from '../services';

/** Estado y controles de una acción asíncrona. */
export interface AsyncActionState<A extends unknown[], R> {
  /** Ejecuta la acción; devuelve undefined si falló o si ya había una en curso. */
  run: (...args: A) => Promise<R | undefined>;
  /** true mientras la acción está en ejecución (deshabilita botones). */
  isPending: boolean;
  /** Último error normalizado, o null. */
  error: AuthError | null;
  /** Limpia el error mostrado. */
  reset: () => void;
}

/**
 * Orquesta una acción asíncrona de la UI: estado de carga, error normalizado y protección
 * contra doble envío (evita crear dos intentos de sign-in si el usuario hace doble clic).
 */
export function useAsyncAction<A extends unknown[], R>(action: (...args: A) => Promise<R>): AsyncActionState<A, R> {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<AuthError | null>(null);
  // Referencia a la acción más reciente para no recrear run() en cada render.
  const actionRef = useRef(action);
  // Bandera síncrona contra el doble clic (el estado de React se actualiza de forma asíncrona).
  const inFlight = useRef(false);

  useEffect(() => {
    actionRef.current = action;
  }, [action]);

  // Ejecuta la acción con control de carga y errores.
  const run = useCallback(async (...args: A): Promise<R | undefined> => {
    if (inFlight.current) return undefined;
    inFlight.current = true;
    setIsPending(true);
    setError(null);
    try {
      return await actionRef.current(...args);
    } catch (err) {
      setError(AuthError.from(err));
      return undefined;
    } finally {
      inFlight.current = false;
      setIsPending(false);
    }
  }, []);

  const reset = useCallback(() => setError(null), []);

  return { run, isPending, error, reset };
}
```

**Archivo:** `EntregaFinalPetCare/src/hooks/useAuth.ts` (20 líneas)

```typescript
/**
 * Hook de React (capa de vista): solo conecta la pantalla con las clases de dominio/servicio;
 * la lógica de negocio vive en esas clases.
 */

import { useContext } from 'react';
import { SessionContext, type SessionValue } from '../providers/contexts';

/** Resultado del hook: estado de sesión, usuario, servicio y modo. */
export type UseAuthResult = SessionValue;

/**
 * Fachada del módulo de autenticación para la capa de página (App.tsx).
 * Devuelve la sesión del proveedor activo (Clerk o modo demostración) con un contrato único.
 */
export function useAuth(): UseAuthResult {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useAuth debe usarse dentro de ClerkSessionProvider o DemoSessionProvider.');
  return session;
}
```

**Archivo:** `EntregaFinalPetCare/src/hooks/useAuthService.ts` (40 líneas)

```typescript
/**
 * Hook de React (capa de vista): solo conecta la pantalla con las clases de dominio/servicio;
 * la lógica de negocio vive en esas clases.
 */

import { useClerk } from '@clerk/react';
import { useMemo } from 'react';
import { ClerkAuthService } from '../services';
import type { IAuthService } from '../types';

/** Rutas de la aplicación (una por pantalla del prototipo). Se centralizan para no repetir cadenas. */
export const AUTH_ROUTES = {
  login: '/login',
  register: '/registro',
  verifyEmail: '/registro/verificar',
  registerSuccess: '/registro-exitoso',
  petRegister: '/mascota',
  forgotPassword: '/recuperar',
  passwordSaved: '/contrasena-guardada',
  historySaved: '/historial-guardado',
  ssoCallback: '/sso-callback',
  home: '/',
  food: '/alimento',
  transport: '/transporte',
  reminders: '/calendario',
} as const;

/** Inyecta la instancia de Clerk en el servicio de dominio (una sola instancia por proveedor). */
export function useAuthService(): IAuthService {
  const clerk = useClerk();
  // useMemo garantiza una sola instancia del servicio mientras Clerk no cambie.
  return useMemo(
    () =>
      new ClerkAuthService(clerk, {
        ssoCallbackUrl: AUTH_ROUTES.ssoCallback,
        afterAuthUrl: AUTH_ROUTES.home,
      }),
    [clerk],
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/hooks/useCatalog.ts` (42 líneas)

```typescript
/**
 * Hook de React (capa de vista): solo conecta la pantalla con las clases de dominio/servicio;
 * la lógica de negocio vive en esas clases.
 */

import { useEffect, useState } from 'react';
import { useServices } from '../providers/contexts';
import type { FoodProduct, ICatalogApi, TransportOption, Veterinary } from '../types';

/** Datos del catálogo y su estado de carga. */
export interface CatalogState {
  veterinaries: Veterinary[];
  foods: FoodProduct[];
  transportOptions: TransportOption[];
  isLoading: boolean;
  error: Error | null;
}

/** Carga el catálogo de servicios desde la fuente inyectada (backend simulado o local). */
export function useCatalog(api?: ICatalogApi): CatalogState {
  const fromContext = useServices().catalog;
  const source = api ?? fromContext;
  const [state, setState] = useState<CatalogState>({ veterinaries: [], foods: [], transportOptions: [], isLoading: true, error: null });

  useEffect(() => {
    // Evita actualizar el estado si el componente se desmontó antes de que llegue la respuesta.
    let active = true;
    // Las tres consultas se hacen en paralelo.
    Promise.all([source.getVeterinaries(), source.getFoods(), source.getTransportOptions()])
      .then(([veterinaries, foods, transportOptions]) => {
        if (active) setState({ veterinaries, foods, transportOptions, isLoading: false, error: null });
      })
      .catch((reason: unknown) => {
        if (active) setState((s) => ({ ...s, isLoading: false, error: reason instanceof Error ? reason : new Error(String(reason)) }));
      });
    return () => {
      active = false;
    };
  }, [source]);

  return state;
}
```

**Archivo:** `EntregaFinalPetCare/src/hooks/useCurrentUser.ts` (23 líneas)

```typescript
/**
 * Hook de React (capa de vista): solo conecta la pantalla con las clases de dominio/servicio;
 * la lógica de negocio vive en esas clases.
 */

import { useUser } from '@clerk/react';
import { useMemo } from 'react';
import { ClerkUserMapper } from '../services';
import type { AuthUser } from '../types';

/** Estado de sesión de Clerk expresado con la entidad AuthUser. */
export interface CurrentUserState {
  isLoaded: boolean;
  isSignedIn: boolean;
  user: AuthUser | null;
}

/** Estado reactivo de la sesión, expresado como entidad de dominio. */
export function useCurrentUser(): CurrentUserState {
  const { isLoaded, isSignedIn, user } = useUser();
  const authUser = useMemo(() => (user ? ClerkUserMapper.toDomain(user) : null), [user]);
  return { isLoaded, isSignedIn: Boolean(isSignedIn), user: authUser };
}
```

**Archivo:** `EntregaFinalPetCare/src/hooks/useFoodCatalog.ts` (18 líneas)

```typescript
/**
 * Hook de React (capa de vista): solo conecta la pantalla con las clases de dominio/servicio;
 * la lógica de negocio vive en esas clases.
 */

import { useMemo, useState } from 'react';
import { FoodCatalog, ShoppingCart, type FoodFilter, type FoodProduct } from '../types';

/** Filtro/orden de alimentos y carrito de compras de la sesión. */
export function useFoodCatalog(foods: FoodProduct[]) {
  const [filter, setFilter] = useState<FoodFilter>(FoodCatalog.DEFAULT_FILTER);
  // El carrito es inmutable: cada add() devuelve una instancia nueva de ShoppingCart.
  const [cart, setCart] = useState(() => new ShoppingCart());
  // Se recalcula solo cuando cambian los alimentos o el filtro.
  const products = useMemo(() => FoodCatalog.apply(foods, filter), [foods, filter]);
  const addToCart = (product: FoodProduct) => setCart((current) => current.add(product));
  return { filter, setFilter, products, cart, addToCart, cartTotal: cart.total(foods) };
}
```

**Archivo:** `EntregaFinalPetCare/src/hooks/useOwnedCollection.ts` (38 líneas)

```typescript
/**
 * Hook de React (capa de vista): solo conecta la pantalla con las clases de dominio/servicio;
 * la lógica de negocio vive en esas clases.
 */

import { useCallback, useEffect, useState } from 'react';

/**
 * Carga asíncrona de una colección del usuario (mascotas, recordatorios, solicitudes)
 * con recarga explícita después de escribir. Evita condiciones de carrera al cambiar de usuario.
 */
export function useOwnedCollection<T>(ownerId: string | null, load: (ownerId: string) => Promise<T[]>) {
  const [items, setItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  // Contador que fuerza una recarga después de crear o eliminar.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    // Sin usuario autenticado no se consulta nada.
    if (!ownerId) return;
    let active = true;
    // Se marca "cargando" fuera del render síncrono del efecto.
    queueMicrotask(() => active && setIsLoading(true));
    load(ownerId)
      .then((result) => active && (setItems(result), setError(null)))
      .catch((reason: unknown) => active && setError(reason instanceof Error ? reason : new Error(String(reason))))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, [ownerId, load, version]);

  // Vuelve a consultar la colección.
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  // Sin sesión no se exponen datos de un usuario anterior.
  return { items: ownerId ? items : [], isLoading: ownerId ? isLoading : false, error, reload };
}
```

**Archivo:** `EntregaFinalPetCare/src/hooks/usePets.ts` (31 líneas)

```typescript
/**
 * Hook de React (capa de vista): solo conecta la pantalla con las clases de dominio/servicio;
 * la lógica de negocio vive en esas clases.
 */

import { useCallback } from 'react';
import { useServices } from '../providers/contexts';
import type { PetService } from '../services';
import type { PetInput } from '../types';
import { useOwnedCollection } from './useOwnedCollection';

/** Mascotas del propietario actual y registro de nuevas (HU 02). */
export function usePets(ownerId: string | null, service?: PetService) {
  const fromContext = useServices().pets;
  const pets = service ?? fromContext;
  // Función de carga estable para no repetir consultas en cada render.
  const load = useCallback((owner: string) => pets.listByOwner(owner), [pets]);
  const { items, isLoading, reload } = useOwnedCollection(ownerId, load);

  // Registra la mascota y recarga la lista.
  const registerPet = useCallback(
    async (input: PetInput) => {
      if (!ownerId) throw new Error('Inicia sesión para registrar tu mascota.');
      await pets.register(ownerId, input);
      reload();
    },
    [ownerId, pets, reload],
  );

  return { pets: items, isLoading, registerPet };
}
```

**Archivo:** `EntregaFinalPetCare/src/hooks/useReminders.ts` (30 líneas)

```typescript
/**
 * Hook de React (capa de vista): solo conecta la pantalla con las clases de dominio/servicio;
 * la lógica de negocio vive en esas clases.
 */

import { useCallback } from 'react';
import { useServices } from '../providers/contexts';
import type { ReminderService } from '../services';
import type { ReminderInput } from '../types';
import { useOwnedCollection } from './useOwnedCollection';

/** Recordatorios del usuario actual (HU 06), persistidos en el backend. */
export function useReminders(ownerId: string | null, service?: ReminderService) {
  const fromContext = useServices().reminders;
  const reminders = service ?? fromContext;
  const load = useCallback((owner: string) => reminders.listByOwner(owner), [reminders]);
  const { items, isLoading, reload } = useOwnedCollection(ownerId, load);

  // Guarda el recordatorio y recarga el calendario.
  const addReminder = useCallback(
    async (input: ReminderInput) => {
      if (!ownerId) throw new Error('Inicia sesión para guardar recordatorios.');
      await reminders.add(ownerId, input);
      reload();
    },
    [ownerId, reminders, reload],
  );

  return { reminders: items, isLoading, addReminder };
}
```

**Archivo:** `EntregaFinalPetCare/src/hooks/useTransport.ts` (29 líneas)

```typescript
/**
 * Hook de React (capa de vista): solo conecta la pantalla con las clases de dominio/servicio;
 * la lógica de negocio vive en esas clases.
 */

import { useCallback } from 'react';
import { useServices } from '../providers/contexts';
import type { TransportService } from '../services';
import { useOwnedCollection } from './useOwnedCollection';

/** Solicitudes de transporte del usuario actual (HU 04). */
export function useTransport(ownerId: string | null, service?: TransportService) {
  const fromContext = useServices().transport;
  const transport = service ?? fromContext;
  const load = useCallback((owner: string) => transport.requestedOptionIds(owner), [transport]);
  const { items, reload } = useOwnedCollection(ownerId, load);

  // Solicita el servicio y actualiza los transportadores marcados como "Solicitado".
  const request = useCallback(
    async (optionId: string) => {
      if (!ownerId) return;
      await transport.request(ownerId, optionId);
      reload();
    },
    [ownerId, transport, reload],
  );

  return { requestedIds: items, request };
}
```

**Archivo:** `EntregaFinalPetCare/src/hooks/useVeterinarySearch.ts` (15 líneas)

```typescript
/**
 * Hook de React (capa de vista): solo conecta la pantalla con las clases de dominio/servicio;
 * la lógica de negocio vive en esas clases.
 */

import { useMemo, useState } from 'react';
import { VeterinarySearch, type Veterinary, type VeterinaryFilter } from '../types';

/** Estado de los filtros de veterinarias y resultados derivados. */
export function useVeterinarySearch(veterinaries: Veterinary[], now?: Date) {
  const [filter, setFilter] = useState<VeterinaryFilter>(VeterinarySearch.DEFAULT_FILTER);
  // Los resultados se derivan del filtro con la clase VeterinarySearch.
  const results = useMemo(() => VeterinarySearch.filter(veterinaries, filter, now), [veterinaries, filter, now]);
  return { filter, setFilter, results };
}
```

### A.7 Estilos y recursos en TypeScript (`src/styles`)

**Archivo:** `EntregaFinalPetCare/src/styles/tokens.ts` (26 líneas)

```typescript
/**
 * Tokens de diseño tomados del styles.css del prototipo (variables :root).
 * global.css contiene la hoja del prototipo; este archivo los expone a TypeScript.
 */
export const colors = {
  primary: '#FFC107', // Amarillo mostaza/dorado
  primaryDark: '#E0A800',
  orangeHeader: '#EE9B54', // Cabeceras y paneles de filtros
  orangeCard: '#E68A3E',
  secondary: '#E1F5FE', // Azul pastel
  inputBg: '#F3DF9B', // Inputs crema superpuestos a la ilustración
  cardGray: '#ECECEC',
  pillCream: '#F8E7B4', // Pestañas y píldoras
  teal: '#2E7D8B', // Subtítulos y enlaces de usuario
  bgMain: '#FFFFFF',
  textMain: '#333333',
  textMuted: '#666666',
  border: '#E0E0E0',
} as const;

export const typography = { family: "'Poppins', sans-serif" } as const;

/** Ancho del marco "Android Grande" del prototipo. */
export const frameMaxWidth = 390;

export type ColorToken = keyof typeof colors;
```

**Archivo:** `EntregaFinalPetCare/src/styles/assets.ts` (39 líneas)

```typescript
/**
 * RUTAS DE IMÁGENES DE PETCARE (único archivo a editar).
 *
 * Las imágenes se suben a la carpeta `public/img/` del repositorio y se sirven como `/img/<archivo>`.
 * Si subes una imagen con otro nombre o la alojas en otra URL, cambia solo la línea correspondiente.
 * La guía docs/GUIA-IMAGENES.md indica la línea exacta de cada imagen.
 * Mientras una imagen no exista, la interfaz muestra un recuadro punteado con la ruta esperada.
 */
export const IMAGES = {
  // --- Marca y navegación ---
  logo: '/img/logo-petcare.png',
  homeIcon: '/img/icono-home.png',
  defaultAvatar: '/img/avatar-jose.png',
  // --- Ilustraciones de las pantallas de acceso ---
  loginIllustration: '/img/ilustracion-login.png',
  registerIllustration: '/img/ilustracion-registro.png',
  recoverIllustration: '/img/ilustracion-recuperar.png',
  petIllustration: '/img/ilustracion-mascota.png',
  // --- Veterinarias (Home) ---
  vetsMap: '/img/mapa-veterinarias.png',
  vetPerritos: '/img/vet-perritos.jpg',
  vetMascoticas: '/img/vet-mascoticas.png',
  vetGeneric: '/img/vet-mascoticas.png',
  // --- Alimento de mascotas ---
  foodBowl: '/img/plato-alimento.png',
  cartIcon: '/img/icono-carrito.png',
  foodPremium: '/img/alimento-premium.png',
  foodBarf: '/img/alimento-barf.jpeg',
  foodVeggies: '/img/alimento-verduras.svg',
  foodCat: '/img/alimento-premium.png',
  // --- Transporte ---
  vanIcon: '/img/van-icon.svg',
  motoImage: '/img/vehiculo-moto.png',
  driverAvatar: '/img/conductor.png',
  // --- Recordatorios ---
  remindersBanner: '/img/vet-mascoticas.png',
} as const;

export type ImageKey = keyof typeof IMAGES;
```

### A.8 Componentes de vista (`src/components`)

**Archivo:** `EntregaFinalPetCare/src/components/AppHeader.tsx` (42 líneas)

```tsx
/**
 * HU 07 · Navegación: cabecera de las pantallas internas.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { IMAGES } from '../styles/assets';
import type { AuthUser } from '../types';
import { BrandLogo } from './BrandLogo';
import { ImageSlot } from './ImageSlot';

/** Propiedades (props) del componente AppHeader. */
export interface AppHeaderProps {
  /** Usuario autenticado (nombre para el saludo y foto/iniciales para el avatar). */
  user: AuthUser | null;
  /** Si se omite no aparece "Salir" (pantallas de estado del prototipo). */
  onSignOut?: () => void;
  /** true mientras se cierra la sesión (deshabilita el botón). */
  isSigningOut?: boolean;
}

/** Cabecera naranja del prototipo (figma-top-banner): logo ovalado, saludo, "Salir" y avatar. */
export function AppHeader({ user, onSignOut, isSigningOut = false }: AppHeaderProps) {
  // Se saluda solo con el primer nombre, como en el prototipo ("Hola, Ana").
  const firstName = user?.displayName.split(' ')[0] ?? '';
  return (
    <header className="figma-top-banner">
      <BrandLogo variant="oval" />
      <div className="figma-user-area">
        <div className="figma-user-links">
          <span>Hola, {firstName}</span>
          {onSignOut ? (
            <button type="button" onClick={onSignOut} disabled={isSigningOut}>
              {isSigningOut ? 'Saliendo…' : 'Salir'}
            </button>
          ) : null}
        </div>
        {/* Foto del usuario; si no tiene, avatar por defecto o sus iniciales. */}
        <ImageSlot className="figma-avatar-box" src={user?.imageUrl ?? IMAGES.defaultAvatar} alt={`Avatar ${firstName}`} fallback={user?.initials ?? ''} />
      </div>
    </header>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/AuthLayout.tsx` (32 líneas)

```tsx
/**
 * HU 01 · Plantilla de las pantallas de acceso.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import type { ReactNode } from 'react';
import { BrandLogo } from './BrandLogo';

/** Propiedades (props) del componente AuthLayout. */
export interface AuthLayoutProps {
  /** Subtítulo bajo el logo ("Bienvenido a tu app de mascotas", "Registrarse"…). */
  title: string;
  /** Contenido de la pantalla (formulario). */
  children: ReactNode;
}

/** Plantilla de Login, Registro, Mascota y Recuperar: marco Android, logo y subtítulo. */
export function AuthLayout({ title, children }: AuthLayoutProps) {
  return (
    <main className="android-frame">
      <section className="auth-container" aria-labelledby="auth-title">
        <div className="auth-top-group">
          <BrandLogo />
          <h1 id="auth-title" className="auth-subtitle">
            {title}
          </h1>
        </div>
        {children}
      </section>
    </main>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/AuthScene.tsx` (29 líneas)

```tsx
/**
 * HU 01 / HU 02 · Escena ilustrada detrás de los formularios.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import type { CSSProperties, ReactNode } from 'react';
import { ImageSlot } from './ImageSlot';

/** Propiedades (props) del componente AuthScene. */
export interface AuthSceneProps {
  /** Ruta de la ilustración de fondo. */
  illustration: string;
  /** Texto alternativo de la ilustración (accesibilidad). */
  illustrationAlt: string;
  /** Ajustes de la escena por pantalla (min-height, padding), igual que los style inline del prototipo. */
  style?: CSSProperties;
  /** Formulario que se muestra sobre la ilustración. */
  children: ReactNode;
}

/** "Escena" del prototipo (scene-wrapper): ilustración de fondo envolviendo el formulario. */
export function AuthScene({ illustration, illustrationAlt, style, children }: AuthSceneProps) {
  return (
    <div className="scene-wrapper" style={style}>
      <ImageSlot className="repo-image-slot" src={illustration} alt={illustrationAlt} />
      {children}
    </div>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/BrandLogo.tsx` (18 líneas)

```tsx
/**
 * Logo de la marca Pet-Care (manual de marca).
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { IMAGES } from '../styles/assets';
import { ImageSlot } from './ImageSlot';

/** Propiedades (props) del componente BrandLogo. */
export interface BrandLogoProps {
  /** "header": logo de las pantallas de acceso; "oval": logo de la cabecera naranja. */
  variant?: 'header' | 'oval';
}

/** Logo oficial de Pet-Care (ver styles/assets.ts → IMAGES.logo). */
export function BrandLogo({ variant = 'header' }: BrandLogoProps) {
  return <ImageSlot className={variant === 'header' ? 'logo-header-slot' : 'figma-oval-logo'} src={IMAGES.logo} alt="Logo Pet-Care" />;
}
```

**Archivo:** `EntregaFinalPetCare/src/components/Button.tsx` (32 líneas)

```tsx
/**
 * Botón reutilizable con los estilos del UI Kit del prototipo.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import type { ButtonHTMLAttributes } from 'react';

/** Propiedades (props) del componente Button. */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** pill: botón amarillo del prototipo; light: píldora blanca; link: enlace subrayado. */
  variant?: 'pill' | 'light' | 'link';
  /** Muestra el texto de carga y deshabilita el botón. */
  isLoading?: boolean;
  /** Texto que se muestra durante la carga. */
  loadingText?: string;
}

/** Clases CSS del prototipo por variante. */
const CLASSES = {
  pill: 'btn-figma-pill',
  light: 'btn-figma-pill btn-figma-pill--light',
  link: 'btn-link',
} as const;

/** Botón píldora del prototipo (btn-figma-pill) con estado de carga. */
export function Button({ variant = 'pill', isLoading = false, loadingText = 'Procesando…', children, disabled, className = '', type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={`${CLASSES[variant]} ${className}`.trim()} disabled={disabled || isLoading} aria-busy={isLoading} {...rest}>
      {isLoading ? loadingText : children}
    </button>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/CartButton.tsx` (43 líneas)

```tsx
/**
 * HU 05 · Botón del carrito de compras.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useState } from 'react';
import { IMAGES } from '../styles/assets';
import { Money } from '../types';
import { ImageSlot } from './ImageSlot';

/** Propiedades (props) del componente CartButton. */
export interface CartButtonProps {
  /** Unidades en el carrito (insignia). */
  count: number;
  /** Valor total en COP. */
  total: number;
}

/** Ícono de carrito con contador (cart-bar-row). Al tocarlo muestra el total acumulado. */
export function CartButton({ count, total }: CartButtonProps) {
  // Controla si se muestra el total al lado del ícono.
  const [open, setOpen] = useState(false);
  return (
    <div className="cart-bar-row">
      {open ? (
        <span className="food-rating-row" style={{ marginRight: 8 }} role="status">
          Total: {Money.format(total)}
        </span>
      ) : null}
      <button
        type="button"
        className="cart-icon-btn"
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        aria-label={`Carrito de compras, ${count} productos`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <ImageSlot src={IMAGES.cartIcon} alt="" fallback="🛒" />
        <span className="cart-badge">{count}</span>
      </button>
    </div>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/FoodCard.tsx` (53 líneas)

```tsx
/**
 * HU 05 · Tarjeta de un alimento del catálogo.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useEffect, useState } from 'react';
import { Money, type FoodProduct } from '../types';
import { ImageSlot } from './ImageSlot';

/** Propiedades (props) del componente FoodCard. */
export interface FoodCardProps {
  /** Producto a mostrar. */
  product: FoodProduct;
  /** Se invoca al pulsar "Añadir al carrito". */
  onAdd: (product: FoodProduct) => void;
}

/** Tarjeta de producto (food-product-card) con "Añadir al carrito". */
export function FoodCard({ product, onAdd }: FoodCardProps) {
  // Confirmación visual "✓ Añadido" durante un segundo.
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1000);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <article className="food-product-card" aria-label={product.name}>
      <div className="food-img-col">
        <ImageSlot className="food-thumb-slot" src={product.image} alt={product.name} />
        <div className="food-rating-row">
          {product.rating.toFixed(1).replace('.', ',')} <span>★★★★★</span>
        </div>
      </div>
      <div className="food-desc-col">{product.description}</div>
      <div className="food-actions-col">
        <div className="food-price-pill">{Money.format(product.price)}</div>
        <button
          type="button"
          className="btn-add-cart"
          onClick={() => {
            onAdd(product);
            setAdded(true);
          }}
        >
          {added ? '✓ Añadido' : 'Añadir al carrito'}
        </button>
      </div>
    </article>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/FoodFilters.tsx` (41 líneas)

```tsx
/**
 * HU 05 · Filtros del catálogo de alimentos.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { IMAGES } from '../styles/assets';
import type { FoodFilter, PetType, PriceOrder } from '../types';
import { ImageSlot } from './ImageSlot';

/** Propiedades (props) del componente FoodFilters. */
export interface FoodFiltersProps {
  /** Filtro actual. */
  filter: FoodFilter;
  /** Notifica el nuevo filtro al cambiar un selector. */
  onChange: (filter: FoodFilter) => void;
}

/** Banner naranja "Alimento de Mascotas" con orden de precios y tipo de mascota (RQF 06). */
export function FoodFilters({ filter, onChange }: FoodFiltersProps) {
  return (
    <section className="food-filter-banner" aria-label="Filtros de alimento">
      <div className="food-filter-left">
        <div className="food-banner-title">Alimento de Mascotas</div>
        <div className="food-filter-sub">Filtrar Precios</div>
        <div className="food-selects-row">
          {/* Orden de precios: por defecto de mayor a menor (criterio de aceptación). */}
          <select className="figma-pill-select" aria-label="Ordenar por precio" value={filter.order} onChange={(e) => onChange({ ...filter, order: e.target.value as PriceOrder })}>
            <option value="desc">Precios de Mayor a Menor</option>
            <option value="asc">Precios de Menor a Mayor</option>
          </select>
          <select className="figma-pill-select" aria-label="Tipo de mascota" value={filter.petType} onChange={(e) => onChange({ ...filter, petType: e.target.value as PetType | 'todos' })}>
            <option value="todos">Tipo de Mascota</option>
            <option value="perro">Perros</option>
            <option value="gato">Gatos</option>
          </select>
        </div>
      </div>
      <ImageSlot className="food-bowl-slot" src={IMAGES.foodBowl} alt="Plato de alimento" />
    </section>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/FoodView.tsx` (41 líneas)

```tsx
/**
 * HU 05 · Pantalla "Alimento de Mascotas".
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import type { FoodFilter, FoodProduct } from '../types';
import { CartButton } from './CartButton';
import { FoodCard } from './FoodCard';
import { FoodFilters } from './FoodFilters';

/** Propiedades (props) del componente FoodView. */
export interface FoodViewProps {
  /** Filtro actual de orden y tipo de mascota. */
  filter: FoodFilter;
  /** Cambia el filtro. */
  onFilterChange: (filter: FoodFilter) => void;
  /** Productos ya filtrados y ordenados por FoodCatalog. */
  products: FoodProduct[];
  /** Unidades en el carrito. */
  cartCount: number;
  /** Total del carrito en COP. */
  cartTotal: number;
  /** Agrega un producto al carrito. */
  onAdd: (product: FoodProduct) => void;
}

/** Contenido de "Alimento de Mascotas" (alimento.html — HU 05). */
export function FoodView({ filter, onFilterChange, products, cartCount, cartTotal, onAdd }: FoodViewProps) {
  return (
    <>
      <FoodFilters filter={filter} onChange={onFilterChange} />
      <CartButton count={cartCount} total={cartTotal} />
      <section className="food-list-box" aria-label="Productos" aria-live="polite">
        {products.length === 0 ? <p className="empty-state">No hay productos para ese tipo de mascota.</p> : null}
        {products.map((product) => (
          <FoodCard key={product.id} product={product} onAdd={onAdd} />
        ))}
      </section>
    </>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/ForgotPasswordForm.tsx` (121 líneas)

```tsx
/**
 * HU 01 · Recuperación de contraseña.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { AuthValidator, type FieldErrors } from '../services';
import { IMAGES } from '../styles/assets';
import type { PasswordResetData } from '../types';
import { AuthScene } from './AuthScene';
import { Button } from './Button';
import { FormAlert } from './FormAlert';
import { TextField } from './TextField';

/** Propiedades (props) del componente ForgotPasswordForm. */
export interface ForgotPasswordFormProps {
  /** Solicita el código de recuperación al servicio de autenticación. */
  onRequestCode: (email: string) => Promise<void>;
  /** Cambia la contraseña con el código recibido. */
  onReset: (data: PasswordResetData) => Promise<void>;
  /** Ruta del botón "Iniciar Sesión". */
  loginHref: string;
}

/** Ajustes de la escena y del formulario copiados del prototipo. */
const SCENE_STYLE = { minHeight: 390, justifyContent: 'flex-start', paddingTop: 24 } as const;
const FORM_STYLE = { marginTop: 0, gap: 14 } as const;

/**
 * Pantalla "Recuperar Contraseña" (recuperar.html). Clerk exige un código antes de cambiar
 * la contraseña, por eso hay dos pasos: 1) correo, 2) código + nueva contraseña → Guardar.
 */
export function ForgotPasswordForm({ onRequestCode, onReset, loginHref }: ForgotPasswordFormProps) {
  // Paso actual del flujo: "request" (correo) o "reset" (código + contraseña).
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string>();
  const [values, setValues] = useState<PasswordResetData>({ code: '', newPassword: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<PasswordResetData>>({});

  // Paso 1: pedir el código y avanzar al paso 2 si todo sale bien.
  const request = useAsyncAction(async (target: string) => {
    await onRequestCode(target);
    setStep('reset');
  });
  const reset = useAsyncAction(onReset);

  // Valida el correo con AuthValidator antes de llamar al servicio.
  const handleRequest = async (event: FormEvent) => {
    event.preventDefault();
    const issue = AuthValidator.isValidEmail(email) ? undefined : 'Ingresa un correo válido.';
    setEmailError(issue);
    if (!issue) await request.run(email);
  };

  // Valida código y contraseña; si no hay errores, restablece.
  const handleReset = async (event: FormEvent) => {
    event.preventDefault();
    const errors = AuthValidator.validatePasswordReset(values);
    setFieldErrors(errors);
    if (AuthValidator.hasErrors(errors)) return;
    await reset.run(values);
  };

  // Actualiza un campo y limpia su mensaje de error.
  const set = (field: keyof PasswordResetData, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <>
      <AuthScene illustration={IMAGES.recoverIllustration} illustrationAlt="Ilustración recuperar contraseña" style={SCENE_STYLE}>
        {step === 'request' ? (
          <form className="overlay-form" style={FORM_STYLE} onSubmit={handleRequest} noValidate aria-label="Solicitar código">
            <FormAlert message={request.error?.message} />
            <TextField label="Correo Electrónico" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={emailError} />
            <div style={{ marginTop: 40 }}>
              <Button type="submit" style={{ minWidth: 190 }} isLoading={request.isPending} loadingText="Enviando…">
                Enviar código
              </Button>
            </div>
          </form>
        ) : (
          <form className="overlay-form" style={FORM_STYLE} onSubmit={handleReset} noValidate aria-label="Restablecer contraseña">
            <FormAlert tone="success" message={`Enviamos un código a ${email}.`} />
            <FormAlert message={reset.error?.message} />
            <TextField
              label="Código"
              placeholder="Código de 6 dígitos"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={AuthValidator.CODE_LENGTH}
              value={values.code}
              onChange={(e) => set('code', e.target.value.replace(/\D/g, ''))}
              error={fieldErrors.code}
            />
            <TextField label="Nueva Contraseña" type="password" autoComplete="new-password" value={values.newPassword} onChange={(e) => set('newPassword', e.target.value)} error={fieldErrors.newPassword} />
            <div style={{ marginTop: 24 }}>
              <Button type="submit" style={{ minWidth: 190 }} isLoading={reset.isPending} loadingText="Guardando…">
                Guardar
              </Button>
            </div>
            <Button variant="link" onClick={() => setStep('request')}>
              Usar otro correo
            </Button>
          </form>
        )}
      </AuthScene>
      <div className="auth-links" style={{ paddingTop: 8, paddingBottom: 12 }}>
        <div>
          <Link to={loginHref} className="btn-figma-pill btn-figma-pill--soft" style={{ marginTop: 0, textDecoration: 'none' }}>
            Iniciar Sesión
          </Link>
        </div>
      </div>
    </>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/FormAlert.tsx` (22 líneas)

```tsx
/**
 * Mensaje de alerta de formularios.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

/** Propiedades (props) del componente FormAlert. */
export interface FormAlertProps {
  /** Texto a mostrar; si está vacío no se pinta nada. */
  message?: string | null;
  /** Tono visual: error (rol "alert") o éxito (rol "status"). */
  tone?: 'error' | 'success';
}

/** Mensaje global del formulario (errores del proveedor o confirmaciones). */
export function FormAlert({ message, tone = 'error' }: FormAlertProps) {
  if (!message) return null;
  return (
    <div className={`form-alert form-alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {message}
    </div>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/HomeIconLink.tsx` (25 líneas)

```tsx
/**
 * HU 07 · Navegación: botón Home de la parte inferior.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { Link } from 'react-router-dom';
import { IMAGES } from '../styles/assets';
import { ImageSlot } from './ImageSlot';

/** Propiedades (props) del componente HomeIconLink. */
export interface HomeIconLinkProps {
  /** Ruta de destino. */
  to: string;
  /** Texto accesible del enlace. */
  title: string;
}

/** Botón circular inferior del prototipo (home-icon-btn) para volver al Home o al Login. */
export function HomeIconLink({ to, title }: HomeIconLinkProps) {
  return (
    <Link to={to} className="home-icon-btn" title={title} aria-label={title}>
      <ImageSlot src={IMAGES.homeIcon} alt="" fallback="🏠" />
    </Link>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/ImageSlot.tsx` (36 líneas)

```tsx
/**
 * Contenedor de imágenes con respaldo.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useState, type ReactNode } from 'react';

/** Propiedades (props) del componente ImageSlot. */
export interface ImageSlotProps {
  /** Ruta de la imagen. */
  src: string;
  /** Texto alternativo. */
  alt: string;
  /** Clase del contenedor (mismas clases "slot" del prototipo). */
  className?: string;
  /** Texto de respaldo; por defecto muestra la ruta esperada, como en el prototipo. */
  fallback?: ReactNode;
}

/**
 * Espacio de imagen del prototipo: si el archivo aún no está en public/img,
 * muestra un recuadro con la ruta esperada para que se sepa qué imagen subir.
 */
export function ImageSlot({ src, alt, className = '', fallback }: ImageSlotProps) {
  // Pasa a true si la imagen no carga (archivo faltante).
  const [failed, setFailed] = useState(false);
  return (
    <div className={className}>
      {failed ? (
        <span className="img-placeholder-label">{fallback ?? src.replace(/^\//, '')}</span>
      ) : (
        <img src={src} alt={alt} onError={() => setFailed(true)} />
      )}
    </div>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/InternalLayout.tsx` (42 líneas)

```tsx
/**
 * HU 07 · Navegación: plantilla común de las pantallas internas.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import type { ReactNode } from 'react';
import type { AuthUser } from '../types';
import { AppHeader } from './AppHeader';
import { HomeIconLink } from './HomeIconLink';
import { ServiceTabs, type ServiceTab } from './ServiceTabs';

/** Propiedades (props) del componente InternalLayout. */
export interface InternalLayoutProps {
  /** Usuario para la cabecera. */
  user: AuthUser | null;
  /** Pestañas de servicios (Veterinarias, Alimento, Transporte, Calendario). */
  tabs: readonly ServiceTab[];
  /** Acción del botón "Salir". */
  onSignOut: () => void;
  /** true mientras se cierra la sesión. */
  isSigningOut?: boolean;
  /** Ruta del botón inferior "Home"; se omite en la propia pantalla Home. */
  homeHref?: string;
  /** Contenido de la pantalla. */
  children: ReactNode;
}

/** Estructura de las pantallas internas: cabecera naranja + pestañas + contenido + botón Home. */
export function InternalLayout({ user, tabs, onSignOut, isSigningOut, homeHref, children }: InternalLayoutProps) {
  return (
    <main className="android-frame">
      <AppHeader user={user} onSignOut={onSignOut} isSigningOut={isSigningOut} />
      <ServiceTabs tabs={tabs} />
      {children}
      {homeHref ? (
        <footer className="figma-bottom-home">
          <HomeIconLink to={homeHref} title="Volver al Home" />
        </footer>
      ) : null}
    </main>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/LoginForm.tsx` (89 líneas)

```tsx
/**
 * HU 01 · Inicio de sesión con correo o Google.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { AuthValidator, type FieldErrors } from '../services';
import { IMAGES } from '../styles/assets';
import type { SignInCredentials } from '../types';
import { AuthScene } from './AuthScene';
import { Button } from './Button';
import { FormAlert } from './FormAlert';
import { TextField } from './TextField';

/** Propiedades (props) del componente LoginForm. */
export interface LoginFormProps {
  /** Inicia sesión con correo y contraseña. */
  onSubmit: (credentials: SignInCredentials) => Promise<void>;
  /** Inicia sesión con Google. */
  onGoogle: () => Promise<void>;
  /** Ruta de la pantalla de registro. */
  registerHref: string;
  /** Ruta de la pantalla de recuperación. */
  forgotPasswordHref: string;
}

/** HU 01: pantalla "Iniciar Sesión" del prototipo (index.html) + acceso con Google. */
export function LoginForm({ onSubmit, onGoogle, registerHref, forgotPasswordHref }: LoginFormProps) {
  const [values, setValues] = useState<SignInCredentials>({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<SignInCredentials>>({});
  const submit = useAsyncAction(onSubmit);
  const google = useAsyncAction(onGoogle);

  // Actualiza un campo y limpia su mensaje de error.
  const update = (field: keyof SignInCredentials, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Validación en el cliente (AuthValidator) antes de llamar al servicio.
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const errors = AuthValidator.validateSignIn(values);
    setFieldErrors(errors);
    if (AuthValidator.hasErrors(errors)) return;
    await submit.run(values);
  };

  // Mientras una acción está en curso se bloquean ambos botones.
  const busy = submit.isPending || google.isPending;

  return (
    <>
      <AuthScene illustration={IMAGES.loginIllustration} illustrationAlt="Ilustración cuidadora Pet-Care">
        <form className="overlay-form" onSubmit={handleSubmit} noValidate aria-label="Iniciar sesión">
          <FormAlert message={submit.error?.message ?? google.error?.message} />
          <TextField
            label="Correo electrónico"
            placeholder="Usuario o correo electrónico"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            error={fieldErrors.email}
          />
          <TextField label="Contraseña" type="password" autoComplete="current-password" value={values.password} onChange={(e) => update('password', e.target.value)} error={fieldErrors.password} />
          <div>
            <Button type="submit" isLoading={submit.isPending} loadingText="Ingresando…" disabled={busy}>
              Ingresar
            </Button>
          </div>
          <div>
            <Button variant="light" onClick={() => void google.run()} isLoading={google.isPending} loadingText="Redirigiendo…" disabled={busy}>
              Continuar con Google
            </Button>
          </div>
        </form>
      </AuthScene>
      <nav className="auth-links" aria-label="Opciones de cuenta">
        <Link to={forgotPasswordHref}>¿Olvidaste tu contraseña?</Link>
        <Link to={registerHref}>
          ¿No tienes cuenta? <strong>Regístrate</strong>
        </Link>
      </nav>
    </>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/PetForm.tsx` (76 líneas)

```tsx
/**
 * HU 02 · Registro de la mascota.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useState, type FormEvent } from 'react';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { IMAGES } from '../styles/assets';
import { Pet, type PetFieldErrors, type PetInput } from '../types';
import { AuthScene } from './AuthScene';
import { Button } from './Button';
import { FormAlert } from './FormAlert';
import { HomeIconLink } from './HomeIconLink';
import { TextAreaField } from './TextAreaField';
import { TextField } from './TextField';

/** Propiedades (props) del componente PetForm. */
export interface PetFormProps {
  /** Registra la mascota en el servicio. */
  onSubmit: (input: PetInput) => Promise<void>;
  /** Ruta del botón Home. */
  homeHref: string;
}

/** Valores iniciales del formulario. */
const EMPTY: PetInput = { name: '', species: '', age: '', breed: '', clinicalHistory: '' };

/** HU 02: pantalla "Cuéntanos sobre tu mascota" (registro-mascota.html). */
export function PetForm({ onSubmit, homeHref }: PetFormProps) {
  const [values, setValues] = useState<PetInput>(EMPTY);
  const [errors, setErrors] = useState<PetFieldErrors>({});
  const submit = useAsyncAction(onSubmit);

  // Actualiza un campo y limpia su mensaje de error.
  const set = (field: keyof PetInput, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Las reglas de validación son de la entidad Pet (no del componente).
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const found = Pet.validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    await submit.run(values);
  };

  return (
    <>
      <form style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }} onSubmit={handleSubmit} noValidate aria-label="Registro de mascota">
        <AuthScene illustration={IMAGES.petIllustration} illustrationAlt="Ilustración mascota Pet-Care" style={{ minHeight: 360 }}>
          <div className="pet-figma-columns">
            <div className="pet-col-stack">
              <TextField label="Nombre" value={values.name} onChange={(e) => set('name', e.target.value)} error={errors.name} />
              <TextField label="Tipo de Mascota" value={values.species} onChange={(e) => set('species', e.target.value)} error={errors.species} />
              // La edad solo acepta dígitos.
              <TextField label="Edad" inputMode="numeric" value={values.age} onChange={(e) => set('age', e.target.value.replace(/[^\d]/g, ''))} error={errors.age} />
            </div>
            <div className="pet-col-stack">
              <TextField label="Raza" value={values.breed} onChange={(e) => set('breed', e.target.value)} error={errors.breed} />
              <TextAreaField label="Breve Historia Clínica" maxLength={500} value={values.clinicalHistory} onChange={(e) => set('clinicalHistory', e.target.value)} error={errors.clinicalHistory} />
            </div>
          </div>
        </AuthScene>
        <FormAlert message={submit.error?.message} />
        <Button type="submit" style={{ marginTop: 22 }} isLoading={submit.isPending} loadingText="Guardando…">
          Guardar
        </Button>
      </form>
      <div className="auth-links">
        <HomeIconLink to={homeHref} title="Volver al Home" />
      </div>
    </>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/ProtectedRoute.tsx` (28 líneas)

```tsx
/**
 * HU 07 · Navegación: protección de rutas privadas.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { StatusScreen } from './StatusScreen';

/** Propiedades (props) del componente ProtectedRoute. */
export interface ProtectedRouteProps {
  /** true cuando el proveedor de sesión terminó de cargar. */
  isLoaded: boolean;
  /** Hay sesión activa. */
  isSignedIn: boolean;
  /** Ruta a la que se envía al usuario sin sesión (Login). */
  redirectTo: string;
  /** Pantalla protegida. */
  children: ReactNode;
}

/** Guardia de rutas privadas: solo usuarios autenticados acceden; recuerda la ruta de origen. */
export function ProtectedRoute({ isLoaded, isSignedIn, redirectTo, children }: ProtectedRouteProps) {
  const location = useLocation();
  if (!isLoaded) return <StatusScreen loading title="Cargando tu sesión…" />;
  if (!isSignedIn) return <Navigate to={redirectTo} replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
```

**Archivo:** `EntregaFinalPetCare/src/components/PublicOnlyRoute.tsx` (27 líneas)

```tsx
/**
 * HU 07 · Navegación: rutas solo para visitantes sin sesión.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { StatusScreen } from './StatusScreen';

/** Propiedades (props) del componente PublicOnlyRoute. */
export interface PublicOnlyRouteProps {
  /** true cuando el proveedor de sesión terminó de cargar. */
  isLoaded: boolean;
  /** Hay sesión activa. */
  isSignedIn: boolean;
  /** Ruta a la que se envía al usuario con sesión (Home). */
  redirectTo: string;
  /** Pantalla pública (Login, Registro…). */
  children: ReactNode;
}

/** Evita que un usuario con sesión activa vuelva a ver Login/Registro. */
export function PublicOnlyRoute({ isLoaded, isSignedIn, redirectTo, children }: PublicOnlyRouteProps) {
  if (!isLoaded) return <StatusScreen loading title="Cargando…" />;
  if (isSignedIn) return <Navigate to={redirectTo} replace />;
  return <>{children}</>;
}
```

**Archivo:** `EntregaFinalPetCare/src/components/RegisterForm.tsx` (73 líneas)

```tsx
/**
 * HU 01 · Registro de cuenta.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useState, type FormEvent } from 'react';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { AuthValidator, type FieldErrors, type RegisterFormValues } from '../services';
import { IMAGES } from '../styles/assets';
import { PersonName, type SignUpData } from '../types';
import { AuthScene } from './AuthScene';
import { Button } from './Button';
import { FormAlert } from './FormAlert';
import { HomeIconLink } from './HomeIconLink';
import { TextField } from './TextField';

/** Propiedades (props) del componente RegisterForm. */
export interface RegisterFormProps {
  /** Crea la cuenta en el servicio de autenticación. */
  onSubmit: (data: SignUpData) => Promise<void>;
  /** Ruta para volver al Login. */
  loginHref: string;
}

/** Valores iniciales del formulario. */
const INITIAL: RegisterFormValues = { fullName: '', email: '', phone: '', password: '' };

/** HU 01 / RQF 01: pantalla "Registrarse" del prototipo (registro.html). */
export function RegisterForm({ onSubmit, loginHref }: RegisterFormProps) {
  const [values, setValues] = useState<RegisterFormValues>(INITIAL);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<RegisterFormValues>>({});
  const submit = useAsyncAction(onSubmit);

  // Actualiza un campo y limpia su mensaje de error.
  const set = (field: keyof RegisterFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Valida, separa el nombre completo con PersonName y envía los datos.
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const errors = AuthValidator.validateRegister(values);
    setFieldErrors(errors);
    if (AuthValidator.hasErrors(errors)) return;
    const name = PersonName.parse(values.fullName);
    await submit.run({ firstName: name.firstName, lastName: name.lastName, email: values.email, phone: values.phone, password: values.password });
  };

  return (
    <>
      <AuthScene illustration={IMAGES.registerIllustration} illustrationAlt="Ilustración registro Pet-Care" style={{ minHeight: 440 }}>
        <form className="overlay-form" style={{ marginTop: 32, gap: 11 }} onSubmit={handleSubmit} noValidate aria-label="Crear cuenta">
          <FormAlert message={submit.error?.message} />
          <TextField label="Nombre completo" autoComplete="name" value={values.fullName} onChange={(e) => set('fullName', e.target.value)} error={fieldErrors.fullName} />
          <TextField label="Correo electrónico" type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} error={fieldErrors.email} />
          <TextField label="Teléfono de contacto" type="tel" autoComplete="tel" value={values.phone} onChange={(e) => set('phone', e.target.value)} error={fieldErrors.phone} />
          <TextField label="Crear contraseña" type="password" autoComplete="new-password" value={values.password} onChange={(e) => set('password', e.target.value)} error={fieldErrors.password} />
          {/* Contenedor requerido por la protección anti-bots de Clerk en flujos personalizados */}
          <div id="clerk-captcha" />
          <div>
            <Button type="submit" isLoading={submit.isPending} loadingText="Creando cuenta…">
              Registrarse
            </Button>
          </div>
        </form>
      </AuthScene>
      <div className="auth-links">
        <HomeIconLink to={loginHref} title="Volver al Login" />
      </div>
    </>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/ReminderCalendar.tsx` (66 líneas)

```tsx
/**
 * HU 06 · Calendario mensual de recordatorios.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import type { MonthCalendar } from '../types';

/** Propiedades (props) del componente ReminderCalendar. */
export interface ReminderCalendarProps {
  /** Modelo del mes visible (clase MonthCalendar). */
  calendar: MonthCalendar;
  /** Día seleccionado (YYYY-MM-DD). */
  selectedDate: string;
  /** Fechas (YYYY-MM-DD) que ya tienen recordatorios. */
  markedDates: string[];
  /** Se invoca al tocar un día. */
  onSelect: (isoDate: string) => void;
  /** Navega al mes anterior. */
  onPrevious: () => void;
  /** Navega al mes siguiente. */
  onNext: () => void;
}

/** Calendario con argollas del prototipo (january-cal-*), con el mes real y días marcados. */
export function ReminderCalendar({ calendar, selectedDate, markedDates, onSelect, onPrevious, onNext }: ReminderCalendarProps) {
  return (
    <div className="january-cal-outer">
      <div className="cal-rings" aria-hidden="true">
        <div className="cal-ring" />
        <div className="cal-ring" />
      </div>
      <div className="january-cal-inner">
        <div className="january-cal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px' }}>
          <button type="button" onClick={onPrevious} aria-label="Mes anterior" style={{ background: 'none', border: 'none', color: 'inherit', fontSize: '1rem', cursor: 'pointer' }}>
            ‹
          </button>
          <span aria-live="polite">{calendar.title}</span>
          <button type="button" onClick={onNext} aria-label="Mes siguiente" style={{ background: 'none', border: 'none', color: 'inherit', fontSize: '1rem', cursor: 'pointer' }}>
            ›
          </button>
        </div>
        <div className="january-cal-grid" role="grid" aria-label={`${calendar.title} ${calendar.year}`}>
          {/* Celdas vacías (null) antes del día 1 y luego un botón por día; los días con citas se marcan. */}
          {calendar.cells.map((cell, index) =>
            cell ? (
              <button
                key={cell.isoDate}
                type="button"
                role="gridcell"
                aria-selected={cell.isoDate === selectedDate}
                aria-label={`${cell.day} de ${calendar.title}${markedDates.includes(cell.isoDate) ? ', con recordatorio' : ''}`}
                className={`january-cell${cell.isoDate === selectedDate ? ' selected' : ''}${markedDates.includes(cell.isoDate) ? ' has-reminder' : ''}`}
                style={{ background: 'none', borderTop: 'none', borderLeft: 'none', fontFamily: 'inherit' }}
                onClick={() => onSelect(cell.isoDate)}
              >
                <span className="january-day-num">{cell.day}</span>
              </button>
            ) : (
              <div key={`empty-${index}`} className="january-cell" aria-hidden="true" />
            ),
          )}
        </div>
      </div>
    </div>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/ReminderCard.tsx` (31 líneas)

```tsx
/**
 * HU 06 · Tarjeta de un recordatorio guardado.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { IMAGES } from '../styles/assets';
import type { Reminder } from '../types';
import { ImageSlot } from './ImageSlot';

/** Propiedades (props) del componente ReminderCard. */
export interface ReminderCardProps {
  /** Recordatorio a mostrar (hora, descripción y lugar). */
  reminder: Reminder;
}

/** Tarjeta gris de recordatorio (reminder-figma-card). */
export function ReminderCard({ reminder }: ReminderCardProps) {
  return (
    <article className="reminder-figma-card" aria-label={reminder.title}>
      <div className="driver-col" style={{ alignItems: 'flex-start' }}>
        <ImageSlot className="driver-avatar-slot" src={IMAGES.remindersBanner} alt="" />
        <div className="reminder-time-label">{reminder.time}</div>
      </div>
      <div className="reminder-right-col">
        <div className="transport-title">{reminder.title}</div>
        {/* El lugar es opcional: solo se pinta si existe. */}
        {reminder.place ? <div className="reminder-place">📍 {reminder.place}</div> : null}
      </div>
    </article>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/ReminderForm.tsx` (74 líneas)

```tsx
/**
 * HU 06 · Formulario para agregar un recordatorio.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useState, type FormEvent } from 'react';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { IMAGES } from '../styles/assets';
import type { ReminderInput } from '../types';
import { FormAlert } from './FormAlert';
import { ImageSlot } from './ImageSlot';

/** Propiedades (props) del componente ReminderForm. */
export interface ReminderFormProps {
  /** Fecha seleccionada en el calendario (YYYY-MM-DD). */
  date: string;
  /** Guarda el recordatorio; las validaciones las hace ReminderService. */
  onSubmit: (input: ReminderInput) => Promise<void>;
}

/** Tarjeta "Agregar Recordatorio" del prototipo, convertida en formulario (RQF 07). */
export function ReminderForm({ date, onSubmit }: ReminderFormProps) {
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  // Hora por defecto 09:00.
  const [time, setTime] = useState('09:00');
  const submit = useAsyncAction(onSubmit);

  // Envía fecha, hora, descripción y lugar; los errores se muestran con FormAlert.
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await submit.run({ date, time, title, place });
  };

  return (
    <form className="reminder-figma-card" onSubmit={handleSubmit} noValidate aria-label="Agregar recordatorio">
      <div className="driver-col" style={{ alignItems: 'flex-start' }}>
        <ImageSlot className="driver-avatar-slot" src={IMAGES.remindersBanner} alt="" />
        <label className="sr-only" htmlFor="reminder-time">
          Hora
        </label>
        <input id="reminder-time" type="time" className="figma-input" style={{ height: 30, fontSize: '0.66rem', padding: '0 6px' }} value={time} onChange={(e) => setTime(e.target.value)} />
      </div>
      <div className="reminder-right-col">
        <label className="sr-only" htmlFor="reminder-title">
          Descripción del recordatorio
        </label>
        <input
          id="reminder-title"
          className="figma-input"
          style={{ height: 34, fontSize: '0.7rem' }}
          placeholder="Ej: Cita Veterinaria Bruno en veterinaria Perritos"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <label className="sr-only" htmlFor="reminder-place">
          Lugar de la cita
        </label>
        <input
          id="reminder-place"
          className="figma-input"
          style={{ height: 34, fontSize: '0.7rem' }}
          placeholder="Lugar: Veterinaria Perritos, Cra. 8 #20-15"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
        />
        <FormAlert message={submit.error?.message} />
        <button type="submit" className="btn-vet-pill" style={{ padding: '6px 18px' }} disabled={submit.isPending}>
          {submit.isPending ? 'Guardando…' : 'Agregar Recordatorio'}
        </button>
      </div>
    </form>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/RemindersView.tsx` (63 líneas)

```tsx
/**
 * HU 06 · Pantalla "Calendario y Recordatorios".
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useMemo, useState } from 'react';
import { IMAGES } from '../styles/assets';
import { MonthCalendar, type Reminder, type ReminderInput } from '../types';
import { ImageSlot } from './ImageSlot';
import { ReminderCalendar } from './ReminderCalendar';
import { ReminderCard } from './ReminderCard';
import { ReminderForm } from './ReminderForm';

/** Propiedades (props) del componente RemindersView. */
export interface RemindersViewProps {
  /** Recordatorios del usuario. */
  reminders: Reminder[];
  /** Agrega un recordatorio. */
  onAdd: (input: ReminderInput) => Promise<void>;
  /** Fecha inicial (inyectable para pruebas). */
  today?: Date;
}

/** Contenido de "Calendario y Recordatorios" (calendario.html — HU 06). */
export function RemindersView({ reminders, onAdd, today }: RemindersViewProps) {
  const [initialDay] = useState(() => today ?? new Date());
  // Mes visible; arranca en el mes actual.
  const [calendar, setCalendar] = useState(() => MonthCalendar.fromDate(initialDay));
  const [selectedDate, setSelectedDate] = useState(() => MonthCalendar.toIso(initialDay));
  // Días que tienen al menos un recordatorio (para marcarlos en el calendario).
  const markedDates = useMemo(() => reminders.map((r) => r.date), [reminders]);
  // Recordatorios del día seleccionado.
  const ofDay = reminders.filter((r) => r.date === selectedDate);

  return (
    <>
      <section className="transport-banner">
        <div className="transport-banner-title">
          Calendario y<br />
          Recordatorios
        </div>
        <ImageSlot className="cal-banner-pet" src={IMAGES.remindersBanner} alt="Mascota en el baño" />
      </section>
      <section style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <ReminderCalendar
          calendar={calendar}
          selectedDate={selectedDate}
          markedDates={markedDates}
          onSelect={setSelectedDate}
          onPrevious={() => setCalendar((c) => c.previous())}
          onNext={() => setCalendar((c) => c.next())}
        />
        <div className="reminder-list" aria-label="Recordatorios del día">
          {ofDay.map((reminder) => (
            <ReminderCard key={reminder.id} reminder={reminder} />
          ))}
        </div>
        {/* La key reinicia el formulario al cambiar de día. */}
        <ReminderForm key={selectedDate} date={selectedDate} onSubmit={onAdd} />
      </section>
    </>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/ServiceTabs.tsx` (34 líneas)

```tsx
/**
 * HU 07 · Navegación: pestañas de servicios.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { NavLink } from 'react-router-dom';

/** Pestaña de navegación. */
export interface ServiceTab {
  /** Ruta de destino. */
  to: string;
  /** Texto visible. */
  label: string;
}

/** Propiedades (props) del componente ServiceTabs. */
export interface ServiceTabsProps {
  /** Pestañas a mostrar. */
  tabs: readonly ServiceTab[];
}

/** Barra de 4 pestañas del prototipo (figma-tabs-row). */
export function ServiceTabs({ tabs }: ServiceTabsProps) {
  return (
    <nav className="figma-tabs-row" aria-label="Servicios">
      {/* NavLink marca la pestaña activa según la ruta actual. */}
      {tabs.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end className={({ isActive }) => `figma-tab-btn${isActive ? ' active' : ''}`}>
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/StatusScreen.tsx` (47 líneas)

```tsx
/**
 * Pantallas de estado y confirmación (registro exitoso, historial guardado, contraseña guardada).
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import type { ReactNode } from 'react';

/** Propiedades (props) del componente StatusScreen. */
export interface StatusScreenProps {
  /** Mensaje principal. */
  title: string;
  /** Mensaje secundario opcional. */
  message?: string;
  /** Cabecera naranja (AppHeader) en las pantallas de estado con sesión. */
  header?: ReactNode;
  /** Texto del enlace de acción. */
  actionLabel?: string;
  /** Acción del enlace. */
  onAction?: () => void;
  /** Botón circular inferior (HomeIconLink). */
  footer?: ReactNode;
  /** Muestra un indicador de carga. */
  loading?: boolean;
}

/**
 * Pantallas de estado del prototipo (estado-registro, estado-historial, estado-clave)
 * y estado de carga/configuración de la app.
 */
export function StatusScreen({ title, message, header, actionLabel, onAction, footer, loading = false }: StatusScreenProps) {
  return (
    <main className="android-frame">
      {header}
      <section className="figma-status-body" aria-live="polite">
        {loading ? <div className="spinner" role="progressbar" aria-label="Cargando" /> : null}
        <h1 className="figma-status-msg">{title}</h1>
        {message ? <p className="figma-status-msg" style={{ fontWeight: 500 }}>{message}</p> : null}
        {actionLabel && onAction ? (
          <button type="button" className="figma-status-link" style={{ background: 'none', border: 'none' }} onClick={onAction}>
            {actionLabel}
          </button>
        ) : null}
      </section>
      {footer ? <footer className="figma-bottom-home">{footer}</footer> : null}
    </main>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/TextAreaField.tsx` (33 líneas)

```tsx
/**
 * Campo de texto multilínea accesible.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useId, type TextareaHTMLAttributes } from 'react';

/** Propiedades (props) del componente TextAreaField. */
export interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  /** Etiqueta accesible (también se usa como placeholder). */
  label: string;
  /** Mensaje de error del campo. */
  error?: string;
}

/** Área de texto del prototipo (figma-textarea), usada en "Breve Historia Clínica". */
export function TextAreaField({ label, error, placeholder, ...props }: TextAreaFieldProps) {
  // Id único para enlazar etiqueta, campo y mensaje de error.
  const id = useId();
  return (
    <div className="field">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <textarea id={id} className="figma-textarea" placeholder={placeholder ?? label} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      {error ? (
        <span id={`${id}-error`} className="field-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/TextField.tsx` (87 líneas)

```tsx
/**
 * Campo de texto accesible con el estilo del prototipo.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useId, useState, type InputHTMLAttributes } from 'react';

/** Propiedades (props) del componente TextField. */
export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  /** Etiqueta accesible (también se usa como placeholder). */
  label: string;
  /** Mensaje de error del campo. */
  error?: string;
  /** Texto de ayuda opcional. */
  hint?: string;
}

/**
 * Input crema del prototipo (figma-input): placeholder visible y etiqueta accesible oculta.
 * Si es de tipo contraseña, muestra a la derecha un botón con ojo para ver u ocultar lo escrito,
 * así el usuario no escribe a ciegas (Login, Registro y Recuperar lo heredan automáticamente).
 */
export function TextField({ label, error, hint, placeholder, type, ...inputProps }: TextFieldProps) {
  const id = useId();
  // true cuando el usuario pidió ver la contraseña.
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  // El lector de pantalla anuncia el error o, si no hay, la ayuda.
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const input = (
    <input
      id={id}
      className="figma-input"
      type={isPassword && revealed ? 'text' : type}
      placeholder={placeholder ?? label}
      aria-invalid={Boolean(error)}
      aria-describedby={describedBy}
      {...inputProps}
    />
  );

  return (
    <div className="field">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      {isPassword ? (
        <div className="password-field">
          {input}
          <button
            type="button"
            className="password-toggle"
            aria-label={revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={revealed}
            aria-controls={id}
            onClick={() => setRevealed((value) => !value)}
          >
            <EyeIcon crossed={revealed} />
          </button>
        </div>
      ) : (
        input
      )}
      {error ? (
        <span id={`${id}-error`} className="field-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-hint`} className="field-hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

/** Ícono de ojo (abierto = mostrar, tachado = ocultar), dibujado en SVG para no depender de imágenes. */
function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
      {crossed ? <line x1="3" y1="3" x2="21" y2="21" /> : null}
    </svg>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/TransportCard.tsx` (43 líneas)

```tsx
/**
 * HU 04 · Tarjeta de un transportador.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { Money, type TransportOption } from '../types';
import { ImageSlot } from './ImageSlot';

/** Propiedades (props) del componente TransportCard. */
export interface TransportCardProps {
  /** Transportador a mostrar. */
  option: TransportOption;
  /** true si el usuario ya solicitó este servicio. */
  requested: boolean;
  /** Solicita el servicio. */
  onRequest: (optionId: string) => void;
}

/** Tarjeta de transporte (transport-card) con botón "Solicitar" (HU 04). */
export function TransportCard({ option, requested, onRequest }: TransportCardProps) {
  return (
    <article className="transport-card" aria-label={option.description}>
      <div className="transport-card-main">
        <div className="driver-col">
          <ImageSlot className="driver-avatar-slot" src={option.driverImage} alt={option.driverName} />
          <div className="food-rating-row">
            {option.rating.toFixed(1)} <span>★★★★★</span>
          </div>
        </div>
        <div className="transport-mid-col">
          <div className="transport-title">{option.description}</div>
          <div className="food-price-pill">Desde {Money.format(option.priceFrom)}</div>
          {/* Tras solicitar, el botón queda deshabilitado con "✓ Solicitado". */}
          <button type="button" className="btn-vet-pill" disabled={requested} onClick={() => onRequest(option.id)}>
            {requested ? '✓ Solicitado' : 'Solicitar'}
          </button>
        </div>
        <ImageSlot className="transport-vehicle-slot" src={option.vehicleImage} alt={option.vehicle === 'van' ? 'Vehículo van' : 'Motocicleta'} />
      </div>
      <div className="transport-amenities">{option.amenities.join(', ')}</div>
    </article>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/TransportView.tsx` (37 líneas)

```tsx
/**
 * HU 04 · Pantalla "Servicio de Transporte".
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { IMAGES } from '../styles/assets';
import type { TransportOption } from '../types';
import { ImageSlot } from './ImageSlot';
import { TransportCard } from './TransportCard';

/** Propiedades (props) del componente TransportView. */
export interface TransportViewProps {
  /** Transportadores disponibles. */
  options: TransportOption[];
  /** Ids ya solicitados por el usuario. */
  requestedIds: string[];
  /** Solicita un transportador. */
  onRequest: (optionId: string) => void;
}

/** Contenido de "Transporte Disponible" (transporte.html — HU 04 / RQF 04). */
export function TransportView({ options, requestedIds, onRequest }: TransportViewProps) {
  return (
    <>
      <section className="transport-banner">
        <div className="transport-banner-title">Servicio de Transporte</div>
        <ImageSlot className="transport-banner-icon" src={IMAGES.vanIcon} alt="Icono transporte" />
      </section>
      <section className="transport-list-box" aria-label="Opciones de transporte">
        <div className="transport-count-title">Transporte ({options.length} Opciones)</div>
        {options.map((option) => (
          <TransportCard key={option.id} option={option} requested={requestedIds.includes(option.id)} onRequest={onRequest} />
        ))}
      </section>
    </>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/VerifyEmailForm.tsx` (72 líneas)

```tsx
/**
 * HU 01 · Verificación del correo con código.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useState, type FormEvent } from 'react';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { AuthValidator } from '../services';
import { IMAGES } from '../styles/assets';
import { AuthScene } from './AuthScene';
import { Button } from './Button';
import { FormAlert } from './FormAlert';
import { HomeIconLink } from './HomeIconLink';
import { TextField } from './TextField';

/** Propiedades (props) del componente VerifyEmailForm. */
export interface VerifyEmailFormProps {
  /** Correo al que se envió el código (se muestra en el mensaje). */
  email?: string;
  /** Verifica el código. */
  onSubmit: (code: string) => Promise<void>;
  /** Ruta para volver al Login. */
  loginHref: string;
}

/** Paso intermedio del registro exigido por Clerk: código de 6 dígitos enviado al correo. */
export function VerifyEmailForm({ email, onSubmit, loginHref }: VerifyEmailFormProps) {
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const submit = useAsyncAction(onSubmit);

  // El código debe tener 6 dígitos antes de enviarse.
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const issue = AuthValidator.validateCode(code);
    setCodeError(issue);
    if (issue) return;
    await submit.run(code);
  };

  return (
    <>
      <AuthScene illustration={IMAGES.registerIllustration} illustrationAlt="Ilustración registro Pet-Care" style={{ minHeight: 390 }}>
        <form className="overlay-form" onSubmit={handleSubmit} noValidate aria-label="Verificar correo">
          <FormAlert tone="success" message={email ? `Enviamos un código a ${email}.` : 'Enviamos un código a tu correo.'} />
          <FormAlert message={submit.error?.message} />
          <TextField
            label="Código de verificación"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={AuthValidator.CODE_LENGTH}
            value={code}
            onChange={(e) => {
              // Solo se aceptan dígitos.
              setCode(e.target.value.replace(/\D/g, ''));
              setCodeError(undefined);
            }}
            error={codeError}
          />
          <div>
            <Button type="submit" isLoading={submit.isPending} loadingText="Verificando…">
              Verificar
            </Button>
          </div>
        </form>
      </AuthScene>
      <div className="auth-links">
        <HomeIconLink to={loginHref} title="Volver al Login" />
      </div>
    </>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/VeterinariesView.tsx` (43 líneas)

```tsx
/**
 * HU 03 · Pantalla Home "Veterinarias disponibles".
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { IMAGES } from '../styles/assets';
import type { Veterinary, VeterinaryFilter } from '../types';
import { ImageSlot } from './ImageSlot';
import { VeterinaryCard } from './VeterinaryCard';
import { VeterinaryFilters } from './VeterinaryFilters';

/** Propiedades (props) del componente VeterinariesView. */
export interface VeterinariesViewProps {
  /** Filtros actuales. */
  filter: VeterinaryFilter;
  /** Cambia los filtros. */
  onFilterChange: (filter: VeterinaryFilter) => void;
  /** Veterinarias filtradas por VeterinarySearch. */
  results: Veterinary[];
}

/** Contenido del Home "Veterinarias disponibles" (home.html — HU 03). */
export function VeterinariesView({ filter, onFilterChange, results }: VeterinariesViewProps) {
  return (
    <>
      <VeterinaryFilters filter={filter} onChange={onFilterChange} />
      <section className="figma-map-section">
        <div className="figma-map-header">Veterinarias Encontradas</div>
        {/* Mapa de ubicación de las veterinarias (imagen del prototipo). */}
        <ImageSlot className="figma-map-frame" src={IMAGES.vetsMap} alt="Mapa de veterinarias en Pereira" />
      </section>
      <section className="figma-results-wrapper" aria-live="polite">
        <div className="figma-results-title">
          Resultados ({results.length} {results.length === 1 ? 'Veterinaria' : 'Veterinarias'})
        </div>
        {results.length === 0 ? <p className="empty-state">No hay veterinarias con esos filtros. Prueba ampliar la distancia o quitar "Abierto Ahora".</p> : null}
        {results.map((vet) => (
          <VeterinaryCard key={vet.id} vet={vet} />
        ))}
      </section>
    </>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/VeterinaryCard.tsx` (57 líneas)

```tsx
/**
 * HU 03 · Tarjeta de una veterinaria.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import { useState } from 'react';
import { Money, VeterinarySearch, type Veterinary } from '../types';
import { ImageSlot } from './ImageSlot';

/** Propiedades (props) del componente VeterinaryCard. */
export interface VeterinaryCardProps {
  /** Veterinaria a mostrar. */
  vet: Veterinary;
}

/** Tarjeta de resultado de veterinaria (vet-result-card). */
export function VeterinaryCard({ vet }: VeterinaryCardProps) {
  // Despliega dirección, teléfono, tarifa y días de atención.
  const [showDetails, setShowDetails] = useState(false);
  const detailsId = `${vet.id}-detalles`;
  return (
    <article className="vet-result-card" aria-label={vet.name}>
      <div className="vet-card-top">
        <ImageSlot className="vet-photo-slot" src={vet.image} alt={vet.name} />
        <div className="vet-details-col">
          <div className="vet-name">{vet.name}</div>
          <div className="vet-stars">
            ★★★★★ <span>{vet.rating.toFixed(1)}</span>
          </div>
          <div className="vet-hours-row">
            <span>{VeterinarySearch.scheduleLabel(vet)}</span>
            <span>{vet.distanceKm} kms</span>
          </div>
        </div>
      </div>
      {showDetails ? (
        <div id={detailsId} className="vet-details-extra">
          <div>📍 {vet.address}</div>
          <div>📞 {vet.phone}</div>
          <div>
            Consulta: {Money.format(vet.consultPrice)} ({VeterinarySearch.priceLevel(vet) === 'premium' ? 'Premium' : 'Económico'})
          </div>
          <div>{vet.openWeekends || vet.open24h ? 'Atiende fines de semana' : 'Lunes a viernes'}</div>
        </div>
      ) : null}
      <div className="vet-card-actions">
        <button type="button" className="btn-vet-pill" aria-expanded={showDetails} aria-controls={detailsId} onClick={() => setShowDetails((v) => !v)}>
          {showDetails ? 'Ocultar Detalles' : 'Ver Detalles'}
        </button>
        {/* "Como Llegar" abre Google Maps con la ruta. */}
        <a className="btn-vet-pill" href={VeterinarySearch.directionsUrl(vet)} target="_blank" rel="noopener noreferrer">
          Como Llegar
        </a>
      </div>
    </article>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/components/VeterinaryFilters.tsx` (88 líneas)

```tsx
/**
 * HU 03 · Panel de filtros de veterinarias.
 * Componente de vista (React). Solo presenta datos y delega las reglas de negocio en las clases de dominio.
 */

import type { PriceLevel, VeterinaryFilter } from '../types';

/** Propiedades (props) del componente VeterinaryFilters. */
export interface VeterinaryFiltersProps {
  /** Filtros actuales. */
  filter: VeterinaryFilter;
  /** Notifica el filtro modificado. */
  onChange: (filter: VeterinaryFilter) => void;
}

/** Casillas de horario de atención. */
const SCHEDULE_OPTIONS = [
  { key: 'openNow', label: 'Abierto Ahora' },
  { key: 'open24h', label: '24 Horas' },
  { key: 'weekends', label: 'Fines de Semana' },
] as const;

/** Botones de rango de precio. */
const PRICE_OPTIONS: { level: PriceLevel; label: string }[] = [
  { level: 'economico', label: 'Económico' },
  { level: 'premium', label: 'Premium' },
];

/** Panel naranja de filtros del Home (distancia, horario y precio — RQF 03). */
export function VeterinaryFilters({ filter, onChange }: VeterinaryFiltersProps) {
  // Activa o desactiva un nivel de precio sin modificar el filtro original (inmutabilidad).
  const togglePrice = (level: PriceLevel) => {
    const levels = filter.priceLevels.includes(level) ? filter.priceLevels.filter((l) => l !== level) : [...filter.priceLevels, level];
    onChange({ ...filter, priceLevels: levels });
  };

  return (
    <section className="figma-filter-panel" aria-label="Filtros de búsqueda de veterinarias">
      <div>
        <label className="filter-col-title" htmlFor="vet-distance" style={{ display: 'block' }}>
          Filtros de Búsqueda de Veterinarias
          <br />
          Distancia Máxima (Kms)
        </label>
        <input
          id="vet-distance"
          type="range"
          className="filter-range-input"
          min={1}
          max={50}
          value={filter.maxDistanceKm}
          onChange={(e) => onChange({ ...filter, maxDistanceKm: Number(e.target.value) })}
        />
        <div className="filter-range-labels">
          <span>1 - {filter.maxDistanceKm} kms</span>
          <span>1 - 50 kms</span>
        </div>
      </div>

      <div>
        <div className="filter-col-title">Horario de Atención</div>
        <div className="filter-check-list">
          {SCHEDULE_OPTIONS.map((option) => (
            <label key={option.key} className="filter-check-item">
              <input type="checkbox" checked={filter[option.key]} onChange={() => onChange({ ...filter, [option.key]: !filter[option.key] })} />
              <span className={`filter-dot${filter[option.key] ? ' checked' : ''}`} aria-hidden="true" />
              <span className="filter-tag-gray">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="filter-col-title">Rango de Precios</div>
        <div className="filter-check-list" style={{ gap: 10 }}>
          {PRICE_OPTIONS.map((option) => {
            const selected = filter.priceLevels.includes(option.level);
            return (
              <button key={option.level} type="button" className={`filter-tag-gray${selected ? ' selected' : ''}`} aria-pressed={selected} onClick={() => togglePrice(option.level)}>
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
```

### A.9 Aplicación (`src/App.tsx`, `src/main.tsx`)

**Archivo:** `EntregaFinalPetCare/src/App.tsx` (247 líneas)

```tsx
/**
 * Componente raíz de la aplicación PetCare: rutas y flujo de usuario de las HU 01 a HU 07.
 * Actúa como controlador de la vista: conecta hooks (estado y servicios POO) con los componentes de pantalla.
 */

import { AuthenticateWithRedirectCallback } from '@clerk/react';
import { useCallback, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { AuthLayout } from './components/AuthLayout';
import { FoodView } from './components/FoodView';
import { ForgotPasswordForm } from './components/ForgotPasswordForm';
import { HomeIconLink } from './components/HomeIconLink';
import { InternalLayout } from './components/InternalLayout';
import { LoginForm } from './components/LoginForm';
import { PetForm } from './components/PetForm';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicOnlyRoute } from './components/PublicOnlyRoute';
import { RegisterForm } from './components/RegisterForm';
import { RemindersView } from './components/RemindersView';
import { StatusScreen } from './components/StatusScreen';
import { TransportView } from './components/TransportView';
import { VerifyEmailForm } from './components/VerifyEmailForm';
import { VeterinariesView } from './components/VeterinariesView';
import {
  AUTH_ROUTES,
  useAsyncAction,
  useAuth,
  useCatalog,
  useFoodCatalog,
  usePets,
  useReminders,
  useTransport,
  useVeterinarySearch,
} from './hooks';
import type { PasswordResetData, PetInput, ReminderInput, SignInCredentials, SignUpData } from './types';

/** Pestañas del prototipo (figma-tabs-row). */
const SERVICE_TABS = [
  { to: AUTH_ROUTES.home, label: 'Veterinarias disponibles' },
  { to: AUTH_ROUTES.food, label: 'Alimento de Mascotas' },
  { to: AUTH_ROUTES.transport, label: 'Transporte Disponible' },
  { to: AUTH_ROUTES.reminders, label: 'Recordatorios' },
] as const;

/**
 * Página raíz: une los hooks (estado y servicios) con los componentes y define el user flow:
 * Login ⇄ Registrarse → Verificar → Mascota → Registro exitoso → Home (Veterinarias)
 * Recuperar → Contraseña guardada → Home · Recordatorio → Historial guardado → Home.
 */
export default function App() {
  const { service, isLoaded, isSignedIn, user, mode, notice } = useAuth();
  // Navegación programática entre pantallas (HU 07).
  const navigate = useNavigate();
  const location = useLocation();
  // Id del usuario autenticado: todos los recursos (mascotas, recordatorios, solicitudes) son por propietario.
  const ownerId = user?.id ?? null;

  // Módulos de servicio: catálogo (HU 03-05), transporte (HU 04), recordatorios (HU 06) y mascotas (HU 02).
  const catalog = useCatalog();
  const vetSearch = useVeterinarySearch(catalog.veterinaries);
  const food = useFoodCatalog(catalog.foods);
  const transport = useTransport(ownerId);
  const reminders = useReminders(ownerId);
  const pets = usePets(ownerId);

  // Estado de sesión que usan las guardias de rutas.
  const guard = { isLoaded, isSignedIn };
  const goHome = () => navigate(AUTH_ROUTES.home, { replace: true });

  // ---------- Autenticación ----------
  // HU 01: inicia sesión y vuelve a la ruta que el usuario intentaba abrir (o al Home).
  const handleSignIn = useCallback(
    async (credentials: SignInCredentials) => {
      await service.signIn(credentials);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? AUTH_ROUTES.home, { replace: true });
    },
    [service, navigate, location.state],
  );

  // HU 01: registra la cuenta; si hay que verificar el correo, pasa a la pantalla del código.
  const handleSignUp = useCallback(
    async (data: SignUpData) => {
      const outcome = await service.signUp(data);
      if (outcome === 'needs_email_verification') navigate(AUTH_ROUTES.verifyEmail, { state: { email: data.email } });
      else navigate(AUTH_ROUTES.petRegister, { replace: true });
    },
    [service, navigate],
  );

  // HU 01: verifica el código y continúa con el registro de la mascota (HU 02).
  const handleVerify = useCallback(
    async (code: string) => {
      await service.verifyEmail(code);
      navigate(AUTH_ROUTES.petRegister, { replace: true });
    },
    [service, navigate],
  );

  // HU 01: restablece la contraseña y muestra la confirmación.
  const handleReset = useCallback(
    async (data: PasswordResetData) => {
      await service.resetPassword(data);
      navigate(AUTH_ROUTES.passwordSaved, { replace: true });
    },
    [service, navigate],
  );

  // HU 07: botón "Salir" de la cabecera.
  const signOut = useAsyncAction(async () => {
    await service.signOut();
    navigate(AUTH_ROUTES.login, { replace: true });
  });

  // ---------- Módulos de servicios ----------
  // HU 02: registra la mascota y muestra "Tu Registro ha sido Exitoso".
  const handlePet = useCallback(
    async (input: PetInput) => {
      await pets.registerPet(input);
      navigate(AUTH_ROUTES.registerSuccess, { replace: true });
    },
    [pets, navigate],
  );

  // HU 06: guarda el recordatorio y muestra "Historial guardado".
  const handleReminder = useCallback(
    async (input: ReminderInput) => {
      await reminders.addReminder(input);
      navigate(AUTH_ROUTES.historySaved);
    },
    [reminders, navigate],
  );

  // ---------- Composición de pantallas ----------
  /** En modo demostración no hay correo real: el código se muestra en pantalla. */
  const demoNotice = notice ? (
    <p className="demo-notice" role="status">
      {notice}
    </p>
  ) : null;

  // Plantilla de página pública (Login, Registro, Recuperar…): redirige si ya hay sesión.
  const publicPage = (title: string, content: ReactNode, redirectTo: string = AUTH_ROUTES.home) => (
    <PublicOnlyRoute {...guard} redirectTo={redirectTo}>
      <AuthLayout title={title}>{content}</AuthLayout>
    </PublicOnlyRoute>
  );

  // Plantilla de página interna protegida: cabecera, pestañas, contenido y botón Home (HU 07).
  const internalPage = (content: ReactNode, showHome = true) => (
    <ProtectedRoute {...guard} redirectTo={AUTH_ROUTES.login}>
      <InternalLayout
        user={user}
        tabs={SERVICE_TABS}
        onSignOut={() => void signOut.run()}
        isSigningOut={signOut.isPending}
        homeHref={showHome ? AUTH_ROUTES.home : undefined}
      >
        {content}
      </InternalLayout>
    </ProtectedRoute>
  );

  // Plantilla de las pantallas de confirmación del prototipo.
  const statusPage = (title: string) => (
    <ProtectedRoute {...guard} redirectTo={AUTH_ROUTES.login}>
      <StatusScreen
        header={<AppHeader user={user} />}
        title={title}
        actionLabel="Ir a página de Servicios"
        onAction={goHome}
        footer={<HomeIconLink to={AUTH_ROUTES.home} title="Volver al Home" />}
      />
    </ProtectedRoute>
  );

  return (
    <Routes>
      {/* ---------- HU 01: acceso (rutas públicas) ---------- */}
      <Route
        path={AUTH_ROUTES.login}
        element={publicPage(
          'Bienvenido a tu app de mascotas',
          <LoginForm onSubmit={handleSignIn} onGoogle={() => service.signInWithOAuth('google')} registerHref={AUTH_ROUTES.register} forgotPasswordHref={AUTH_ROUTES.forgotPassword} />,
        )}
      />
      <Route path={AUTH_ROUTES.register} element={publicPage('Registrarse', <RegisterForm onSubmit={handleSignUp} loginHref={AUTH_ROUTES.login} />)} />
      <Route
        path={AUTH_ROUTES.verifyEmail}
        element={publicPage(
          'Verifica tu correo',
          <>
            {demoNotice}
            <VerifyEmailForm email={(location.state as { email?: string } | null)?.email} onSubmit={handleVerify} loginHref={AUTH_ROUTES.login} />
          </>,
          AUTH_ROUTES.petRegister,
        )}
      />
      <Route
        path={AUTH_ROUTES.forgotPassword}
        element={publicPage(
          'Recuperar Contraseña',
          <>
            {demoNotice}
            <ForgotPasswordForm onRequestCode={(email) => service.requestPasswordReset(email)} onReset={handleReset} loginHref={AUTH_ROUTES.login} />
          </>,
          AUTH_ROUTES.passwordSaved,
        )}
      />
      {/* ---------- HU 02: registro de mascota (requiere sesión) ---------- */}
      <Route
        path={AUTH_ROUTES.petRegister}
        element={
          <ProtectedRoute {...guard} redirectTo={AUTH_ROUTES.login}>
            <AuthLayout title="Cuéntanos sobre tu mascota">
              <PetForm onSubmit={handlePet} homeHref={AUTH_ROUTES.home} />
            </AuthLayout>
          </ProtectedRoute>
        }
      />
      {/* Retorno del inicio de sesión con Google (solo en modo Clerk) */}
      {mode === 'clerk' && (
        <Route path={AUTH_ROUTES.ssoCallback} element={<AuthenticateWithRedirectCallback signInFallbackRedirectUrl={AUTH_ROUTES.home} signUpFallbackRedirectUrl={AUTH_ROUTES.petRegister} />} />
      )}

      {/* ---------- Pantallas de confirmación ---------- */}
      <Route path={AUTH_ROUTES.registerSuccess} element={statusPage('Tu Registro ha sido Exitoso')} />
      <Route path={AUTH_ROUTES.passwordSaved} element={statusPage('Contraseña Guardada con Éxito')} />
      <Route path={AUTH_ROUTES.historySaved} element={statusPage('El historial de tu mascota fue guardado con éxito')} />

      {/* ---------- HU 03 a HU 06: servicios (rutas protegidas con navegación HU 07) ---------- */}
      <Route path={AUTH_ROUTES.home} element={internalPage(<VeterinariesView filter={vetSearch.filter} onFilterChange={vetSearch.setFilter} results={vetSearch.results} />, false)} />
      <Route
        path={AUTH_ROUTES.food}
        element={internalPage(
          <FoodView filter={food.filter} onFilterChange={food.setFilter} products={food.products} cartCount={food.cart.count} cartTotal={food.cartTotal} onAdd={food.addToCart} />,
        )}
      />
      <Route path={AUTH_ROUTES.transport} element={internalPage(<TransportView options={catalog.transportOptions} requestedIds={transport.requestedIds} onRequest={(id) => void transport.request(id)} />)} />
      <Route path={AUTH_ROUTES.reminders} element={internalPage(<RemindersView reminders={reminders.reminders} onAdd={handleReminder} />)} />

      {/* Cualquier ruta desconocida vuelve al Home */}
      <Route path="*" element={<Navigate to={AUTH_ROUTES.home} replace />} />
    </Routes>
  );
}
```

**Archivo:** `EntregaFinalPetCare/src/main.tsx` (67 líneas)

```tsx
/**
 * Punto de entrada del frontend (raíz de composición de React).
 * Elige el modo de autenticación (Clerk o demostración), crea los proveedores de sesión y servicios
 * e inyecta las dependencias antes de montar la aplicación.
 */
import { ClerkFailed, ClerkProvider } from '@clerk/react';
import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { StatusScreen } from './components/StatusScreen';
import { AUTH_ROUTES } from './hooks';
import { ClerkSessionProvider, DemoSessionProvider, ServicesProvider } from './providers';
import { DemoAuthService } from './services';
import './styles/global.css';

/** URL base del backend. Vite (dev) y el servidor de producción la sirven en el mismo origen. */
const API_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api';

/** Publishable key de Clerk leída del archivo .env. */
const rawKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;
// Rechaza la key de ejemplo de .env.example: con ella Clerk nunca carga.
const publishableKey = rawKey && /^pk_(test|live)_/.test(rawKey) && !rawKey.includes('xxxx') ? rawKey : undefined;

/**
 * Modo de autenticación:
 *  - "clerk": producción, requiere VITE_CLERK_PUBLISHABLE_KEY e internet.
 *  - "demo":  backend simulado del repositorio; funciona sin cuenta de Clerk (evaluación).
 *  - sin definir (auto): Clerk si hay una key válida; si no, demo.
 */
const requested = import.meta.env.VITE_AUTH_MODE as string | undefined;
const mode = requested === 'demo' || (!publishableKey && requested !== 'clerk') ? 'demo' : 'clerk';

/** Árbol común a ambos modos: servicios de negocio + enrutador + aplicación. */
const app = (
  <ServicesProvider baseUrl={API_URL}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ServicesProvider>
);

/**
 * Monta la interfaz en el elemento #root en modo estricto de React.
 * @param node Árbol de componentes a mostrar.
 */
function render(node: ReactNode) {
  createRoot(document.getElementById('root')!).render(<StrictMode>{node}</StrictMode>);
}

// Modo demostración: el servicio de autenticación habla con el backend simulado.
if (mode === 'demo') {
  render(<DemoSessionProvider service={new DemoAuthService(API_URL)}>{app}</DemoSessionProvider>);
} else if (!publishableKey) {
  // Se pidió Clerk pero no hay key válida: se explica cómo configurarla.
  render(<StatusScreen title="Falta configurar Clerk" message="Pega tu Publishable key real (pk_test_...) en VITE_CLERK_PUBLISHABLE_KEY del archivo .env o usa VITE_AUTH_MODE=demo." />);
} else {
  // Modo Clerk (producción): ClerkFailed muestra un aviso si Clerk no carga.
  render(
    <ClerkProvider publishableKey={publishableKey} afterSignOutUrl={AUTH_ROUTES.login}>
      <ClerkFailed>
        <StatusScreen title="No se pudo conectar con Clerk" message="Revisa que la Publishable key sea correcta y que tengas conexión a internet." />
      </ClerkFailed>
      <ClerkSessionProvider>{app}</ClerkSessionProvider>
    </ClerkProvider>,
  );
}
```

### A.10 Backend simulado: núcleo HTTP (`server/core`)

**Archivo:** `EntregaFinalPetCare/server/core/HttpError.mjs` (49 líneas)

```javascript
// @ts-check
/**
 * Error HTTP controlado del backend simulado.
 * Los módulos lanzan HttpError y el Router lo traduce a una respuesta JSON uniforme:
 * `{ "detail": "<mensaje en español>", "code": "<código estable>" }` (mismo formato que FastAPI).
 */
export class HttpError extends Error {
  /**
   * @param {number} status Código de estado HTTP.
   * @param {string} code Código estable que la app puede interpretar.
   * @param {string} detail Mensaje legible para el usuario.
   */
  constructor(status, code, detail) {
    super(detail);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
  }

  /**
   * 400: datos inválidos.
   * @param {string} detail
   */
  static badRequest(detail, code = 'validation') {
    return new HttpError(400, code, detail);
  }

  /** 401: la ruta requiere sesión. @param {string} [detail] */
  static unauthorized(detail = 'Inicia sesión para continuar.') {
    return new HttpError(401, 'unauthorized', detail);
  }

  /**
   * 404: el recurso no existe.
   * @param {string} detail
   */
  static notFound(detail = 'Recurso no encontrado.', code = 'not_found') {
    return new HttpError(404, code, detail);
  }

  /**
   * 409: conflicto, p. ej. correo ya registrado.
   * @param {string} detail
   * @param {string} code
   */
  static conflict(detail, code = 'conflict') {
    return new HttpError(409, code, detail);
  }
}
```

**Archivo:** `EntregaFinalPetCare/server/core/RequestBody.mjs` (101 líneas)

```javascript
// @ts-check
/**
 * Backend simulado · Infraestructura HTTP: lectura y validación del cuerpo de las peticiones.
 */
import { HttpError } from './HttpError.mjs';

/**
 * Cuerpo JSON de una petición, encapsulado e inmutable.
 *
 * Responsabilidad única: leer el cuerpo de forma segura (límite de tamaño, solo objetos JSON)
 * y ofrecer métodos de validación por campo. Los módulos nunca manipulan el objeto crudo,
 * lo que equivale a los esquemas Pydantic del backend real (validación en la frontera).
 */
export class RequestBody {
  /** Tamaño máximo del cuerpo (evita abusos de memoria). */
  static MAX_BYTES = 100 * 1024;

  /**
   * Campos del JSON recibido (congelados).
   * @type {Readonly<Record<string, unknown>>}
   */
  #fields;

  /**
   * Crea el objeto a partir de un JSON ya parseado.
   * @param {Record<string, unknown>} fields
   */
  constructor(fields) {
    this.#fields = Object.freeze({ ...fields });
  }

  /**
   * Fábrica asíncrona: lee el flujo HTTP y construye el objeto.
   * @param {import('node:http').IncomingMessage} req
   * @returns {Promise<RequestBody>}
   * @throws {HttpError} 413 si excede el tamaño; 400 si no es un objeto JSON.
   */
  static async read(req) {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > RequestBody.MAX_BYTES) throw new HttpError(413, 'payload_too_large', 'La petición es demasiado grande.');
      chunks.push(chunk);
    }
    if (chunks.length === 0) return new RequestBody({});
    try {
      const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('no-object');
      return new RequestBody(parsed);
    } catch {
      throw HttpError.badRequest('El cuerpo de la petición debe ser un objeto JSON válido.');
    }
  }

  /**
   * Valor crudo de un campo (para validaciones específicas del dominio).
   * @param {string} field
   * @returns {unknown}
   */
  value(field) {
    return this.#fields[field];
  }

  /**
   * Texto del campo o cadena vacía si no es texto (sin recortar).
   * @param {string} field
   */
  string(field) {
    const value = this.#fields[field];
    return typeof value === 'string' ? value : '';
  }

  /**
   * Campo de texto obligatorio, recortado y con longitud máxima.
   * @param {string} field
   * @param {string} message Mensaje de negocio cuando falta.
   * @param {number} [max]
   * @throws {HttpError} 400 si falta o excede la longitud.
   */
  requireText(field, message, max = 200) {
    const value = this.#fields[field];
    if (typeof value !== 'string' || !value.trim()) throw HttpError.badRequest(message);
    if (value.trim().length > max) throw HttpError.badRequest(`El campo ${field} admite máximo ${max} caracteres.`);
    return value.trim();
  }

  /**
   * Campo de texto opcional (cadena vacía si no viene).
   * @param {string} field
   * @param {number} [max]
   * @throws {HttpError} 400 si no es texto o excede la longitud.
   */
  optionalText(field, max = 500) {
    const value = this.#fields[field];
    if (value === undefined || value === null) return '';
    if (typeof value !== 'string') throw HttpError.badRequest(`El campo ${field} debe ser texto.`);
    if (value.length > max) throw HttpError.badRequest(`El campo ${field} admite máximo ${max} caracteres.`);
    return value.trim();
  }
}
```

**Archivo:** `EntregaFinalPetCare/server/core/JsonResponse.mjs` (55 líneas)

```javascript
// @ts-check

/**
 * Respuesta HTTP en formato JSON (objeto valor).
 *
 * Encapsula el código de estado y el cuerpo, y sabe escribirse sobre la respuesta de Node
 * con las cabeceras de seguridad y caché adecuadas. Un 204 se envía sin cuerpo.
 */
export class JsonResponse {
  /** Código de estado HTTP. */
  #status;
  /** Cuerpo a serializar en JSON. */
  #body;

  /**
   * @param {number} status
   * @param {unknown} [body]
   */
  constructor(status, body) {
    this.#status = status;
    this.#body = body;
  }

  /**
   * Fábrica de respuestas 404 con el formato { detail, code }.
   * @param {string} detail
   * @param {string} code
   */
  static notFound(detail, code = 'not_found') {
    return new JsonResponse(404, { detail, code });
  }

  /** Código de estado HTTP de la respuesta. */
  get status() {
    return this.#status;
  }

  /**
   * Escribe la respuesta en el socket HTTP.
   * @param {import('node:http').ServerResponse} res
   */
  writeTo(res) {
    if (this.#status === 204 || this.#body === undefined) {
      res.writeHead(204).end();
      return;
    }
    const payload = JSON.stringify(this.#body);
    res.writeHead(this.#status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(payload),
      'Cache-Control': 'no-store',
    });
    res.end(payload);
  }
}
```

**Archivo:** `EntregaFinalPetCare/server/core/Router.mjs` (92 líneas)

```javascript
// @ts-check
/**
 * Backend simulado · Infraestructura HTTP: enrutador con parámetros y rutas protegidas.
 */
import { HttpError } from './HttpError.mjs';
import { JsonResponse } from './JsonResponse.mjs';

/**
 * @typedef {object} RequestContext
 * @property {import('node:http').IncomingMessage} req
 * @property {URL} url
 * @property {Record<string, string>} params  Parámetros de la ruta (p. ej. `:id`).
 * @property {import('../auth/IdentityResolver.mjs').Identity | null} identity  Usuario autenticado (si hay token).
 */

/**
 * @callback Handler
 * @param {RequestContext} ctx
 * @returns {Promise<{ status?: number, body?: unknown }> | { status?: number, body?: unknown }}
 */

/**
 * Enrutador mínimo (sin dependencias) con parámetros de ruta y rutas protegidas.
 * Equivale al APIRouter de FastAPI del backend real.
 */
export class Router {
  /** Rutas registradas (método, patrón, parámetros, manejador y si exigen sesión). @type {{ method: string, pattern: RegExp, keys: string[], handler: Handler, auth: boolean }[]} */
  #routes = [];

  /**
   * Registra una ruta.
   * @param {string} method GET | POST | PUT | DELETE
   * @param {string} path Ruta con parámetros, p. ej. `/api/mascotas/:id`
   * @param {Handler} handler
   * @param {{ auth?: boolean }} [options] `auth: true` exige un token válido (401 si falta).
   */
  add(method, path, handler, options = {}) {
    const keys = [];
    const source = path.replace(/:([a-zA-Z]+)/g, (_, key) => {
      keys.push(key);
      return '([^/]+)';
    });
    this.#routes.push({ method, pattern: new RegExp(`^${source}/?$`), keys, handler, auth: options.auth ?? false });
    return this;
  }

  /**
   * Atiende la petición si alguna ruta coincide.
   * @param {import('node:http').IncomingMessage} req
   * @param {import('node:http').ServerResponse} res
   * @param {URL} url
   * @param {(req: import('node:http').IncomingMessage) => Promise<import('../auth/IdentityResolver.mjs').Identity | null>} resolveIdentity
   * @returns {Promise<boolean>} `true` si la ruta existía.
   */
  async handle(req, res, url, resolveIdentity) {
    const sameMethod = this.#routes.filter((r) => r.method === req.method);
    for (const route of sameMethod) {
      const match = route.pattern.exec(url.pathname);
      if (!match) continue;
      const params = Object.fromEntries(route.keys.map((key, i) => [key, decodeURIComponent(match[i + 1] ?? '')]));
      try {
        const identity = await resolveIdentity(req);
        if (route.auth && !identity) throw HttpError.unauthorized();
        const result = await route.handler({ req, url, params, identity });
        new JsonResponse(result.status ?? 200, result.body).writeTo(res);
      } catch (error) {
        Router.sendError(res, error);
      }
      return true;
    }
    const pathExists = this.#routes.some((r) => r.pattern.test(url.pathname));
    if (pathExists) {
      Router.sendError(res, new HttpError(405, 'method_not_allowed', 'Método no permitido.'));
      return true;
    }
    return false;
  }

  /**
   * Convierte cualquier excepción en una respuesta JSON; los errores inesperados no filtran detalles internos.
   * @param {import('node:http').ServerResponse} res
   * @param {unknown} error
   */
  static sendError(res, error) {
    if (error instanceof HttpError) {
      new JsonResponse(error.status, { detail: error.message, code: error.code }).writeTo(res);
      return;
    }
    console.error('[petcare-api] Error inesperado:', error);
    new JsonResponse(500, { detail: 'Error interno del servidor simulado.', code: 'internal' }).writeTo(res);
  }
}
```

**Archivo:** `EntregaFinalPetCare/server/core/JsonDatabase.mjs` (92 líneas)

```javascript
// @ts-check
/**
 * Backend simulado · Persistencia: base de datos en un archivo JSON (equivale a PostgreSQL del backend real).
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/**
 * Base de datos documental mínima sobre un archivo JSON (simula PostgreSQL en el MVP).
 * - Si el archivo no existe, se crea a partir de la semilla (`seed.json`).
 * - Cada escritura es atómica (archivo temporal + rename) para no corromper datos.
 * - Con `filePath = null` trabaja solo en memoria (pruebas automatizadas).
 */
export class JsonDatabase {
  /**
   * Colecciones en memoria (users, pets, reminders…).
   * @type {Record<string, any[]>}
   */
  #data;
  /**
   * Archivo de persistencia o null en memoria.
   * @type {string | null}
   */
  #filePath;

  /**
   * @param {string | null} filePath Ruta del archivo de datos o `null` para memoria.
   * @param {Record<string, any[]>} seed Datos iniciales (catálogo del prototipo).
   */
  constructor(filePath, seed) {
    this.#filePath = filePath;
    if (filePath && existsSync(filePath)) {
      this.#data = { ...structuredClone(seed), ...JSON.parse(readFileSync(filePath, 'utf8')) };
    } else {
      this.#data = structuredClone(seed);
      this.#persist();
    }
  }

  /**
   * Devuelve una copia de la colección (la base nunca entrega referencias mutables).
   * @param {string} collection
   * @returns {any[]}
   */
  all(collection) {
    return structuredClone(this.#data[collection] ?? []);
  }

  /**
   * @param {string} collection
   * @param {(item: any) => boolean} predicate
   */
  find(collection, predicate) {
    return this.all(collection).find(predicate) ?? null;
  }

  /**
   * Inserta o reemplaza por `id`.
   * @param {string} collection
   * @param {{ id: string }} item
   */
  upsert(collection, item) {
    const items = (this.#data[collection] ??= []);
    const index = items.findIndex((existing) => existing.id === item.id);
    if (index >= 0) items[index] = structuredClone(item);
    else items.push(structuredClone(item));
    this.#persist();
    return structuredClone(item);
  }

  /**
   * Elimina los elementos que cumplan la condición; devuelve cuántos borró.
   * @param {string} collection
   * @param {(item: any) => boolean} predicate
   */
  remove(collection, predicate) {
    const items = this.#data[collection] ?? [];
    const kept = items.filter((item) => !predicate(item));
    this.#data[collection] = kept;
    this.#persist();
    return items.length - kept.length;
  }

  /** Escribe el archivo de forma atómica (archivo temporal + renombrado) para no corromper datos. */
  #persist() {
    if (!this.#filePath) return;
    mkdirSync(dirname(this.#filePath), { recursive: true });
    const tmp = `${this.#filePath}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.#data, null, 2));
    renameSync(tmp, this.#filePath);
  }
}
```

**Archivo:** `EntregaFinalPetCare/server/core/StaticFiles.mjs` (65 líneas)

```javascript
// @ts-check
/**
 * Backend simulado · Infraestructura HTTP: servidor de archivos estáticos de la app compilada (dist/).
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

/**
 * Sirve la app compilada (`dist/`) y aplica el "fallback" de SPA:
 * cualquier ruta desconocida devuelve index.html para que React Router la resuelva.
 */
export class StaticFiles {
  /** Ruta absoluta de la carpeta dist/. */
  #root;

  /**
   * Crea el servidor de estáticos.
   * @param {string} root Carpeta con el build de Vite.
   */
  constructor(root) {
    this.#root = resolve(root);
  }

  /** true si existe el build (dist/index.html) para servir la app. */
  get available() {
    return existsSync(join(this.#root, 'index.html'));
  }

  /**
   * @param {import('node:http').ServerResponse} res
   * @param {string} pathname
   */
  serve(res, pathname) {
    const requested = normalize(decodeURIComponent(pathname)).replace(/^([/\\])+/, '');
    let file = resolve(this.#root, requested);
    // Evita salir de la carpeta pública (path traversal).
    if (file !== this.#root && !file.startsWith(this.#root + sep)) file = join(this.#root, 'index.html');
    if (!existsSync(file) || statSync(file).isDirectory()) {
      // Una imagen/asset inexistente responde 404; una ruta de la app, index.html.
      if (extname(file)) {
        res.writeHead(404).end();
        return;
      }
      file = join(this.#root, 'index.html');
    }
    const type = MIME[/** @type {keyof typeof MIME} */ (extname(file).toLowerCase())] ?? 'application/octet-stream';
    const cache = file.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache';
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cache });
    createReadStream(file).pipe(res);
  }
}
```

### A.11 Backend simulado: seguridad (`server/auth`)

**Archivo:** `EntregaFinalPetCare/server/auth/PasswordHasher.mjs` (36 líneas)

```javascript
// @ts-check
/**
 * Backend simulado · Seguridad: hash de contraseñas con scrypt y sal aleatoria.
 */
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/**
 * Hash de contraseñas con scrypt + sal aleatoria (las contraseñas nunca se guardan en texto plano).
 * Formato almacenado: `scrypt$<sal hex>$<hash hex>`.
 */
export class PasswordHasher {
  static #KEY_LENGTH = 32;

  /**
   * Genera el hash "scrypt$sal$hash" de una contraseña.
   * @param {string} password
   */
  hash(password) {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, PasswordHasher.#KEY_LENGTH).toString('hex');
    return `scrypt$${salt}$${hash}`;
  }

  /**
   * Compara en tiempo constante para no filtrar información por tiempos de respuesta.
   * @param {string} password
   * @param {string} stored
   */
  verify(password, stored) {
    const [scheme, salt, hash] = stored.split('$');
    if (scheme !== 'scrypt' || !salt || !hash) return false;
    const expected = Buffer.from(hash, 'hex');
    const actual = scryptSync(password, salt, expected.length);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }
}
```

**Archivo:** `EntregaFinalPetCare/server/auth/IdentityResolver.mjs` (130 líneas)

```javascript
// @ts-check
/**
 * Backend simulado · Seguridad: resolución de la identidad del usuario a partir del token Bearer.
 * Jerarquía de clases: IdentityResolver (base abstracta) → DemoSessionResolver, ClerkJwtResolver, CompositeIdentityResolver.
 */
import { randomBytes } from 'node:crypto';

/**
 * Identidad del usuario autenticado.
 * @typedef {object} Identity
 * @property {string} userId   Identificador del propietario de los datos.
 * @property {'demo' | 'clerk'} source  Origen del token.
 */

/**
 * Clase base (abstracta) de los resolvedores de identidad.
 * Cada subclase sabe interpretar un tipo de token Bearer (polimorfismo).
 */
export class IdentityResolver {
  /**
   * Interpreta el token y devuelve la identidad, o null si este resolvedor no lo reconoce.
   * Método abstracto: cada subclase lo implementa.
   * @param {string} _token
   * @returns {Identity | null}
   */
  resolve(_token) {
    throw new Error('IdentityResolver.resolve() es abstracto');
  }

  /**
   * Extrae el token de la cabecera `Authorization: Bearer <token>`.
   * @param {import('node:http').IncomingMessage} req
   */
  static bearer(req) {
    const header = req.headers.authorization ?? '';
    const [scheme, token] = header.split(' ');
    return scheme?.toLowerCase() === 'bearer' && token ? token : null;
  }
}

/**
 * Sesiones del modo demostración: tokens opacos aleatorios emitidos por el propio backend.
 */
export class DemoSessionResolver extends IdentityResolver {
  /** Prefijo que distingue los tokens demo de los JWT de Clerk. */
  static PREFIX = 'demo_';
  /** @type {Map<string, string>} token → userId */
  #sessions = new Map();

  /**
   * Emite un token aleatorio de 48 caracteres hexadecimales para el usuario.
   * @param {string} userId
   */
  issue(userId) {
    const token = `${DemoSessionResolver.PREFIX}${randomBytes(24).toString('hex')}`;
    this.#sessions.set(token, userId);
    return token;
  }

  /**
   * Invalida el token (cierre de sesión).
   * @param {string} token
   */
  revoke(token) {
    this.#sessions.delete(token);
  }

  /**
   * Reconoce solo tokens con el prefijo demo y que sigan activos.
   * @param {string} token
   * @returns {Identity | null}
   */
  resolve(token) {
    if (!token.startsWith(DemoSessionResolver.PREFIX)) return null;
    const userId = this.#sessions.get(token);
    return userId ? { userId, source: 'demo' } : null;
  }
}

/**
 * Tokens de sesión de Clerk (JWT). En este backend SIMULADO solo se decodifica el payload
 * para obtener el `sub` (id del usuario) y se valida la expiración.
 * El backend real (FastAPI) DEBE verificar además la firma RS256 con el JWKS de Clerk.
 */
export class ClerkJwtResolver extends IdentityResolver {
  /**
   * Decodifica el JWT (cabecera.payload.firma) y valida sub y exp.
   * @param {string} token
   * @returns {Identity | null}
   */
  resolve(token) {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
      const payload = JSON.parse(Buffer.from(parts[1] ?? '', 'base64url').toString('utf8'));
      if (typeof payload.sub !== 'string' || !payload.sub) return null;
      if (typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()) return null;
      return { userId: payload.sub, source: 'clerk' };
    } catch {
      return null;
    }
  }
}

/** Prueba varios resolvedores en orden (patrón Composite / cadena de responsabilidad). */
export class CompositeIdentityResolver extends IdentityResolver {
  /** Resolvedores en orden de prioridad. */
  #resolvers;

  /**
   * @param {IdentityResolver[]} resolvers Resolvedores a consultar (primero demo, luego Clerk).
   */
  constructor(resolvers) {
    super();
    this.#resolvers = resolvers;
  }

  /**
   * Devuelve la primera identidad reconocida por algún resolvedor.
   * @param {string} token
   * @returns {Identity | null}
   */
  resolve(token) {
    for (const resolver of this.#resolvers) {
      const identity = resolver.resolve(token);
      if (identity) return identity;
    }
    return null;
  }
}
```

### A.12 Backend simulado: módulos por historia de usuario (`server/modules`)

**Archivo:** `EntregaFinalPetCare/server/modules/AuthModule.mjs` (331 líneas)

```javascript
// @ts-check
/**
 * Backend simulado · Módulo de autenticación (HU 01).
 * Rutas /api/auth/*: registro, verificación, inicio de sesión, Google, recuperación y cierre de sesión.
 */
import { randomInt, randomUUID } from 'node:crypto';
import { HttpError } from '../core/HttpError.mjs';
import { RequestBody } from '../core/RequestBody.mjs';
import { IdentityResolver } from '../auth/IdentityResolver.mjs';

/** Formato válido de correo electrónico. */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Teléfono: 7 a 15 dígitos, con + opcional. */
const PHONE_REGEX = /^\+?\d{7,15}$/;
/** Vigencia de los códigos de verificación/recuperación: 10 minutos. */
const CODE_TTL_MS = 10 * 60 * 1000;
/** Intentos fallidos permitidos antes de bloquear temporalmente la cuenta. */
const MAX_FAILED_LOGINS = 5;
/** Duración del bloqueo tras demasiados intentos: 1 minuto. */
const LOCK_MS = 60 * 1000;

/**
 * Usuario guardado en la base de datos simulada.
 * @typedef {object} UserRecord
 * @property {string} id
 * @property {string} email
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} phone
 * @property {string | null} passwordHash
 * @property {boolean} verified
 * @property {'email' | 'google'} provider
 * @property {string} createdAt
 */

/**
 * Autenticación del MODO DEMOSTRACIÓN (HU 01).
 *
 * Reproduce el comportamiento de Clerk (registro con verificación por código, inicio de sesión,
 * Google, recuperación de contraseña) para que la app pueda evaluarse sin cuenta de Clerk ni internet.
 * Como no hay servidor de correo, el código se imprime en la consola del servidor y se devuelve
 * en `codigoDemo` para que la app lo muestre en pantalla.
 */
export class AuthModule {
  /** Base de datos JSON. */
  #db;
  /** Servicio de hash de contraseñas. */
  #hasher;
  /** Emisor de sesiones demo. */
  #sessions;
  /** Códigos pendientes por correo. @type {Map<string, { code: string, purpose: 'verify' | 'reset', expiresAt: number }>} */
  #codes = new Map();
  /** Intentos fallidos por correo (protección contra fuerza bruta). @type {Map<string, { failures: number, lockedUntil: number }>} */
  #attempts = new Map();

  /**
   * Recibe sus dependencias por constructor (inyección de dependencias).
   * @param {import('../core/JsonDatabase.mjs').JsonDatabase} db
   * @param {import('../auth/PasswordHasher.mjs').PasswordHasher} hasher
   * @param {import('../auth/IdentityResolver.mjs').DemoSessionResolver} sessions
   */
  constructor(db, hasher, sessions) {
    this.#db = db;
    this.#hasher = hasher;
    this.#sessions = sessions;
  }

  /**
   * Registra las rutas del módulo en el enrutador.
   * @param {import('../core/Router.mjs').Router} router
   */
  register(router) {
    router
      .add('POST', '/api/auth/registro', (ctx) => this.#signUp(ctx))
      .add('POST', '/api/auth/verificar', (ctx) => this.#verify(ctx))
      .add('POST', '/api/auth/login', (ctx) => this.#signIn(ctx))
      .add('POST', '/api/auth/google', () => this.#google())
      .add('POST', '/api/auth/recuperar', (ctx) => this.#requestReset(ctx))
      .add('POST', '/api/auth/restablecer', (ctx) => this.#reset(ctx))
      .add('POST', '/api/auth/logout', (ctx) => this.#signOut(ctx), { auth: true })
      .add('GET', '/api/auth/me', (ctx) => ({ body: this.#publicUser(this.#userById(ctx.identity?.userId ?? '')) }), { auth: true });
  }

  /**
   * POST /api/auth/registro: crea la cuenta sin verificar y emite el código de verificación.
   * @param {import('../core/Router.mjs').RequestContext} ctx
   */
  async #signUp({ req }) {
    const body = await RequestBody.read(req);
    const firstName = body.requireText('firstName', 'Ingresa tu nombre.', 60);
    const lastName = body.string('lastName').trim().slice(0, 60);
    const email = AuthModule.#email(body);
    const phone = body.string('phone').replace(/[\s()-]/g, '');
    if (!PHONE_REGEX.test(phone)) throw HttpError.badRequest('Ingresa un teléfono válido (7 a 15 dígitos).');
    const password = AuthModule.#password(body, 'password');

    // Si el correo existe pero nunca se verificó, se permite reintentar el registro.
    const existing = this.#db.find('users', (u) => u.email === email);
    if (existing?.verified) throw HttpError.conflict('Ya existe una cuenta con ese correo.', 'email_taken');

    /** @type {UserRecord} */
    const user = {
      id: existing?.id ?? `user_${randomUUID()}`,
      email,
      firstName,
      lastName,
      phone,
      passwordHash: this.#hasher.hash(password),
      verified: false,
      provider: 'email',
      createdAt: new Date().toISOString(),
    };
    this.#db.upsert('users', user);
    const code = this.#issueCode(email, 'verify');
    return { status: 201, body: { estado: 'verificacion_requerida', codigoDemo: code } };
  }

  /**
   * POST /api/auth/verificar: valida el código, marca el correo como verificado y abre la sesión.
   * @param {import('../core/Router.mjs').RequestContext} ctx
   */
  async #verify({ req }) {
    const body = await RequestBody.read(req);
    const email = AuthModule.#email(body);
    this.#consumeCode(email, String(body.value('code') ?? ''), 'verify');
    const user = this.#userByEmail(email);
    this.#db.upsert('users', { ...user, verified: true });
    return { body: this.#session(user) };
  }

  /**
   * POST /api/auth/login: valida credenciales, aplica bloqueo por intentos y abre la sesión.
   * @param {import('../core/Router.mjs').RequestContext} ctx
   */
  async #signIn({ req }) {
    const body = await RequestBody.read(req);
    const email = AuthModule.#email(body);
    const password = body.string('password');
    this.#checkLock(email);
    const user = this.#db.find('users', (u) => u.email === email);
    if (!user) throw HttpError.notFound('No encontramos una cuenta con ese correo.', 'account_not_found');
    if (!user.passwordHash || !this.#hasher.verify(password, user.passwordHash)) {
      this.#registerFailure(email);
      throw new HttpError(401, 'invalid_credentials', 'El correo o la contraseña no son correctos.');
    }
    // Cuenta sin verificar: se reenvía un código nuevo.
    if (!user.verified) {
      const code = this.#issueCode(email, 'verify');
      throw new HttpError(403, "missing_requirements", `Tu correo aún no está verificado. Código de demostración: ${code}`);
    }
    this.#attempts.delete(email);
    return { body: this.#session(user) };
  }

  /** Simula "Continuar con Google" con una cuenta de demostración fija. */
  #google() {
    const email = 'demo.google@petcare.app';
    let user = this.#db.find('users', (u) => u.email === email);
    if (!user) {
      user = {
        id: `user_${randomUUID()}`,
        email,
        firstName: 'Usuario',
        lastName: 'Google',
        phone: '',
        passwordHash: null,
        verified: true,
        provider: 'google',
        createdAt: new Date().toISOString(),
      };
      this.#db.upsert('users', user);
    }
    return { body: this.#session(user) };
  }

  /**
   * POST /api/auth/recuperar: emite el código de recuperación (no aplica a cuentas de Google).
   * @param {import('../core/Router.mjs').RequestContext} ctx
   */
  async #requestReset({ req }) {
    const body = await RequestBody.read(req);
    const email = AuthModule.#email(body);
    const user = this.#userByEmail(email);
    if (user.provider === 'google') throw HttpError.badRequest('Esta cuenta usa Google: inicia sesión con "Continuar con Google".');
    return { body: { codigoDemo: this.#issueCode(email, 'reset') } };
  }

  /**
   * POST /api/auth/restablecer: valida el código, guarda la nueva contraseña y abre la sesión.
   * @param {import('../core/Router.mjs').RequestContext} ctx
   */
  async #reset({ req }) {
    const body = await RequestBody.read(req);
    const email = AuthModule.#email(body);
    const password = AuthModule.#password(body, 'newPassword');
    this.#consumeCode(email, String(body.value('code') ?? ''), 'reset');
    const user = this.#userByEmail(email);
    const updated = { ...user, passwordHash: this.#hasher.hash(password), verified: true };
    this.#db.upsert('users', updated);
    this.#attempts.delete(email);
    return { body: this.#session(updated) };
  }

  /**
   * POST /api/auth/logout: revoca el token de la sesión actual.
   * @param {import('../core/Router.mjs').RequestContext} ctx
   */
  #signOut({ req }) {
    const token = IdentityResolver.bearer(req);
    if (token) this.#sessions.revoke(token);
    return { status: 204 };
  }

  // ---------- utilidades ----------

  /**
   * Correo normalizado (minúsculas, sin espacios) y validado.
   * @param {RequestBody} body
   */
  static #email(body) {
    const email = body.string('email').trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) throw HttpError.badRequest('Ingresa un correo válido.');
    return email;
  }

  /**
   * Contraseña validada: mínimo 8 caracteres con letras y números.
   * @param {RequestBody} body
   * @param {string} field Nombre del campo (password o newPassword).
   */
  static #password(body, field) {
    const password = body.string(field);
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      throw HttpError.badRequest('La contraseña debe tener al menos 8 caracteres y combinar letras y números.', 'weak_password');
    }
    return password;
  }

  /**
   * Genera un código de 6 dígitos con vigencia limitada y lo "envía" (consola del servidor).
   * @param {string} email
   * @param {'verify' | 'reset'} purpose Verificación de correo o recuperación de contraseña.
   */
  #issueCode(email, purpose) {
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    this.#codes.set(email, { code, purpose, expiresAt: Date.now() + CODE_TTL_MS });
    console.info(`[correo simulado] Para ${email}: tu código de ${purpose === 'verify' ? 'verificación' : 'recuperación'} es ${code}`);
    return code;
  }

  /**
   * Valida y consume (un solo uso) el código recibido.
   * @param {string} email
   * @param {string} code
   * @param {'verify' | 'reset'} purpose
   * @throws {HttpError} 400 invalid_code o expired_code.
   */
  #consumeCode(email, code, purpose) {
    const entry = this.#codes.get(email);
    if (!entry || entry.purpose !== purpose || entry.code !== code.trim()) {
      throw HttpError.badRequest('El código no es válido. Revisa tu correo e inténtalo de nuevo.', 'invalid_code');
    }
    if (entry.expiresAt < Date.now()) {
      this.#codes.delete(email);
      throw HttpError.badRequest('El código expiró. Solicita uno nuevo.', 'expired_code');
    }
    this.#codes.delete(email);
  }

  /**
   * Rechaza el intento si la cuenta está bloqueada temporalmente.
   * @param {string} email
   * @throws {HttpError} 429 too_many_requests.
   */
  #checkLock(email) {
    const entry = this.#attempts.get(email);
    if (entry && entry.lockedUntil > Date.now()) {
      throw new HttpError(429, 'too_many_requests', 'Demasiados intentos. Espera un momento antes de volver a intentar.');
    }
  }

  /**
   * Suma un intento fallido; al llegar al máximo bloquea la cuenta durante LOCK_MS.
   * @param {string} email
   */
  #registerFailure(email) {
    const entry = this.#attempts.get(email) ?? { failures: 0, lockedUntil: 0 };
    entry.failures += 1;
    if (entry.failures >= MAX_FAILED_LOGINS) {
      entry.failures = 0;
      entry.lockedUntil = Date.now() + LOCK_MS;
    }
    this.#attempts.set(email, entry);
  }

  /**
   * Busca un usuario por correo.
   * @param {string} email
   * @returns {UserRecord}
   * @throws {HttpError} 404 account_not_found.
   */
  #userByEmail(email) {
    const user = this.#db.find('users', (u) => u.email === email);
    if (!user) throw HttpError.notFound('No encontramos una cuenta con ese correo.', 'account_not_found');
    return user;
  }

  /**
   * Busca el usuario del token; si ya no existe, la sesión no es válida.
   * @param {string} id
   * @returns {UserRecord}
   */
  #userById(id) {
    const user = this.#db.find('users', (u) => u.id === id);
    if (!user) throw HttpError.unauthorized();
    return user;
  }

  /**
   * Crea la sesión: token + datos públicos del usuario.
   * @param {UserRecord} user
   */
  #session(user) {
    return { token: this.#sessions.issue(user.id), usuario: this.#publicUser(user) };
  }

  /** Datos públicos: nunca se devuelve el hash de la contraseña. @param {UserRecord} user */
  #publicUser(user) {
    return { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, phone: user.phone, provider: user.provider };
  }
}
```

**Archivo:** `EntregaFinalPetCare/server/modules/CatalogModule.mjs` (112 líneas)

```javascript
// @ts-check
/**
 * Backend simulado · Módulo de catálogo (HU 03, HU 04, HU 05).
 * Rutas de solo lectura: /api/veterinarias, /api/alimentos y /api/transportadores.
 */
import { HttpError } from '../core/HttpError.mjs';

/** Tarifa (COP) a partir de la cual la consulta se considera Premium (igual que el frontend). */
export const PREMIUM_THRESHOLD = 60_000;

/**
 * Catálogo público de servicios: veterinarias (HU 03), alimentos (HU 05) y transportadores (HU 04).
 * Los filtros también se aplican en el servidor para cumplir el criterio de la HU 03
 * ("endpoint que retorne el listado de veterinarias con filtro de distancia, horario y precio").
 */
export class CatalogModule {
  /** Base de datos con el catálogo sembrado. */
  #db;

  /**
   * Crea el módulo con su base de datos inyectada.
   * @param {import('../core/JsonDatabase.mjs').JsonDatabase} db
   */
  constructor(db) {
    this.#db = db;
  }

  /**
   * Registra las rutas de catálogo (públicas: no requieren sesión).
   * @param {import('../core/Router.mjs').Router} router
   */
  register(router) {
    router
      .add('GET', '/api/veterinarias', ({ url }) => ({ body: this.searchVeterinaries(url.searchParams) }))
      .add('GET', '/api/veterinarias/:id', ({ params }) => ({ body: this.#byId('veterinaries', params.id ?? '') }))
      .add('GET', '/api/alimentos', ({ url }) => ({ body: this.listFoods(url.searchParams) }))
      .add('GET', '/api/transportadores', () => ({ body: this.#db.all('transportOptions') }));
  }

  /**
   * Filtros (todos opcionales):
   * `distanciaMax` (km), `abiertoAhora` (true/false), `hora` (HH:mm, para pruebas), `dia` (0-6),
   * `abierto24h`, `finDeSemana`, `precio` (`economico`, `premium` o ambos separados por coma).
   * @param {URLSearchParams} query
   */
  searchVeterinaries(query) {
    const maxKm = query.has('distanciaMax') ? Number(query.get('distanciaMax')) : Infinity;
    if (Number.isNaN(maxKm) || maxKm < 0) throw HttpError.badRequest('distanciaMax debe ser un número positivo.');
    const levels = (query.get('precio') ?? '').split(',').filter(Boolean);
    if (levels.some((l) => l !== 'economico' && l !== 'premium')) throw HttpError.badRequest('precio admite "economico" o "premium".');
    const now = new Date();
    const minutes = query.has('hora') ? CatalogModule.#toMinutes(query.get('hora') ?? '') : now.getHours() * 60 + now.getMinutes();
    const day = query.has('dia') ? Number(query.get('dia')) : now.getDay();
    const flag = (/** @type {string} */ name) => query.get(name) === 'true';

    return this.#db
      .all('veterinaries')
      .filter((v) => v.distanceKm <= maxKm)
      .filter((v) => !flag('abiertoAhora') || CatalogModule.isOpenAt(v, day, minutes))
      .filter((v) => !flag('abierto24h') || v.open24h)
      .filter((v) => !flag('finDeSemana') || v.openWeekends || v.open24h)
      .filter((v) => levels.length === 0 || levels.includes(v.consultPrice >= PREMIUM_THRESHOLD ? 'premium' : 'economico'))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  /**
   * HU 05: ordena por precio (`orden=desc` por defecto: de mayor a menor) y filtra por `tipo`.
   * @param {URLSearchParams} query
   */
  listFoods(query) {
    const order = query.get('orden') ?? 'desc';
    if (order !== 'desc' && order !== 'asc') throw HttpError.badRequest('orden admite "desc" o "asc".');
    const type = query.get('tipo') ?? 'todos';
    const direction = order === 'desc' ? -1 : 1;
    return this.#db
      .all('foods')
      .filter((f) => type === 'todos' || f.petType === type)
      .sort((a, b) => (a.price - b.price) * direction);
  }

  /**
   * @param {{ open24h: boolean, openWeekends: boolean, opensAt: string, closesAt: string }} vet
   * @param {number} day 0 = domingo … 6 = sábado
   * @param {number} minutes Minutos desde la medianoche.
   */
  static isOpenAt(vet, day, minutes) {
    if (vet.open24h) return true;
    if ((day === 0 || day === 6) && !vet.openWeekends) return false;
    return minutes >= CatalogModule.#toMinutes(vet.opensAt) && minutes < CatalogModule.#toMinutes(vet.closesAt);
  }

  /**
   * Convierte "HH:mm" en minutos desde la medianoche.
   * @param {string} hhmm
   */
  static #toMinutes(hhmm) {
    if (!/^\d{2}:\d{2}$/.test(hhmm)) throw HttpError.badRequest('La hora debe tener el formato HH:mm.');
    const [h = 0, m = 0] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  /**
   * Busca un elemento por id o responde 404.
   * @param {string} collection
   * @param {string} id
   */
  #byId(collection, id) {
    const item = this.#db.find(collection, (x) => x.id === id);
    if (!item) throw HttpError.notFound();
    return item;
  }
}
```

**Archivo:** `EntregaFinalPetCare/server/modules/OwnedResourceModule.mjs` (176 líneas)

```javascript
// @ts-check
/**
 * Backend simulado · Recursos del usuario (HU 02, HU 04, HU 06).
 * Clase base OwnedResourceModule (Template Method) y sus subclases: mascotas, recordatorios y solicitudes de transporte.
 */
import { randomUUID } from 'node:crypto';
import { HttpError } from '../core/HttpError.mjs';
import { RequestBody } from '../core/RequestBody.mjs';

/**
 * Clase base (plantilla) para los recursos que pertenecen a un usuario:
 * mascotas, recordatorios y solicitudes de transporte.
 *
 * Define el flujo común (listar los del usuario, crear, eliminar) y deja a cada
 * subclase solo lo que cambia: la validación y el orden (patrón Template Method).
 * El `ownerId` SIEMPRE se toma del token, nunca del cuerpo: un usuario no puede
 * leer ni escribir datos de otro.
 */
export class OwnedResourceModule {
  /** @protected */ db;
  /** Nombre de la colección en la base de datos. */
  #collection;
  /** Ruta base de la API, p. ej. /api/mascotas. */
  #path;

  /**
   * @param {import('../core/JsonDatabase.mjs').JsonDatabase} db
   * @param {string} collection Colección en la base de datos.
   * @param {string} path Ruta REST, p. ej. `/api/mascotas`.
   */
  constructor(db, collection, path) {
    this.db = db;
    this.#collection = collection;
    this.#path = path;
  }

  /**
   * Registra GET (listar), POST (crear) y DELETE (eliminar), todas protegidas con sesión.
   * @param {import('../core/Router.mjs').Router} router
   */
  register(router) {
    router
      .add('GET', this.#path, ({ identity }) => ({ body: this.list(identity?.userId ?? '') }), { auth: true })
      .add('POST', this.#path, async ({ req, identity }) => ({ status: 201, body: this.create(identity?.userId ?? '', await RequestBody.read(req)) }), { auth: true })
      .add('DELETE', `${this.#path}/:id`, ({ params, identity }) => this.#delete(identity?.userId ?? '', params.id ?? ''), { auth: true });
  }

  /**
   * Lista solo los registros del propietario (aislamiento de datos entre usuarios).
   * @param {string} ownerId
   */
  list(ownerId) {
    return this.sort(this.db.all(this.#collection).filter((item) => item.ownerId === ownerId));
  }

  /**
   * @param {string} ownerId
   * @param {RequestBody} body
   */
  create(ownerId, body) {
    const fields = this.validate(body);
    return this.db.upsert(this.#collection, { ...fields, id: randomUUID(), ownerId, createdAt: new Date().toISOString() });
  }

  /**
   * Elimina un registro propio; responde 404 si no existe o es de otro usuario.
   * @param {string} ownerId
   * @param {string} id
   */
  #delete(ownerId, id) {
    const removed = this.db.remove(this.#collection, (item) => item.id === id && item.ownerId === ownerId);
    if (removed === 0) throw HttpError.notFound();
    return { status: 204 };
  }

  /**
   * Valida el cuerpo y devuelve solo los campos permitidos (lista blanca).
   * @abstract
   * @param {RequestBody} _body
   * @returns {Record<string, unknown>}
   */
  validate(_body) {
    throw new Error('validate() es abstracto');
  }

  /**
   * Orden de la colección (por defecto: más antiguos primero).
   * @param {any[]} items
   */
  sort(items) {
    return items.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  }
}

/** HU 02: datos básicos de la mascota (nombre, especie, edad) + raza e historia clínica del prototipo. */
export class PetsModule extends OwnedResourceModule {
  /**
   * Configura la colección y la ruta del recurso.
   * @param {import('../core/JsonDatabase.mjs').JsonDatabase} db
   */
  constructor(db) {
    super(db, 'pets', '/api/mascotas');
  }

  /**
   * Valida el cuerpo y devuelve solo los campos permitidos (redefine el método abstracto).
   * @param {RequestBody} body
   */
  validate(body) {
    const age = String(body.value('age') ?? '').trim();
    const ageNumber = Number(age);
    if (!age || Number.isNaN(ageNumber) || ageNumber < 0 || ageNumber > 40) throw HttpError.badRequest('Edad en años (0 a 40).');
    return {
      name: body.requireText('name', 'Ingresa el nombre.', 60),
      species: body.requireText('species', 'Ingresa el tipo de mascota.', 40),
      age,
      breed: body.requireText('breed', 'Ingresa la raza.', 60),
      clinicalHistory: body.optionalText('clinicalHistory', 500),
    };
  }
}

/** HU 06: recordatorios con fecha, hora, lugar y descripción de la cita. */
export class RemindersModule extends OwnedResourceModule {
  /**
   * Configura la colección y la ruta del recurso.
   * @param {import('../core/JsonDatabase.mjs').JsonDatabase} db
   */
  constructor(db) {
    super(db, 'reminders', '/api/recordatorios');
  }

  /**
   * Valida el cuerpo y devuelve solo los campos permitidos (redefine el método abstracto).
   * @param {RequestBody} body
   */
  validate(body) {
    const date = String(body.value('date') ?? '');
    const time = String(body.value('time') ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw HttpError.badRequest('Selecciona un día del calendario.');
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw HttpError.badRequest('Indica la hora.');
    return {
      date,
      time,
      title: body.requireText('title', 'Describe el recordatorio.', 120),
      place: body.optionalText('place', 120),
    };
  }

  /** Orden cronológico (fecha + hora). @param {any[]} items */
  sort(items) {
    return items.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  }
}

/** HU 04: solicitud ("adquirir") de un servicio de transporte existente en el catálogo. */
export class TransportRequestsModule extends OwnedResourceModule {
  /**
   * Configura la colección y la ruta del recurso.
   * @param {import('../core/JsonDatabase.mjs').JsonDatabase} db
   */
  constructor(db) {
    super(db, 'transportRequests', '/api/transporte/solicitudes');
  }

  /**
   * Valida el cuerpo y devuelve solo los campos permitidos (redefine el método abstracto).
   * @param {RequestBody} body
   */
  validate(body) {
    const optionId = body.requireText('optionId', 'Selecciona un transportador.', 60);
    const option = this.db.find('transportOptions', (o) => o.id === optionId);
    if (!option) throw HttpError.notFound('El transportador seleccionado no existe.');
    return { optionId, status: 'solicitado', priceFrom: option.priceFrom };
  }
}
```

### A.13 Backend simulado: aplicación y punto de entrada

**Archivo:** `EntregaFinalPetCare/server/app.mjs` (120 líneas)

```javascript
// @ts-check
/**
 * Backend simulado · Aplicación (raíz de composición).
 * Crea la base de datos, la seguridad y los módulos por dominio, y despacha las peticiones HTTP.
 */
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { CompositeIdentityResolver, ClerkJwtResolver, DemoSessionResolver, IdentityResolver } from './auth/IdentityResolver.mjs';
import { PasswordHasher } from './auth/PasswordHasher.mjs';
import { JsonDatabase } from './core/JsonDatabase.mjs';
import { JsonResponse } from './core/JsonResponse.mjs';
import { Router } from './core/Router.mjs';
import { StaticFiles } from './core/StaticFiles.mjs';
import { AuthModule } from './modules/AuthModule.mjs';
import { CatalogModule } from './modules/CatalogModule.mjs';
import { PetsModule, RemindersModule, TransportRequestsModule } from './modules/OwnedResourceModule.mjs';

/**
 * @typedef {object} AppOptions
 * @property {string | null} [dataFile]  Archivo JSON de datos (`null` = solo memoria, para pruebas).
 * @property {string | null} [staticDir] Carpeta del build (`dist/`) a servir; `null` = solo API.
 */

/**
 * Aplicación del backend simulado de PetCare (raíz de composición).
 *
 * Construye e inyecta las dependencias (base de datos, resolución de identidad, módulos por dominio)
 * y expone un servidor HTTP listo para escuchar. Los módulos dependen de abstracciones (Router,
 * JsonDatabase, IdentityResolver), no de esta clase: principio de inversión de dependencias.
 */
export class PetCareApp {
  /** Ubicación del archivo semilla con el catálogo del prototipo. */
  static #SEED_URL = new URL('./data/seed.json', import.meta.url);

  /**
   * Base de datos JSON.
   * @type {JsonDatabase}
   */
  #db;
  /**
   * Enrutador de la API.
   * @type {Router}
   */
  #router = new Router();
  /**
   * Resolución de identidad (demo + Clerk).
   * @type {IdentityResolver}
   */
  #identities;
  /**
   * Servidor de la app compilada; null si solo se sirve la API.
   * @type {StaticFiles | null}
   */
  #staticFiles;
  /**
   * Servidor HTTP de Node.
   * @type {import('node:http').Server}
   */
  #server;

  /**
   * Arma todas las dependencias y registra los módulos de cada historia de usuario.
   * @param {AppOptions} [options]
   */
  constructor(options = {}) {
    const seed = JSON.parse(readFileSync(PetCareApp.#SEED_URL, 'utf8'));
    this.#db = new JsonDatabase(options.dataFile ?? null, seed);
    const demoSessions = new DemoSessionResolver();
    this.#identities = new CompositeIdentityResolver([demoSessions, new ClerkJwtResolver()]);
    this.#staticFiles = options.staticDir ? new StaticFiles(options.staticDir) : null;

    this.#router.add('GET', '/api/salud', () => ({ body: { estado: 'ok', servicio: 'PetCare API simulada', version: '1.0.0' } }));
    new AuthModule(this.#db, new PasswordHasher(), demoSessions).register(this.#router);
    new CatalogModule(this.#db).register(this.#router);
    new PetsModule(this.#db).register(this.#router);
    new RemindersModule(this.#db).register(this.#router);
    new TransportRequestsModule(this.#db).register(this.#router);

    this.#server = createServer((req, res) => this.#dispatch(req, res));
  }

  /** Servidor HTTP de Node (para `listen`, `close`, eventos). */
  get server() {
    return this.#server;
  }

  /** Base de datos de la aplicación (útil en pruebas). */
  get db() {
    return this.#db;
  }

  /**
   * Obtiene la identidad del usuario a partir del encabezado Authorization.
   * @param {import('node:http').IncomingMessage} req
   */
  async #resolveIdentity(req) {
    const token = IdentityResolver.bearer(req);
    return token ? this.#identities.resolve(token) : null;
  }

  /**
   * Despacha cada petición: `/api/*` al enrutador; el resto, a los archivos estáticos del build.
   * @param {import('node:http').IncomingMessage} req
   * @param {import('node:http').ServerResponse} res
   */
  async #dispatch(req, res) {
    const url = new URL(req.url ?? '/', 'http://localhost');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (url.pathname.startsWith('/api/')) {
      const handled = await this.#router.handle(req, res, url, (r) => this.#resolveIdentity(r));
      if (!handled) JsonResponse.notFound('Ruta no encontrada.').writeTo(res);
      return;
    }
    if (this.#staticFiles?.available && (req.method === 'GET' || req.method === 'HEAD')) {
      this.#staticFiles.serve(res, url.pathname);
      return;
    }
    JsonResponse.notFound('Ejecuta "npm run build" para servir la aplicación.').writeTo(res);
  }
}
```

**Archivo:** `EntregaFinalPetCare/server/index.mjs` (43 líneas)

```javascript
// @ts-check
/**
 * Punto de entrada del backend simulado de PetCare.
 *
 *   node server/index.mjs            → API en http://localhost:3001 (desarrollo, junto a Vite)
 *   node server/index.mjs --serve    → API + app compilada (dist/) en http://localhost:4173
 *
 * Variables opcionales: PORT, PETCARE_DATA (archivo de datos), PETCARE_OPEN=1 (abre el navegador).
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PetCareApp } from './app.mjs';

const serveApp = process.argv.includes('--serve');
const port = Number(process.env.PORT ?? (serveApp ? 4173 : 3001));
const dataFile = process.env.PETCARE_DATA ?? fileURLToPath(new URL('./data/db.json', import.meta.url));
const staticDir = serveApp ? fileURLToPath(new URL('../dist', import.meta.url)) : null;

const { server } = new PetCareApp({ dataFile, staticDir });

server.on('error', (error) => {
  if (/** @type {NodeJS.ErrnoException} */ (error).code === 'EADDRINUSE') {
    console.error(`\n[petcare] El puerto ${port} ya está en uso. Cierra la otra ventana de PetCare o usa PORT=<otro> .\n`);
    process.exit(1);
  }
  throw error;
});

server.listen(port, () => {
  const url = `http://localhost:${port}`;
  console.info(`\n🐾 PetCare API simulada lista en ${url}/api/salud`);
  if (serveApp) console.info(`🐾 Aplicación PetCare disponible en ${url}\n   (Ctrl + C para detener)\n`);
  if (serveApp && process.env.PETCARE_OPEN === '1') openBrowser(url);
});

/** Abre el navegador predeterminado según el sistema operativo. @param {string} url */
function openBrowser(url) {
  const command = process.platform === 'win32' ? 'cmd' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  spawn(command, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}

for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
```

### A.14 Lanzadores (ejecutable)

**Archivo:** `EntregaFinalPetCare/scripts/start.mjs` (49 líneas)

```javascript
// "Ejecutable" de PetCare: compila la app si hace falta y la sirve junto al backend simulado
// en http://localhost:4173 (abre el navegador automáticamente).
import { spawnSync, spawn } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Carpeta raíz del proyecto. */
const root = fileURLToPath(new URL('..', import.meta.url));
// Verificaciones previas: versión de Node y dependencias instaladas.
const [major] = process.versions.node.split('.').map(Number);
if (major < 22) {
  console.error(`\n[petcare] Se requiere Node.js 22 o superior (tienes ${process.versions.node}). Descárgalo en https://nodejs.org\n`);
  process.exit(1);
}
if (!existsSync(join(root, 'node_modules'))) {
  console.error('\n[petcare] Faltan dependencias. Ejecuta primero:  npm install\n');
  process.exit(1);
}

/**
 * Fecha de modificación más reciente dentro de una carpeta (para saber si hay que recompilar).
 * @param {string} dir Carpeta a recorrer recursivamente.
 * @returns {number} mtime en milisegundos del archivo más reciente.
 */
function newest(dir) {
  let latest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    latest = Math.max(latest, entry.isDirectory() ? newest(path) : statSync(path).mtimeMs);
  }
  return latest;
}

// Se recompila si no existe el build, si src/ cambió después del último build o si se pasa --build.
const distIndex = join(root, 'dist', 'index.html');
const needsBuild = !existsSync(distIndex) || newest(join(root, 'src')) > statSync(distIndex).mtimeMs || process.argv.includes('--build');
if (needsBuild) {
  console.info('[petcare] Compilando la aplicación (solo la primera vez o tras cambios)…');
  const result = spawnSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// Arranca el backend simulado sirviendo también la app compilada (dist/).
spawn(process.execPath, ['server/index.mjs', '--serve'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, PETCARE_OPEN: process.env.PETCARE_OPEN ?? '1' },
}).on('exit', (code) => process.exit(code ?? 0));
```

**Archivo:** `EntregaFinalPetCare/scripts/dev.mjs` (20 líneas)

```javascript
// Desarrollo: levanta el backend simulado (puerto 3001) y Vite (5173) a la vez, en cualquier sistema operativo.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** Carpeta raíz del proyecto. */
const root = fileURLToPath(new URL('..', import.meta.url));
/** Ejecutable de Vite instalado en node_modules. */
const vite = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));

/** Procesos hijos: backend simulado y servidor de desarrollo de Vite. */
const children = [
  spawn(process.execPath, ['server/index.mjs'], { cwd: root, stdio: 'inherit' }),
  spawn(process.execPath, [vite], { cwd: root, stdio: 'inherit' }),
];

/** Detiene ambos procesos. */
const stop = () => children.forEach((child) => child.kill());
// Ctrl+C cierra los dos procesos; si uno falla, se detiene el otro.
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => (stop(), process.exit(0)));
children.forEach((child) => child.on('exit', (code) => code && (stop(), process.exit(code))));
```

**Archivo:** `EntregaFinalPetCare/Iniciar-PetCare.bat` (30 líneas)

```bat
@echo off
REM ============================================================
REM  PetCare - Ejecutable para Windows (doble clic)
REM  Instala dependencias la primera vez, compila y abre la app
REM  en http://localhost:4173 con el backend simulado.
REM ============================================================
title PetCare
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  [PetCare] No se encontro Node.js. Instala Node.js 22 LTS desde https://nodejs.org y vuelve a intentar.
  echo.
  pause
  exit /b 1
)
if not exist node_modules (
  echo [PetCare] Instalando dependencias por primera vez, espera un momento...
  call npm install
  if errorlevel 1 goto error
)
call npm start
if errorlevel 1 goto error
exit /b 0

:error
echo.
echo  [PetCare] Ocurrio un error. Revisa los mensajes de arriba.
pause
exit /b 1
```

**Archivo:** `EntregaFinalPetCare/iniciar-petcare.sh` (16 líneas)

```bash
#!/usr/bin/env bash
# ============================================================
#  PetCare - Ejecutable para macOS / Linux
#  Uso:  ./iniciar-petcare.sh   (abre http://localhost:4173)
# ============================================================
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "[PetCare] No se encontró Node.js. Instala Node.js 22 LTS desde https://nodejs.org"
  exit 1
fi
if [ ! -d node_modules ]; then
  echo "[PetCare] Instalando dependencias por primera vez..."
  npm install
fi
npm start
```
