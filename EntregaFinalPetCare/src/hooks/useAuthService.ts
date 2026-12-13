import { useClerk } from '@clerk/react';
import { useMemo } from 'react';
import { ClerkAuthService } from '../services';
import type { IAuthService } from '../types';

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
  return useMemo(
    () =>
      new ClerkAuthService(clerk, {
        ssoCallbackUrl: AUTH_ROUTES.ssoCallback,
        afterAuthUrl: AUTH_ROUTES.home,
      }),
    [clerk],
  );
}
