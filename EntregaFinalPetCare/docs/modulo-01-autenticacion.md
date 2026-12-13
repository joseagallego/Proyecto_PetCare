# Módulo 1 · Gestión de autenticación (Clerk)

## Trazabilidad

| Requisito / HU | Implementación | Evidencia de prueba |
|---|---|---|
| RQF 01 Registro e inicio de sesión | `RegisterForm`, `LoginForm`, `ClerkAuthService.signUp/signIn` | `RegisterForm.test.tsx`, `LoginForm.test.tsx`, `ClerkAuthService.test.ts` |
| HU 01 Criterio: registro e inicio de sesión sencillo con Clerk (Google/Email) | `signInWithOAuth('google')`, `/sso-callback` | `ClerkAuthService.test.ts` (redirección OAuth) |
| Prototipo: Recuperar contraseña | `ForgotPasswordForm`, `requestPasswordReset/resetPassword` | `ForgotPasswordForm.test.tsx` |
| Prototipo: Registro exitoso / Contraseña guardada | `StatusScreen` en `/registro-exitoso`, `/contrasena-guardada` | `StatusScreen.test.tsx` |
| Prototipo: Home como hub | `HomeDashboard` (accesos a HU 02–06 como "Próximamente") | `HomeDashboard.test.tsx`, `App.flow.test.tsx` |
| RQNF 02 Adaptable a móviles | Layout mobile-first, 1 columna < 768 px, botones de 48 px | Revisión manual en DevTools |
| RQNF 03 Identidad y JWT delegados en Clerk | `ClerkAuthService`, `getAccessToken()`, `ApiClient` (Bearer) | `ApiClient.test.ts` |
| RQNF 04 Calidad (SonarQube) | Tipado estricto, oxlint, cobertura ≈ 85 % | `npm run coverage` |

## Backlog Kanban del módulo

| ID | Tarjeta | Estado |
|---|---|---|
| AUTH-01 | Proyecto Vite + TS con estructura `src/` obligatoria | Hecho |
| AUTH-02 | Contrato `IAuthService` y entidad `AuthUser` | Hecho |
| AUTH-03 | Adaptador `ClerkAuthService` + traducción de errores | Hecho |
| AUTH-04 | Login (correo y Google) | Hecho |
| AUTH-05 | Registro + verificación por código (sin selección de rol: fuera de la HU) | Hecho |
| AUTH-06 | Recuperar contraseña | Hecho |
| AUTH-07 | Rutas protegidas y Home | Hecho |
| AUTH-08 | Pruebas unitarias, de componente e integración | Hecho |
| AUTH-09 | Backend FastAPI: validar JWT de Clerk (`get_current_user`)  | Por hacer |
| AUTH-10 | Pruebas de usabilidad del flujo de acceso con usuarios | Por hacer |
| AUTH-11 | Despliegue (Vercel/Firebase Hosting) y URL de producción en Clerk | Por hacer |

## Guion de pruebas de usabilidad (para AUTH-10)

Tareas para 3 a 5 usuarios del perfil (propietarios de mascotas):
1. Crea una cuenta como propietario de mascota.
2. Cierra sesión e ingresa con Google.
3. Olvidaste tu contraseña: recupérala.
4. Ingresa desde el celular.

Registrar por tarea: éxito (sí/no), tiempo, errores, comentario literal y severidad (1 a 4). Las mejoras aplicadas se anotan en la documentación final.
