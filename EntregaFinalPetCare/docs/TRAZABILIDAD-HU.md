# Trazabilidad de las historias de usuario (Actividad 4 → código)

| HU | Criterio de aceptación (Actividad 4) | Frontend | Backend simulado | Pruebas |
|---|---|---|---|---|
| 01 | Iniciar sesión con usuario/correo y contraseña; registrarse; recuperar contraseña (Clerk Google/Email) | `LoginForm`, `RegisterForm`, `VerifyEmailForm`, `ForgotPasswordForm`, `ClerkAuthService`, `DemoAuthService` | `AuthModule` (`/api/auth/*`), `PasswordHasher`, `DemoSessionResolver`, `ClerkJwtResolver` | `ClerkAuthService.test`, `DemoAuthService.test`, `LoginForm.test`, `api.test` (HU 01) |
| 02 | Tras el primer registro, formulario de mascota y luego Home | `PetForm`, `usePets`, `PetService` + `HttpRepository` | `PetsModule` (`/api/mascotas`) | `PetForm.test`, `Pet.test`, `api.test` (HU 02) |
| 03 | Filtros de distancia (km), horario y rango de precio + mapa; barra de navegación arriba | `VeterinariesView`, `VeterinaryFilters`, `VeterinarySearch` | `CatalogModule.searchVeterinaries` (`/api/veterinarias`) | `VeterinarySearch.test`, `VeterinaryFilters.test`, `api.test` (HU 03) |
| 04 | Tipo de transporte, conductor y precio; adquirir el servicio | `TransportView`, `TransportCard`, `TransportService` | `/api/transportadores`, `TransportRequestsModule` | `TransportView.test`, `api.test` (HU 04) |
| 05 | Imagen, descripción, precio (mayor a menor) y añadir al carrito | `FoodView`, `FoodFilters`, `FoodCatalog`, `ShoppingCart` | `CatalogModule.listFoods` (`/api/alimentos`) | `FoodCatalog.test`, `FoodView.test`, `api.test` (HU 05) |
| 06 | Calendario con fecha actual; recordatorio con hora, lugar y descripción; agendar nuevo | `RemindersView`, `ReminderCalendar`, `ReminderForm`, `ReminderCard`, `MonthCalendar` | `RemindersModule` (`/api/recordatorios`) | `ReminderForm.test`, `MonthCalendar.test`, `api.test` (HU 06) |
| 07 | Arriba: salir, foto y saludo; abajo: volver al Home | `InternalLayout`, `AppHeader`, `ServiceTabs`, `HomeIconLink` | — | `AppHeader.test`, `InternalLayout.test`, `Journey.e2e.test` |

Recorrido completo verificado en navegador real (Chrome) contra el ejecutable (`npm start`): registro → código → mascota → registro exitoso → veterinarias → alimento → transporte → recordatorio → historial guardado → salir → ingresar (datos persistidos) → recuperar contraseña → Google demo.
