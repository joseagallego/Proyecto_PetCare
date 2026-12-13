/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Publishable key de Clerk (pk_test_… / pk_live_…). Sin ella la app usa el modo demostración. */
  readonly VITE_CLERK_PUBLISHABLE_KEY?: string;
  /** URL base del backend. Por defecto `/api` (backend simulado en el mismo origen). */
  readonly VITE_API_BASE_URL?: string;
  /** "clerk" | "demo". Si no se define, se elige automáticamente según la key de Clerk. */
  readonly VITE_AUTH_MODE?: 'clerk' | 'demo';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
