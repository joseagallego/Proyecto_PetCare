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

const app = (
  <ServicesProvider baseUrl={API_URL}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ServicesProvider>
);

function render(node: ReactNode) {
  createRoot(document.getElementById('root')!).render(<StrictMode>{node}</StrictMode>);
}

if (mode === 'demo') {
  render(<DemoSessionProvider service={new DemoAuthService(API_URL)}>{app}</DemoSessionProvider>);
} else if (!publishableKey) {
  render(<StatusScreen title="Falta configurar Clerk" message="Pega tu Publishable key real (pk_test_...) en VITE_CLERK_PUBLISHABLE_KEY del archivo .env o usa VITE_AUTH_MODE=demo." />);
} else {
  render(
    <ClerkProvider publishableKey={publishableKey} afterSignOutUrl={AUTH_ROUTES.login}>
      <ClerkFailed>
        <StatusScreen title="No se pudo conectar con Clerk" message="Revisa que la Publishable key sea correcta y que tengas conexión a internet." />
      </ClerkFailed>
      <ClerkSessionProvider>{app}</ClerkSessionProvider>
    </ClerkProvider>,
  );
}
