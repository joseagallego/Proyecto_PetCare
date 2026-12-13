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
  const navigate = useNavigate();
  const location = useLocation();
  const ownerId = user?.id ?? null;

  const catalog = useCatalog();
  const vetSearch = useVeterinarySearch(catalog.veterinaries);
  const food = useFoodCatalog(catalog.foods);
  const transport = useTransport(ownerId);
  const reminders = useReminders(ownerId);
  const pets = usePets(ownerId);

  const guard = { isLoaded, isSignedIn };
  const goHome = () => navigate(AUTH_ROUTES.home, { replace: true });

  // ---------- Autenticación ----------
  const handleSignIn = useCallback(
    async (credentials: SignInCredentials) => {
      await service.signIn(credentials);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? AUTH_ROUTES.home, { replace: true });
    },
    [service, navigate, location.state],
  );

  const handleSignUp = useCallback(
    async (data: SignUpData) => {
      const outcome = await service.signUp(data);
      if (outcome === 'needs_email_verification') navigate(AUTH_ROUTES.verifyEmail, { state: { email: data.email } });
      else navigate(AUTH_ROUTES.petRegister, { replace: true });
    },
    [service, navigate],
  );

  const handleVerify = useCallback(
    async (code: string) => {
      await service.verifyEmail(code);
      navigate(AUTH_ROUTES.petRegister, { replace: true });
    },
    [service, navigate],
  );

  const handleReset = useCallback(
    async (data: PasswordResetData) => {
      await service.resetPassword(data);
      navigate(AUTH_ROUTES.passwordSaved, { replace: true });
    },
    [service, navigate],
  );

  const signOut = useAsyncAction(async () => {
    await service.signOut();
    navigate(AUTH_ROUTES.login, { replace: true });
  });

  // ---------- Módulos de servicios ----------
  const handlePet = useCallback(
    async (input: PetInput) => {
      await pets.registerPet(input);
      navigate(AUTH_ROUTES.registerSuccess, { replace: true });
    },
    [pets, navigate],
  );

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

  const publicPage = (title: string, content: ReactNode, redirectTo: string = AUTH_ROUTES.home) => (
    <PublicOnlyRoute {...guard} redirectTo={redirectTo}>
      <AuthLayout title={title}>{content}</AuthLayout>
    </PublicOnlyRoute>
  );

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
      {mode === 'clerk' && (
        <Route path={AUTH_ROUTES.ssoCallback} element={<AuthenticateWithRedirectCallback signInFallbackRedirectUrl={AUTH_ROUTES.home} signUpFallbackRedirectUrl={AUTH_ROUTES.petRegister} />} />
      )}

      <Route path={AUTH_ROUTES.registerSuccess} element={statusPage('Tu Registro ha sido Exitoso')} />
      <Route path={AUTH_ROUTES.passwordSaved} element={statusPage('Contraseña Guardada con Éxito')} />
      <Route path={AUTH_ROUTES.historySaved} element={statusPage('El historial de tu mascota fue guardado con éxito')} />

      <Route path={AUTH_ROUTES.home} element={internalPage(<VeterinariesView filter={vetSearch.filter} onFilterChange={vetSearch.setFilter} results={vetSearch.results} />, false)} />
      <Route
        path={AUTH_ROUTES.food}
        element={internalPage(
          <FoodView filter={food.filter} onFilterChange={food.setFilter} products={food.products} cartCount={food.cart.count} cartTotal={food.cartTotal} onAdd={food.addToCart} />,
        )}
      />
      <Route path={AUTH_ROUTES.transport} element={internalPage(<TransportView options={catalog.transportOptions} requestedIds={transport.requestedIds} onRequest={(id) => void transport.request(id)} />)} />
      <Route path={AUTH_ROUTES.reminders} element={internalPage(<RemindersView reminders={reminders.reminders} onAdd={handleReminder} />)} />

      <Route path="*" element={<Navigate to={AUTH_ROUTES.home} replace />} />
    </Routes>
  );
}
